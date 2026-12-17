import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment, AppointmentStatus, Service } from '../types/models'

export function EmployeeAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [phoneModalOpen, setPhoneModalOpen] = useState(false)
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [note, setNote] = useState('')
  const [savingPhone, setSavingPhone] = useState(false)

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [appRes, srvRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/services'),
      ])
      const appList: Appointment[] = Array.isArray(appRes.data)
        ? appRes.data
        : appRes.data.data ?? []
      const srvList: Service[] = Array.isArray(srvRes.data)
        ? srvRes.data
        : srvRes.data.data ?? []

      setAppointments(appList)
      setServices(srvList)
      if (srvList.length > 0 && !serviceId) {
        setServiceId(String(srvList[0].id))
      }
    } catch {
      setError('Nije moguće učitati termine.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleStatusChange = async (id: number, status: AppointmentStatus) => {
    setMessage('')
    setError('')
    try {
      await api.patch(`/appointments/${id}/status`, { status })
      setMessage('Status termina je ažuriran.')
      await loadData()
    } catch {
      setError('Promena statusa nije uspela.')
    }
  }

  const handleCreatePhoneAppointment = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!serviceId || !date || !time || !contactName.trim() || !contactPhone.trim()) {
      setError('Popunite sva obavezna polja za telefonski termin.')
      return
    }
    setSavingPhone(true)
    try {
      await api.post('/appointments/phone', {
        service_id: Number(serviceId),
        date,
        time,
        contact_name: contactName.trim(),
        contact_phone: contactPhone.trim(),
        note: note.trim() || null,
      })
      setMessage('Telefonski termin je dodat.')
      setPhoneModalOpen(false)
      setDate('')
      setTime('')
      setContactName('')
      setContactPhone('')
      setNote('')
      await loadData()
    } catch {
      setError('Dodavanje telefonskog termina nije uspelo.')
    } finally {
      setSavingPhone(false)
    }
  }

  const columns: Column<Appointment>[] = [
    {
      header: 'Pacijent / Kontakt',
      render: (item) => (
        <div>
          <p className="font-medium text-slate-900">
            {item.patient
              ? `${item.patient.first_name} ${item.patient.last_name}`
              : (item as { contact_name?: string }).contact_name || 'Pacijent'}
          </p>
          <p className="text-xs text-stone-500">
            {item.patient?.phone || (item as { contact_phone?: string }).contact_phone || '—'}
          </p>
        </div>
      ),
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name ?? `Usluga #${item.service_id}`,
    },
    {
      header: 'Datum i vreme',
      render: (item) => `${item.appointment_date} • ${item.appointment_time}`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Promena statusa',
      render: (item) => (
        <select
          value={item.status}
          onChange={(e) => handleStatusChange(item.id, e.target.value as AppointmentStatus)}
          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
        >
          <option value="scheduled">Zakazan</option>
          <option value="completed">Završen</option>
          <option value="cancelled">Otkazan</option>
        </select>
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
          <Button onClick={() => setPhoneModalOpen(true)}>+ Telefonski termin</Button>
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
            emptyMessage="Nema evidentiranih termina."
          />
        )}

        <Modal
          isOpen={phoneModalOpen}
          title="Novi telefonski termin"
          onClose={() => setPhoneModalOpen(false)}
        >
          <form onSubmit={handleCreatePhoneAppointment} className="space-y-4">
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
              <Input label="Datum *" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <Input
                label="Vreme *"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Ime i prezime *"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <Input
                label="Telefon *"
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
      </div>
    </div>
  )
}

export default EmployeeAppointments