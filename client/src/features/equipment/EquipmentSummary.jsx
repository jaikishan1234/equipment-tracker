import { CircleCheck, CircleX, ClipboardList, Package, Wrench } from 'lucide-react'

export function EquipmentSummary({ equipment }) {
  const cards = [
    {
      label: 'Total Equipment',
      value: equipment.length,
      icon: Package,
    },
    {
      label: 'Available',
      value: equipment.filter((item) => item.status === 'available').length,
      icon: CircleCheck,
    },
    {
      label: 'In Use',
      value: equipment.filter((item) => item.status === 'in_use').length,
      icon: ClipboardList,
    },
    {
      label: 'Maintenance',
      value: equipment.filter((item) => item.status === 'maintenance').length,
      icon: Wrench,
    },
    {
      label: 'Out of Service',
      value: equipment.filter((item) => item.status === 'out_of_service').length,
      icon: CircleX,
    },
  ]

  return (
    <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon

        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">{card.label}</p>
              <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
                <Icon className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              {card.value}
            </p>
          </div>
        )
      })}
    </section>
  )
}
