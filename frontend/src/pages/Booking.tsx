import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'
import type { Service } from '../types/models'

export function Booking() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [services, setServices] = useState<Service[]>([])
  const [serviceId, setServiceId] = useState('')
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [selectedTime, setSelectedTime] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [note, setNote] = useState('')
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setContactName((prev) => prev || `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim())
      setContactPhone((prev) => prev || user.phone || '')
    }
  }, [user])

  useEffect(() => {
    api
      .get('/services')
      .then((res) => {
        const raw = res.data
        const list: Service[] = Array.isArray(raw) ? raw : raw.data ?? []
        const active = list.filter((s) => s.is_active !== false)
        setServices(active)
        if (active.length > 0) {
          setServiceId(String(active[0].id))
        }
      })
      .catch(() => {
        setError('Nije moguće učitati usluge za zakazivanje.')
      })
  }, [])

  useEffect(() => {
    if (!serviceId || !date) {
      setSlots([])
      setSelectedTime('')
      return
    }

    setLoadingSlots(true)
    setSelectedTime('')
    api
      .get('/appointments/available-slots', {
        params: { service_id: serviceId, date },
      })
      .then((res) => {
        const raw = res.data
        const list = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.slots)
            ? raw.slots
            : Array.isArray(raw?.data)
              ? raw.data
              : []
        const normalized = list.map((item: string | { time?: string; slot?: string }) =>
          typeof item === 'string' ? item : item.time ?? item.slot ?? ''
        ).filter(Boolean)
        setSlots(normalized)
      })
      .catch(() => {
        setSlots([])
      })
      .finally(() => {
        setLoadingSlots(false)
      })
  }, [serviceId, date])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!serviceId || !date || !selectedTime || !contactName.trim() || !contactPhone.trim()) {
      setError('Izaberite uslugu, datum, slobodan termin i unesite kontakt podatke.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/appointments', {
        service_id: Number(serviceId),
        date,
        time: selectedTime,
        contact_name: contactName.trim(),
        contact_phone: contactPhone.trim(),
        note: note.trim() || null,
      })
      navigate('/moji-termini', { replace: true })
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Zakazivanje termina nije uspelo.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-stone-50/70 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200/90 bg-white p-8 shadow-2xs">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
            Zakazivanje pregleda
          </span>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Rezervišite svoj termin
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Izaberite vrstu pregleda i datum kako biste videli dostupne termine u ordinaciji.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="booking-service" className="text-sm font-medium text-slate-700">
                  Usluga *
                </label>
                <select
                  id="booking-service"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-900/15"
                >
                  {services.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.name} ({srv.duration_minutes} min)
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Datum *"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">Slobodni termini *</span>
              {!date ? (
                <p className="mt-2 text-xs text-stone-500">
                  Prvo izaberite datum da se prikažu slobodni termini.
                </p>
              ) : loadingSlots ? (
                <p className="mt-2 text-xs text-stone-500">Učitavanje slobodnih termina...</p>
              ) : slots.length === 0 ? (
                <p className="mt-2 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-600">
                  Nema slobodnih termina za izabrani datum i uslugu.
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {slots.map((slot) => {
                    const active = selectedTime === slot
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedTime(slot)}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-teal-900 text-white'
                            : 'border border-stone-300 bg-white text-slate-800 hover:border-teal-900'
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Ime i prezime *"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <Input
                label="Kontakt telefon *"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>

            <Input
              label="Napomena"
              placeholder="Dioptrija, tegobe ili dodatna napomena..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" loading={submitting} className="px-6 py-2.5">
                Potvrdi termin
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Booking