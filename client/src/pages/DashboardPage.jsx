import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import socket from '../api/socket.js'
import { Header } from '../components/Header.jsx'
import { DeleteEquipmentDialog } from '../features/equipment/DeleteEquipmentDialog.jsx'
import { EquipmentForm } from '../features/equipment/EquipmentForm.jsx'
import { EquipmentSummary } from '../features/equipment/EquipmentSummary.jsx'
import { EquipmentTable } from '../features/equipment/EquipmentTable.jsx'
import { getEquipment } from '../features/equipment/equipment.api.js'

const socketStatusConfig = {
  connected: {
    dotClassName: 'bg-green-500',
    text: 'Live updates active',
  },
  connecting: {
    dotClassName: 'bg-amber-500',
    text: 'Reconnecting...',
  },
  unavailable: {
    dotClassName: 'bg-red-500',
    text: 'Live updates unavailable',
  },
}

export function DashboardPage() {
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedEquipment, setSelectedEquipment] = useState(null)
  const [equipmentToDelete, setEquipmentToDelete] = useState(null)
  const [socketStatus, setSocketStatus] = useState('connecting')
  const equipmentVersionRef = useRef(0)
  const latestFetchRef = useRef(0)

  async function fetchEquipment() {
    const fetchId = ++latestFetchRef.current
    const fetchVersion = equipmentVersionRef.current

    setLoading(true)
    setError('')

    try {
      const response = await getEquipment()

      if (fetchId !== latestFetchRef.current) {
        return
      }

      if (fetchVersion !== equipmentVersionRef.current) {
        return fetchEquipment()
      }

      setEquipment(response.data)
    } catch (error) {
      if (fetchId !== latestFetchRef.current) {
        return
      }

      if (fetchVersion !== equipmentVersionRef.current) {
        return fetchEquipment()
      }

      setError(
        error.response?.data?.message ||
          'Failed to load equipment. Please try again.',
      )
    } finally {
      if (fetchId === latestFetchRef.current) {
        setLoading(false)
      }
    }
  }

  function upsertEquipment(savedEquipment) {
    equipmentVersionRef.current += 1

    setEquipment((current) => {
      const exists = current.some((item) => item._id === savedEquipment._id)

      if (exists) {
        return current.map((item) =>
          item._id === savedEquipment._id ? savedEquipment : item,
        )
      }

      return [savedEquipment, ...current]
    })
  }

  function removeEquipmentById(deletedId) {
    equipmentVersionRef.current += 1

    setEquipment((current) =>
      current.filter((item) => item._id !== deletedId),
    )
  }

  useEffect(() => {
    async function loadEquipment() {
      await fetchEquipment()
    }

    loadEquipment()
  }, [])

  useEffect(() => {
    function handleConnect() {
      setSocketStatus('connected')
      fetchEquipment()
    }

    function handleDisconnect() {
      setSocketStatus(socket.active ? 'connecting' : 'unavailable')
    }

    function handleConnectError() {
      setSocketStatus(socket.active ? 'connecting' : 'unavailable')
    }

    function handleReconnectAttempt() {
      setSocketStatus('connecting')
    }

    function handleReconnectFailed() {
      setSocketStatus('unavailable')
    }

    function handleEquipmentCreated(createdEquipment) {
      upsertEquipment(createdEquipment)
    }

    function handleEquipmentUpdated(updatedEquipment) {
      upsertEquipment(updatedEquipment)
    }

    function handleEquipmentDeleted(deletedId) {
      removeEquipmentById(deletedId)
    }

    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect_error', handleConnectError)
    socket.io.on('reconnect_attempt', handleReconnectAttempt)
    socket.io.on('reconnect_failed', handleReconnectFailed)
    socket.on('equipment:created', handleEquipmentCreated)
    socket.on('equipment:updated', handleEquipmentUpdated)
    socket.on('equipment:deleted', handleEquipmentDeleted)
    socket.connect()

    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect_error', handleConnectError)
      socket.io.off('reconnect_attempt', handleReconnectAttempt)
      socket.io.off('reconnect_failed', handleReconnectFailed)
      socket.off('equipment:created', handleEquipmentCreated)
      socket.off('equipment:updated', handleEquipmentUpdated)
      socket.off('equipment:deleted', handleEquipmentDeleted)
      socket.disconnect()
    }
  }, [])

  function handleAddEquipment() {
    setSelectedEquipment(null)
    setIsFormOpen(true)
  }

  function handleEditEquipment(item) {
    setSelectedEquipment(item)
    setIsFormOpen(true)
  }

  function handleCloseForm() {
    setIsFormOpen(false)
    setSelectedEquipment(null)
  }

  function handleEquipmentSaved() {
    fetchEquipment()
  }

  function handleDeleteEquipment(item) {
    setEquipmentToDelete(item)
  }

  function handleCloseDeleteDialog() {
    setEquipmentToDelete(null)
  }

  function handleEquipmentDeleted() {
    fetchEquipment()
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Equipment Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track and manage your equipment inventory.
            </p>
            <p
              role="status"
              aria-live="polite"
              className="mt-2 flex items-center gap-2 text-sm text-slate-600"
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ${socketStatusConfig[socketStatus].dotClassName}`}
              />
              {socketStatusConfig[socketStatus].text}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddEquipment}
            disabled={loading || Boolean(error)}
            className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Add Equipment
          </button>
        </div>

        {loading && (
          <p className="mt-6 text-sm text-slate-600">Loading equipment...</p>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3"
          >
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={fetchEquipment}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <EquipmentSummary equipment={equipment} />
            <EquipmentTable
              equipment={equipment}
              onEdit={handleEditEquipment}
              onDelete={handleDeleteEquipment}
            />
          </>
        )}
      </main>

      {isFormOpen && (
        <EquipmentForm
          equipment={selectedEquipment}
          onClose={handleCloseForm}
          onSuccess={handleEquipmentSaved}
        />
      )}

      {equipmentToDelete && (
        <DeleteEquipmentDialog
          equipment={equipmentToDelete}
          onClose={handleCloseDeleteDialog}
          onSuccess={handleEquipmentDeleted}
        />
      )}
    </div>
  )
}
