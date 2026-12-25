import { PackageOpen, Pencil, Trash } from 'lucide-react'
import { StatusBadge } from './StatusBadge.jsx'

export function EquipmentTable({ equipment, onEdit, onDelete }) {
  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Equipment Inventory
        </h2>
        <p className="text-sm text-slate-600">
          {equipment.length} {equipment.length === 1 ? 'item' : 'items'}
        </p>
      </div>

      {equipment.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-10 text-center">
          <span className="rounded-full bg-slate-100 p-3 text-slate-500">
            <PackageOpen className="h-6 w-6" />
          </span>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No equipment found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Equipment you add will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-t border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {equipment.map((item) => (
                <tr key={item._id} className="text-slate-700">
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-5 py-3.5">{item.type}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        aria-label={`Edit ${item.name}`}
                        className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-lg border border-slate-300 p-2 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
