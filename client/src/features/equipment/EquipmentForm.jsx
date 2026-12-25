import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import toast from 'react-hot-toast'
import { createEquipment, updateEquipment } from './equipment.api.js'

const statusOptions = [
  { value: 'available', label: 'Available' },
  { value: 'in_use', label: 'In Use' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'out_of_service', label: 'Out of Service' },
]

export function EquipmentForm({ equipment, onClose, onSuccess }) {
  const dialogRef = useRef(null)
  const isEditing = Boolean(equipment)

  const [name, setName] = useState(equipment?.name || '')
  const [type, setType] = useState(equipment?.type || '')
  const [status, setStatus] = useState(equipment?.status || 'available')
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog || dialog.open) {
      return
    }

    dialog.showModal()
    dialog.querySelector('input')?.focus()
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = {}

    if (!name.trim()) {
      validationErrors.name = 'Name is required'
    } else if (name.trim().length < 2 || name.trim().length > 100) {
      validationErrors.name = 'Name must be between 2 and 100 characters'
    }

    if (!type.trim()) {
      validationErrors.type = 'Type is required'
    } else if (type.trim().length < 2 || type.trim().length > 50) {
      validationErrors.type = 'Type must be between 2 and 50 characters'
    }

    setErrors(validationErrors)
    setError('')

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    const data = { name: name.trim(), type: type.trim(), status }

    setIsSubmitting(true)

    try {
      const response = equipment
        ? await updateEquipment(equipment._id, data)
        : await createEquipment(data)

      toast.success(
        response?.message ||
          (isEditing ? 'Equipment updated successfully' : 'Equipment created successfully'),
      )
      onSuccess(response.data)
      dialogRef.current?.close()
    } catch (error) {
      const backendErrors = error.response?.data?.errors

      setError(
        backendErrors?.length
          ? backendErrors.map((item) => item.message).join(' ')
          : error.response?.data?.message ||
              (isEditing
                ? 'Failed to update equipment. Please try again.'
                : 'Failed to create equipment. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleCancel(event) {
    if (isSubmitting) {
      event.preventDefault()
    }
  }

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget && !isSubmitting) {
      dialogRef.current?.close()
    }
  }

  function closeDialog() {
    dialogRef.current?.close()
  }

  const inputClassName =
    'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900/10 disabled:opacity-60'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="equipment-form-title"
      onCancel={handleCancel}
      onClose={onClose}
      onClick={handleBackdropClick}
      className="fixed inset-0 m-auto h-fit max-h-[90vh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      <div className="flex items-start justify-between">
        <h2
          id="equipment-form-title"
          className="text-lg font-semibold text-slate-900"
        >
          {isEditing ? 'Edit Equipment' : 'Add Equipment'}
        </h2>
        <button
          type="button"
          onClick={closeDialog}
          disabled={isSubmitting}
          aria-label="Close dialog"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="equipment-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Name
          </label>
          <input
            id="equipment-name"
            name="name"
            type="text"
            autoComplete="off"
            placeholder="e.g. Cordless Drill"
            value={name}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'equipment-name-error' : undefined}
            onChange={(event) => {
              setName(event.target.value)
              setErrors((current) => ({ ...current, name: undefined }))
            }}
            className={inputClassName}
          />
          {errors.name && (
            <p id="equipment-name-error" className="mt-1 text-sm text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="equipment-type"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Type
          </label>
          <input
            id="equipment-type"
            name="type"
            type="text"
            autoComplete="off"
            placeholder="e.g. Power Tool"
            value={type}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? 'equipment-type-error' : undefined}
            onChange={(event) => {
              setType(event.target.value)
              setErrors((current) => ({ ...current, type: undefined }))
            }}
            className={inputClassName}
          />
          {errors.type && (
            <p id="equipment-type-error" className="mt-1 text-sm text-red-600">
              {errors.type}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="equipment-status"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Status
          </label>
          <select
            id="equipment-status"
            name="status"
            value={status}
            disabled={isSubmitting}
            onChange={(event) => setStatus(event.target.value)}
            className={`${inputClassName} bg-white`}
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={closeDialog}
            disabled={isSubmitting}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Add Equipment'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
