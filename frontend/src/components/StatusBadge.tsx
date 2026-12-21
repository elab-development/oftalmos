import type { AppointmentStatus } from '../types/models'

interface StatusBadgeProps {
  status: AppointmentStatus | boolean
  activeLabel?: string
  inactiveLabel?: string
}

export function StatusBadge({
  status,
  activeLabel = 'Aktivan',
  inactiveLabel = 'Neaktivan',
}: StatusBadgeProps) {
  if (typeof status === 'boolean') {
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
          status ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20' : 'bg-stone-100 text-stone-600'
        }`}
      >
        {status ? activeLabel : inactiveLabel}
      </span>
    )
  }

  const statusMap: Record<AppointmentStatus, { text: string; classes: string }> = {
    pending: {
      text: 'Na čekanju',
      classes: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/20',
    },
    confirmed: {
      text: 'Potvrđeno',
      classes: 'bg-sky-50 text-sky-800 ring-1 ring-sky-600/20',
    },
    rejected: {
      text: 'Odbijeno',
      classes: 'bg-red-50 text-red-700 ring-1 ring-red-600/20',
    },
    completed: {
      text: 'Završeno',
      classes: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20',
    },
    cancelled: {
      text: 'Otkazano',
      classes: 'bg-red-50 text-red-700 ring-1 ring-red-600/20',
    },
  }

  const current = statusMap[status] ?? {
    text: String(status),
    classes: 'bg-stone-100 text-stone-700',
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${current.classes}`}>
      {current.text}
    </span>
  )
}