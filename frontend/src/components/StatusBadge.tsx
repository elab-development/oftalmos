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
          status ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
        }`}
      >
        {status ? activeLabel : inactiveLabel}
      </span>
    )
  }

  const statusMap: Record<AppointmentStatus, { text: string; classes: string }> = {
    scheduled: {
      text: 'Zakazan',
      classes: 'bg-sky-100 text-sky-800',
    },
    completed: {
      text: 'Završen',
      classes: 'bg-emerald-100 text-emerald-800',
    },
    cancelled: {
      text: 'Otkazan',
      classes: 'bg-red-100 text-red-800',
    },
  }

  const current = statusMap[status] ?? {
    text: String(status),
    classes: 'bg-slate-100 text-slate-700',
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${current.classes}`}>
      {current.text}
    </span>
  )
}