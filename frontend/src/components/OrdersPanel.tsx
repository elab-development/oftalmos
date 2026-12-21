import { useEffect, useState } from 'react'
import api from '../api/axios'
import type { Order } from '../types/models'
import { CHANNELS, formatDay, formatPrice, getError, PAYMENTS } from '../utils'
import { Button } from './Button'
import { DataTable, type Column } from './DataTable'
import { SalesAnalyticsPanel } from './SalesAnalyticsPanel'
import { StatusBadge } from './StatusBadge'

export function OrdersPanel() {
  const [orders, setOrders] = useState<Order[]>([])
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadOrders = () =>
    api
      .get('/orders')
      .then((res) => setOrders(res.data))
      .catch((err) => setError(getError(err, 'Nije moguće učitati porudžbine.')))
      .finally(() => setLoading(false))

  useEffect(() => {
    loadOrders()
  }, [])

  const changeStatus = async (id: number, newStatus: string) => {
    setError('')
    setMessage('')
    try {
      const res = await api.patch(`/orders/${id}/status`, { status: newStatus })
      setMessage(res.data.message)
      await loadOrders()
    } catch (err) {
      setError(getError(err, 'Promena statusa nije uspela.'))
    }
  }

  const columns: Column<Order>[] = [
    { header: 'Broj', render: (item) => item.id },
    { header: 'Datum', render: (item) => formatDay(item.created_at) },
    {
      header: 'Kupac',
      render: (item) => (
        <>
          {item.contact_name}
          <br />
          {item.contact_phone}
          {item.address && (
            <>
              <br />
              {item.address}
            </>
          )}
        </>
      ),
    },
    {
      header: 'Proizvodi',
      render: (item) => item.items.map((i) => `${i.name} x${i.quantity}`).join(', '),
    },
    { header: 'Kanal', render: (item) => CHANNELS[item.channel] },
    { header: 'Plaćanje', render: (item) => PAYMENTS[item.payment_method] },
    { header: 'Ukupno', render: (item) => formatPrice(item.total) },
    { header: 'Status', render: (item) => <StatusBadge status={item.status} /> },
    {
      header: 'Akcije',
      render: (item) =>
        item.status === 'pending' ? (
          <div className="flex gap-2">
            <Button onClick={() => changeStatus(item.id, 'completed')}>Završi</Button>
            <Button variant="danger" onClick={() => changeStatus(item.id, 'cancelled')}>
              Otkaži
            </Button>
          </div>
        ) : (
          '—'
        ),
    },
  ]

  if (loading) return <p className="text-sm text-slate-600">Učitavanje porudžbina...</p>

  return (
    <div className="space-y-6">
      {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <SalesAnalyticsPanel orders={orders} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Probne porudžbine</h2>
        <select
          aria-label="Status porudžbine"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">Svi statusi</option>
          <option value="pending">Na čekanju</option>
          <option value="completed">Završeno</option>
          <option value="cancelled">Otkazano</option>
        </select>
      </div>
      <DataTable
        columns={columns}
        data={orders.filter((o) => !status || o.status === status)}
        keyExtractor={(item) => item.id}
        emptyMessage="Nema porudžbina."
      />
    </div>
  )
}
