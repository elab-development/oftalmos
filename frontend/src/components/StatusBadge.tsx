import type { AppointmentStatus } from '../types/models'

interface StatusBadgeProps {
  status: AppointmentStatus | boolean | string
}

const STATUS_MAP: Record<string, { label: string; classes: string }> = {
  pending: {
    label: 'Na čekanju',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  confirmed: {
    label: 'Potvrđen',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  rejected: {
    label: 'Odbijen',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  completed: {
    label: 'Završen',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  cancelled: {
    label: 'Otkazan',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
  },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  if (typeof status === 'boolean') {
    return (
      <span
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
          status
            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
            : 'border-slate-200 bg-slate-100 text-slate-600'
        }`}
      >
        {status ? 'Aktivno' : 'Neaktivno'}
      </span>
    )
  }

  const key = String(status).toLowerCase()
  const mapped = STATUS_MAP[key]

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        mapped ? mapped.classes : 'border-slate-200 bg-slate-100 text-slate-700'
      }`}
    >
      {mapped ? mapped.label : String(status)}
    </span>
  )
}