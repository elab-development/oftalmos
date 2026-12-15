import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment } from '../types/models'

export function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null)
  const [canceling, setCanceling] = useState(false)

  const fetchAppointments = () => {
    setLoading(true)
    api
      .get('/appointments')
      .then((res) => {
        const list: Appointment[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setAppointments(list)
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati termine.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleCancel = async () => {
    if (!cancelTarget) return
    setCanceling(true)
    try {
      await api.post(`/appointments/${cancelTarget.id}/cancel`)
      setCancelTarget(null)
      fetchAppointments()
    } catch {
      setError('Otkazivanje termina nije uspelo.')
      setCancelTarget(null)
    } finally {
      setCanceling(false)
    }
  }

  const filtered = appointments.filter((item) => {
    if (!statusFilter) return true
    return item.status === statusFilter
  })

  const canCancel = (status?: string) => {
    const s = (status || '').toUpperCase()
    return s === 'PENDING' || s === 'CONFIRMED' || s === 'SCHEDULED'
  }

  const columns: Column<Appointment>[] = [
    {
      header: 'Datum i vreme',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.appointment_date} {item.appointment_time}
        </span>
      ),
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name || `#${item.service_id}`,
    },
    {
      header: 'Lekar',
      render: (item) =>
        item.doctor
          ? `Dr ${item.doctor.first_name} ${item.doctor.last_name}`
          : `#${item.doctor_id}`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Akcije',
      render: (item) =>
        canCancel(item.status) ? (
          <Button
            variant="danger"
            onClick={(e) => {
              e.stopPropagation()
              setCancelTarget(item)
            }}
          >
            Otkaži
          </Button>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        ),
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Moji termini</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pregled zakazanih, završenih i otkazanih pregleda.
          </p>
        </div>

        <Link
          to="/zakazivanje"
          className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          + Zakaži novi termin
        </Link>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <label htmlFor="appointment-status" className="text-sm font-medium text-slate-700">
          Status:
        </label>
        <select
          id="appointment-status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
        >
          <option value="">Svi statusi</option>
          <option value="scheduled">Zakazan</option>
          <option value="completed">Završen</option>
          <option value="cancelled">Otkazan</option>
        </select>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje termina...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(item) => item.id}
          emptyMessage="Nemate evidentiranih termina."
        />
      )}

      <Modal
        isOpen={Boolean(cancelTarget)}
        title="Otkazivanje termina"
        onClose={() => setCancelTarget(null)}
      >
        <p className="text-sm text-slate-600">
          Da li ste sigurni da želite da otkažete termin{' '}
          {cancelTarget ? `${cancelTarget.appointment_date} u ${cancelTarget.appointment_time}` : ''}
          ?
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setCancelTarget(null)}>
            Zadrži termin
          </Button>
          <Button variant="danger" loading={canceling} onClick={handleCancel}>
            Potvrdi otkazivanje
          </Button>
        </div>
      </Modal>
    </div>
  )
}

export default MyAppointments