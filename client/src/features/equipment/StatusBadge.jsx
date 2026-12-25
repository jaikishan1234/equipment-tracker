const statusStyles = {
  available: {
    label: 'Available',
    className: 'bg-green-100 text-green-800',
  },
  in_use: {
    label: 'In Use',
    className: 'bg-blue-100 text-blue-800',
  },
  maintenance: {
    label: 'Maintenance',
    className: 'bg-amber-100 text-amber-800',
  },
  out_of_service: {
    label: 'Out of Service',
    className: 'bg-red-100 text-red-800',
  },
}

export function StatusBadge({ status }) {
  const badge = statusStyles[status] || {
    label: status || 'Unknown',
    className: 'bg-slate-100 text-slate-700',
  }

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${badge.className}`}
    >
      {badge.label}
    </span>
  )
}
