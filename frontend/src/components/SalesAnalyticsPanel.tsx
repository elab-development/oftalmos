import type { Order } from '../types/models'
import { CHANNELS, formatPrice } from '../utils'

interface Row {
  label: string
  value: number
}

function Bars({ title, rows, money }: { title: string; rows: Row[]; money?: boolean }) {
  const max = Math.max(1, ...rows.map((row) => row.value))

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <div className="mt-3 space-y-3">
        {rows.length === 0 && <p className="text-sm text-slate-600">Nema podataka.</p>}
        {rows.map((row) => (
          <div key={row.label} className="space-y-1 text-xs text-slate-800">
            <div className="flex justify-between gap-3">
              <span>{row.label}</span>
              <span className="shrink-0 font-semibold">{money ? formatPrice(row.value) : row.value}</span>
            </div>
            <div className="h-2 rounded-full bg-stone-100">
              <div
                className="h-full rounded-full bg-teal-800"
                style={{ width: `${(row.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SalesAnalyticsPanel({ orders }: { orders: Order[] }) {
  const completed = orders.filter((o) => o.status === 'completed')
  const revenue = completed.reduce((sum, o) => sum + Number(o.total), 0)

  const products: Record<string, number> = {}
  const months: Record<string, number> = {}
  const channels: Record<string, number> = {}

  for (const order of [...completed].reverse()) {
    for (const item of order.items) {
      products[item.name] = (products[item.name] ?? 0) + item.quantity
    }
    const date = new Date(order.created_at)
    const month = `${date.getMonth() + 1}/${date.getFullYear()}`
    months[month] = (months[month] ?? 0) + Number(order.total)
    const channel = CHANNELS[order.channel]
    channels[channel] = (channels[channel] ?? 0) + Number(order.total)
  }

  const toRows = (data: Record<string, number>) =>
    Object.entries(data).map(([label, value]) => ({ label, value }))
  const sortRows = (rows: Row[]) => rows.sort((a, b) => b.value - a.value)

  const count = (status: string) => orders.filter((o) => o.status === status).length

  const cards = [
    { label: 'Ukupno porudžbina', value: orders.length },
    { label: 'Prihod od završenih', value: formatPrice(revenue) },
    {
      label: 'Prosečna porudžbina',
      value: formatPrice(completed.length ? Math.round(revenue / completed.length) : 0),
    },
    { label: 'Završenih porudžbina', value: completed.length },
  ]

  return (
    <section>
      <h2 className="text-xl font-bold text-slate-900">Analitika prodaje</h2>
      <p className="mt-1 text-sm text-slate-600">
        Uzorak probnih porudžbina. Prihodi, proizvodi i kanali se računaju iz završenih.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-stone-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-600">{card.label}</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Bars title="Prihod po mesecima" rows={toRows(months)} money />
        <Bars title="Najprodavaniji artikli (komada)" rows={sortRows(toRows(products)).slice(0, 5)} />
        <Bars
          title="Statusi porudžbina"
          rows={[
            { label: 'Na čekanju', value: count('pending') },
            { label: 'Završeno', value: count('completed') },
            { label: 'Otkazano', value: count('cancelled') },
          ]}
        />
        <Bars title="Prihod po kanalu dolaska" rows={sortRows(toRows(channels))} money />
      </div>
    </section>
  )
}
