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
    scheduled: {
      text: 'Zakazan',
      classes: 'bg-sky-50 text-sky-800 ring-1 ring-sky-600/20',
    },
    completed: {
      text: 'Završen',
      classes: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/20',
    },
    cancelled: {
      text: 'Otkazan',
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