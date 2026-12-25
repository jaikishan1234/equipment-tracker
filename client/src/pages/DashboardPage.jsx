import { useEffect, useState } from 'react'
import { Header } from '../components/Header.jsx'
import { EquipmentSummary } from '../features/equipment/EquipmentSummary.jsx'
import { EquipmentTable } from '../features/equipment/EquipmentTable.jsx'
import { getEquipment } from '../features/equipment/equipment.api.js'

export function DashboardPage() {
  const [equipment, setEquipment] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchEquipment() {
    setLoading(true)
    setError('')

    try {
      const response = await getEquipment()
      setEquipment(response.data)
    } catch (error) {
      setError(
        error.response?.data?.message ||
          'Failed to load equipment. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function loadEquipment() {
      await fetchEquipment()
    }

    loadEquipment()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-slate-900">
          Equipment Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track and manage your equipment inventory.
        </p>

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
            <EquipmentTable equipment={equipment} />
          </>
        )}
      </main>
    </div>
  )
}
