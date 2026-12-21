import type { AdminStats } from '../types/models'

export function StatsCards({ stats }: { stats: AdminStats }) {
  const cards = [
    { label: 'Termina danas', value: stats.appointments_today },
    { label: 'Na čekanju', value: stats.appointments_pending },
    { label: 'Online ovog meseca', value: stats.online_this_month },
    { label: 'Ukupno okvira', value: stats.frames_total },
  ]

  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <p className="text-xs font-medium uppercase text-slate-500">{card.label}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{card.value ?? 0}</p>
        </div>
      ))}
    </div>
  )
}
