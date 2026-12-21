import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { ConfirmModal } from '../components/ConfirmModal'
import { DataTable, type Column } from '../components/DataTable'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment } from '../types/models'
import { formatDate, getError } from '../utils'
import { usePageTitle } from '../usePageTitle'

export function MyAppointments() {
  usePageTitle('Moji termini', 'Pregled zakazanih termina.')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [cancelId, setCancelId] = useState<number | null>(null)

  const loadAppointments = () => {
    setLoading(true)
    api
      .get('/my/appointments')
      .then((res) => {
        const raw = res.data
        const list: Appointment[] = Array.isArray(raw) ? raw : raw.data ?? []
        setAppointments(list)
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati vaše termine.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    loadAppointments()
  }, [])

  const handleCancel = async () => {
    setMessage('')
    setError('')
    try {
      const res = await api.patch(`/appointments/${cancelId}/cancel`)
      setMessage(res.data.message)
      loadAppointments()
    } catch (err) {
      setError(getError(err, 'Otkazivanje termina nije uspelo.'))
    }
    setCancelId(null)
  }

  const columns: Column<Appointment>[] = [
    {
      header: 'Usluga',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.service?.name ?? `Usluga #${item.service_id}`}
        </span>
      ),
    },
    {
      header: 'Datum i vreme',
      render: (item) => formatDate(item.date, item.time),
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Napomena',
      render: (item) => item.note || '—',
    },
    {
      header: 'Akcija',
      render: (item) =>
        item.status === 'pending' || item.status === 'confirmed' ? (
          <Button variant="danger" onClick={() => setCancelId(item.id)}>
            Otkaži
          </Button>
        ) : (
          <span className="text-xs text-stone-400">—</span>
        ),
    },
  ]

  return (
    <div className="bg-stone-50/70 py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
              Pregled zakazanih termina
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              Moji termini
            </h1>
          </div>
          <Link
            to="/zakazivanje"
            className="rounded-full bg-teal-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
          >
            + Novi termin
          </Link>
        </div>

        {message && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-stone-500">Učitavanje termina...</p>
        ) : (
          <DataTable
            columns={columns}
            data={appointments}
            keyExtractor={(item) => item.id}
            emptyMessage="Trenutno nemate zakazanih termina."
          />
        )}

        <ConfirmModal
          isOpen={cancelId !== null}
          text="Da li želite da otkažete pregled?"
          onConfirm={handleCancel}
          onClose={() => setCancelId(null)}
        />
      </div>
    </div>
  )
}

export default MyAppointments