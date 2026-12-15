import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'
import type { Service } from '../types/models'

interface LocationState {
  serviceId?: number
}

function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function Booking() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const initialServiceId = (location.state as LocationState | null)?.serviceId

  const [services, setServices] = useState<Service[]>([])
  const [serviceId, setServiceId] = useState(initialServiceId ? String(initialServiceId) : '')
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [selectedSlot, setSelectedSlot] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [note, setNote] = useState('')

  const [loadingInitial, setLoadingInitial] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [slotsError, setSlotsError] = useState('')

  useEffect(() => {
    if (user) {
      setContactName((prev) => prev || `${user.first_name} ${user.last_name}`.trim())
      setContactPhone((prev) => prev || user.phone || '')
    }
  }, [user])

  useEffect(() => {
    setLoadingInitial(true)
    api
      .get('/services')
      .then((res) => {
        const servicesList: Service[] = Array.isArray(res.data)
          ? res.data
          : res.data.data ?? []
        setServices(servicesList.filter((s) => s.is_active !== false))
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati usluge za zakazivanje.')
      })
      .finally(() => {
        setLoadingInitial(false)
      })
  }, [])

  useEffect(() => {
    setSelectedSlot('')
    setSlots([])
    setSlotsError('')

    if (!serviceId || !date) {
      return
    }

    setLoadingSlots(true)
    api
      .get('/appointments/available-slots', {
        params: {
          service_id: Number(serviceId),
          date,
        },
      })
      .then((res) => {
        const raw = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.slots)
            ? res.data.slots
            : Array.isArray(res.data?.data)
              ? res.data.data
              : []

        const normalized: string[] = raw
          .map((item: unknown) => {
            if (typeof item === 'string') return item
            if (item && typeof item === 'object') {
              const obj = item as Record<string, unknown>
              return String(obj.time ?? obj.slot ?? obj.start_time ?? '')
            }
            return ''
          })
          .filter(Boolean)

        setSlots(normalized)
        if (normalized.length === 0) {
          setSlotsError('Nema slobodnih termina za izabrani datum i uslugu.')
        }
      })
      .catch((err: unknown) => {
        const apiErr = err as { response?: { data?: { message?: string } } }
        setSlotsError(
          apiErr.response?.data?.message || 'Nije moguće učitati slobodne termine.'
        )
      })
      .finally(() => {
        setLoadingSlots(false)
      })
  }, [serviceId, date])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!serviceId || !date || !selectedSlot) {
      setError('Izaberite uslugu, datum i slobodan termin.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/appointments', {
        service_id: Number(serviceId),
        date,
        time: selectedSlot,
        contact_name: contactName.trim() || undefined,
        contact_phone: contactPhone.trim() || undefined,
        note: note.trim() || undefined,
      })
      navigate('/moji-termini')
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: {
            message?: string
            errors?: Record<string, string[]>
          }
        }
      }
      const firstValidationError = apiErr.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : null
      setError(
        firstValidationError ||
          apiErr.response?.data?.message ||
          'Zakazivanje termina nije uspelo.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const today = getTodayDateString()
  const selectedService = services.find((s) => String(s.id) === serviceId)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Zakazivanje pregleda</h1>
        <p className="mt-1 text-sm text-slate-600">
          Izaberite uslugu, datum i jedan od dostupnih termina u ordinaciji.
        </p>
      </div>

      {loadingInitial ? (
        <p className="text-sm text-slate-500">Učitavanje usluga...</p>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor="booking-service" className="text-sm font-medium text-slate-700">
                  Usluga
                </label>
                <select
                  id="booking-service"
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
                >
                  <option value="">Izaberite uslugu</option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.duration_minutes} min — {Number(s.price).toLocaleString('sr-RS')} RSD)
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Datum pregleda"
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            {selectedService && (
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">{selectedService.name}</p>
                {selectedService.description && (
                  <p className="mt-1 text-slate-600">{selectedService.description}</p>
                )}
                <p className="mt-2 text-xs text-slate-500">
                  Trajanje: <strong>{selectedService.duration_minutes} min</strong> • Cena:{' '}
                  <strong>{Number(selectedService.price).toLocaleString('sr-RS')} RSD</strong>
                </p>
              </div>
            )}

            <div>
              <span className="block text-sm font-medium text-slate-700">Slobodni termini</span>
              {!serviceId || !date ? (
                <p className="mt-2 text-xs text-slate-500">
                  Prvo izaberite uslugu i datum da biste videli slobodne termine.
                </p>
              ) : loadingSlots ? (
                <p className="mt-2 text-xs text-slate-500">Učitavanje slobodnih termina...</p>
              ) : slotsError ? (
                <p className="mt-2 text-xs text-amber-700">{slotsError}</p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {slots.map((slot) => {
                    const active = selectedSlot === slot
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-lg border px-3.5 py-1.5 text-sm font-medium transition ${
                          active
                            ? 'border-teal-700 bg-teal-700 text-white'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-teal-500 hover:bg-teal-50'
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
                label="Ime i prezime za kontakt"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
              <Input
                label="Telefon za kontakt"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="booking-notes" className="text-sm font-medium text-slate-700">
                Napomena (opciono)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                placeholder="Simptomi, prethodna dioptrija ili dodatna napomena..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
            </div>

            <Button type="submit" loading={submitting} disabled={!selectedSlot}>
              Potvrdi zakazivanje
            </Button>
          </form>
        </div>
      )}
    </div>
  )
}

export default Booking