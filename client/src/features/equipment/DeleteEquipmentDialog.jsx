import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { deleteEquipment } from './equipment.api.js'

export function DeleteEquipmentDialog({ equipment, onClose, onSuccess }) {
  const dialogRef = useRef(null)

  const [error, setError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog || dialog.open) {
      return
    }

    dialog.showModal()
    dialog.querySelector('button')?.focus()
  }, [])

  async function handleDelete() {
    setIsDeleting(true)
    setError('')

    try {
      const response = await deleteEquipment(equipment._id)

      toast.success(response?.message || 'Equipment deleted successfully')
      onSuccess(equipment._id)
      dialogRef.current?.close()
    } catch (error) {
      const backendErrors = error.response?.data?.errors

      setError(
        backendErrors?.length
          ? backendErrors.map((item) => item.message).join(' ')
          : error.response?.data?.message ||
              'Failed to delete equipment. Please try again.',
      )
    } finally {
      setIsDeleting(false)
    }
  }

  function handleCancel(event) {
    if (isDeleting) {
      event.preventDefault()
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isDeleting) {
      dialogRef.current?.close()
    }
  }

  function closeDialog() {
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-equipment-title"
      aria-describedby="delete-equipment-description"
      onCancel={handleCancel}
      onClose={onClose}
      onClick={handleBackdropClick}
      className="fixed inset-0 m-auto h-fit max-h-[90vh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      <h2
        id="delete-equipment-title"
        className="text-lg font-semibold text-slate-900"
      >
        Delete Equipment
      </h2>
      <p
        id="delete-equipment-description"
        className="mt-2 text-sm text-slate-600"
      >
        Are you sure you want to delete{' '}
        <span className="font-medium text-slate-900">{equipment.name}</span>?
        This action cannot be undone.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={closeDialog}
          disabled={isDeleting}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleDelete}
          disabled={isDeleting}
          className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? 'Deleting...' : 'Delete Equipment'}
        </button>
      </div>
    </dialog>
  )
}
