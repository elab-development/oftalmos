import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment, Service } from '../types/models'



export function EmployeeAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [services, setServices] = useState<Service[]>([])

  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [phoneModalOpen, setPhoneModalOpen] = useState(false)
  const [phoneServiceId, setPhoneServiceId] = useState('')
  const [phoneContactName, setPhoneContactName] = useState('')
  const [phoneContactPhone, setPhoneContactPhone] = useState('')
  const [phoneDate, setPhoneDate] = useState('')
  const [phoneSlots, setPhoneSlots] = useState<string[]>([])
  const [phoneTime, setPhoneTime] = useState('')
  const [phoneNote, setPhoneNote] = useState('')
  const [loadingPhoneSlots, setLoadingPhoneSlots] = useState(false)
  const [savingPhone, setSavingPhone] = useState(false)

  const fetchAppointments = () => {
    setLoading(true)
    const params: Record<string, string> = {}
    if (statusFilter) params.status = statusFilter
    if (dateFilter) params.date = dateFilter
    if (sourceFilter) params.source = sourceFilter

    api
      .get('/appointments', { params })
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
    api
      .get('/services')
      .then((res) => {
        const list: Service[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setServices(list.filter((s) => s.is_active !== false))
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchAppointments()
  }, [statusFilter, dateFilter, sourceFilter])

  useEffect(() => {
    setPhoneTime('')
    setPhoneSlots([])
    if (!phoneServiceId || !phoneDate) return

    setLoadingPhoneSlots(true)
    api
      .get('/appointments/available-slots', {
        params: {
          service_id: Number(phoneServiceId),
          date: phoneDate,
        },
      })
      .then((res) => {
        const raw = Array.isArray(res.data?.slots) ? res.data.slots : []
        setPhoneSlots(raw.filter((s: unknown): s is string => typeof s === 'string'))
      })
      .catch(() => {
        setPhoneSlots([])
      })
      .finally(() => {
        setLoadingPhoneSlots(false)
      })
  }, [phoneServiceId, phoneDate])

  const handleStatusChange = async (id: number, status: 'confirmed' | 'rejected' | 'completed') => {
    setMessage('')
    setError('')
    try {
      const res = await api.patch(`/appointments/${id}/status`, { status })
      setMessage(res.data?.message || 'Status pregleda je promenjen.')
      fetchAppointments()
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } }
      setError(apiErr.response?.data?.message || 'Nije moguće promeniti status termina.')
    }
  }

  const openPhoneModal = () => {
    setPhoneServiceId(services[0] ? String(services[0].id) : '')
    setPhoneContactName('')
    setPhoneContactPhone('')
    setPhoneDate('')
    setPhoneTime('')
    setPhoneNote('')
    setPhoneModalOpen(true)
  }

  const handlePhoneSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!phoneServiceId || !phoneContactName.trim() || !phoneContactPhone.trim() || !phoneDate || !phoneTime) {
      setError('Popunite uslugu, ime i prezime, telefon, datum i vreme.')
      return
    }

    setSavingPhone(true)
    try {
      const res = await api.post('/appointments/phone', {
        service_id: Number(phoneServiceId),
        contact_name: phoneContactName.trim(),
        contact_phone: phoneContactPhone.trim(),
        date: phoneDate,
        time: phoneTime,
        note: phoneNote.trim() || null,
      })
      setPhoneModalOpen(false)
      setMessage(res.data?.message || 'Termin je zapamćen.')
      fetchAppointments()
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } }
      setError(apiErr.response?.data?.message || 'Zakazivanje telefonskog termina nije uspelo.')
    } finally {
      setSavingPhone(false)
    }
  }

  const columns: Column<Appointment>[] = [
    {
      header: 'Datum i vreme',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.date} • {item.time}
        </span>
      ),
    },
    {
      header: 'Pacijent / Kontakt',
      render: (item) => {
        const fullName = item.patient
          ? `${item.patient.first_name} ${item.patient.last_name}`
          : item.contact_name || '—'
        const phone = item.contact_phone || item.patient?.phone
        return (
          <div>
            <p className="font-medium text-slate-900">{fullName}</p>
            {phone && <p className="text-xs text-slate-500">{phone}</p>}
          </div>
        )
      },
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name || `Usluga #${item.service_id}`,
    },
    {
      header: 'Izvor',
      render: (item) => (item.source === 'phone' ? 'Telefon' : 'Online'),
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex flex-wrap gap-2">
          {item.status === 'pending' && (
            <>
              <Button variant="outline" onClick={() => handleStatusChange(item.id, 'confirmed')}>
                Potvrdi
              </Button>
              <Button variant="danger" onClick={() => handleStatusChange(item.id, 'rejected')}>
                Odbij
              </Button>
            </>
          )}
          {item.status === 'confirmed' && (
            <Button variant="outline" onClick={() => handleStatusChange(item.id, 'completed')}>
              Završi
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upravljanje terminima</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pregled termina, potvrda ili odbijanje zahteva, evidentiranje završetka i telefonsko
            zakazivanje.
          </p>
        </div>
        <Button type="button" onClick={openPhoneModal}>
          + Telefonski termin
        </Button>
      </div>

      {message && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-4 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="emp-status-filter" className="text-sm font-medium text-slate-700">
            Filter po statusu
          </label>
          <select
            id="emp-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Svi statusi</option>
            <option value="pending">Na čekanju</option>
            <option value="confirmed">Potvrđen</option>
            <option value="rejected">Odbijen</option>
            <option value="completed">Završen</option>
            <option value="cancelled">Otkazan</option>
          </select>
        </div>

        <Input
          label="Filter po datumu"
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />

        <div className="flex flex-col gap-1">
          <label htmlFor="emp-source-filter" className="text-sm font-medium text-slate-700">
            Izvor termina
          </label>
          <select
            id="emp-source-filter"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="">Svi izvori</option>
            <option value="online">Online</option>
            <option value="phone">Telefon</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Učitavanje termina...</p>
      ) : (
        <DataTable
          columns={columns}
          data={appointments}
          keyExtractor={(item) => item.id}
          emptyMessage="Nema termina za izabrane filtere."
        />
      )}

      <Modal
        isOpen={phoneModalOpen}
        title="Novi telefonski termin"
        onClose={() => setPhoneModalOpen(false)}
      >
        <form onSubmit={handlePhoneSubmit} className="space-y-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="phone-service" className="text-sm font-medium text-slate-700">
              Usluga *
            </label>
            <select
              id="phone-service"
              value={phoneServiceId}
              onChange={(e) => setPhoneServiceId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              {services.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.name} ({s.duration_minutes} min)
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Ime i prezime *"
              value={phoneContactName}
              onChange={(e) => setPhoneContactName(e.target.value)}
            />
            <Input
              label="Telefon *"
              value={phoneContactPhone}
              onChange={(e) => setPhoneContactPhone(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Datum *"
              type="date"
              value={phoneDate}
              onChange={(e) => setPhoneDate(e.target.value)}
            />
            <div className="flex flex-col gap-1">
              <label htmlFor="phone-time" className="text-sm font-medium text-slate-700">
                Slobodan termin *
              </label>
              <select
                id="phone-time"
                value={phoneTime}
                disabled={loadingPhoneSlots || phoneSlots.length === 0}
                onChange={(e) => setPhoneTime(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">
                  {loadingPhoneSlots
                    ? 'Učitavanje...'
                    : phoneSlots.length === 0
                      ? 'Nema slobodnih termina'
                      : 'Izaberite vreme'}
                </option>
                {phoneSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Napomena"
            value={phoneNote}
            onChange={(e) => setPhoneNote(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setPhoneModalOpen(false)}>
              Otkaži
            </Button>
            <Button type="submit" loading={savingPhone}>
              Sačuvaj termin
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default EmployeeAppointments