import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { ConfirmModal } from '../components/ConfirmModal'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { StatsCards } from '../components/StatsCards'
import { StatusBadge } from '../components/StatusBadge'
import type { AdminStats, Appointment, Service } from '../types/models'
import { formatDate, getError } from '../utils'
import { usePageTitle } from '../usePageTitle'

export function EmployeeAppointments() {
  usePageTitle('Termini', 'Termini pacijenata.')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [filterStatus, setFilterStatus] = useState('')
  const [filterDate, setFilterDate] = useState('')
  const [rejectId, setRejectId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [phoneModalOpen, setPhoneModalOpen] = useState(false)
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [phoneError, setPhoneError] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [note, setNote] = useState('')
  const [savingPhone, setSavingPhone] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      const appRes = await api.get('/appointments', {
        params: { status: filterStatus, date: filterDate },
      })
      const statsRes = await api.get('/admin/stats')
      setAppointments(appRes.data)
      setStats(statsRes.data)
    } catch (err) {
      setError(getError(err, 'Nije moguće učitati termine.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [filterStatus, filterDate])

  useEffect(() => {
    api
      .get('/services')
      .then((res) => {
        const active = res.data.filter((s: Service) => s.is_active)
        setServices(active)
        if (active.length > 0) {
          setServiceId(String(active[0].id))
        }
      })
      .catch(() => {
        setError('Nije moguće učitati usluge.')
      })
  }, [])

  const loadSlots = () => {
    setTime('')
    setSlots([])
    if (!serviceId || !date) return

    api
      .get('/appointments/available-slots', { params: { service_id: serviceId, date } })
      .then((res) => {
        setSlots(res.data.slots)
      })
      .catch((err) => {
        setPhoneError(getError(err, 'Nije moguće učitati termine.'))
      })
  }

  useEffect(() => {
    loadSlots()
  }, [serviceId, date])

  const handleStatusChange = async (id: number, status: string) => {
    setMessage('')
    setError('')
    try {
      const res = await api.patch(`/appointments/${id}/status`, { status })
      setMessage(res.data.message)
      await loadData()
    } catch (err) {
      setError(getError(err, 'Promena statusa nije uspela.'))
    }
  }

  const handleReject = () => {
    if (rejectId) {
      handleStatusChange(rejectId, 'rejected')
    }
    setRejectId(null)
  }

  const openPhoneModal = () => {
    setPhoneError('')
    setDate('')
    setContactName('')
    setContactPhone('')
    setNote('')
    setPhoneModalOpen(true)
  }

  const handleCreatePhoneAppointment = async (e: FormEvent) => {
    e.preventDefault()
    setPhoneError('')
    setError('')
    setMessage('')
    setSavingPhone(true)
    try {
      const res = await api.post('/appointments/phone', {
        service_id: Number(serviceId),
        date,
        time,
        contact_name: contactName.trim(),
        contact_phone: contactPhone.trim(),
        note: note.trim() || null,
      })
      setMessage(res.data.message)
      setPhoneModalOpen(false)
      await loadData()
    } catch (err) {
      setPhoneError(getError(err, 'Dodavanje telefonskog termina nije uspelo.'))
      loadSlots()
    } finally {
      setSavingPhone(false)
    }
  }

  const columns: Column<Appointment>[] = [
    {
      header: 'Pacijent / Kontakt',
      render: (item) => (
        <div>
          <p className="font-medium text-slate-900">{item.contact_name}</p>
          <p className="text-xs text-stone-500">{item.contact_phone}</p>
        </div>
      ),
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name ?? `Usluga #${item.service_id}`,
    },
    {
      header: 'Datum i vreme',
      render: (item) => formatDate(item.date, item.time),
    },
    {
      header: 'Zakazano',
      render: (item) => (item.source === 'phone' ? 'Telefonom' : 'Online'),
    },
    {
      header: 'Napomena',
      render: (item) => item.note || '—',
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Promena statusa',
      render: (item) => (
        <div className="flex gap-2">
          {item.status === 'pending' && (
            <>
              <Button onClick={() => handleStatusChange(item.id, 'confirmed')}>Potvrdi</Button>
              <Button variant="danger" onClick={() => setRejectId(item.id)}>
                Odbij
              </Button>
            </>
          )}
          {item.status === 'confirmed' && (
            <Button variant="outline" onClick={() => handleStatusChange(item.id, 'completed')}>
              Završen
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="bg-stone-50/70 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
              Ordinacijski raspored
            </span>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
              Upravljanje terminima
            </h1>
          </div>
          <Button onClick={openPhoneModal}>+ Telefonski termin</Button>
        </div>

        {stats && <StatsCards stats={stats} />}

        <div className="mb-6 flex flex-wrap items-end gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="filter-status" className="text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="filter-status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Svi statusi</option>
              <option value="pending">Na čekanju</option>
              <option value="confirmed">Potvrđeno</option>
              <option value="rejected">Odbijeno</option>
              <option value="cancelled">Otkazano</option>
              <option value="completed">Završeno</option>
            </select>
          </div>
          <Input
            id="filter-date"
            label="Datum"
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          <Button
            variant="secondary"
            onClick={() => {
              setFilterStatus('')
              setFilterDate('')
            }}
          >
            Poništi filtere
          </Button>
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
            emptyMessage="Nema pregleda za izabrane filtere."
          />
        )}

        <Modal
          isOpen={phoneModalOpen}
          title="Novi telefonski termin"
          onClose={() => setPhoneModalOpen(false)}
        >
          <form onSubmit={handleCreatePhoneAppointment} className="space-y-4">
            {phoneError && <p className="text-sm text-red-700">{phoneError}</p>}
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Usluga *</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {services.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Datum *"
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
              <div className="flex flex-col gap-1">
                <label htmlFor="phone-time" className="text-sm font-medium text-slate-700">
                  Slobodan termin *
                </label>
                <select
                  id="phone-time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="">
                    {date && slots.length === 0 ? 'Nema slobodnih termina' : 'Izaberite termin'}
                  </option>
                  {slots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Ime i prezime *"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <Input
                label="Telefon *"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>
            <Input label="Napomena" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="secondary" onClick={() => setPhoneModalOpen(false)}>
                Otkaži
              </Button>
              <Button type="submit" loading={savingPhone}>
                Sačuvaj termin
              </Button>
            </div>
          </form>
        </Modal>

        <ConfirmModal
          isOpen={rejectId !== null}
          text="Da li želite da odbijete pregled?"
          onConfirm={handleReject}
          onClose={() => setRejectId(null)}
        />
      </div>
    </div>
  )
}

export default EmployeeAppointments