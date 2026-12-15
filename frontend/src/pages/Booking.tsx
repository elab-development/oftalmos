import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import type { Doctor, Service } from '../types/models'

export function Booking() {
  const navigate = useNavigate()

  const [services, setServices] = useState<Service[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [serviceId, setServiceId] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState<string[]>([])
  const [selectedSlot, setSelectedSlot] = useState('')
  const [notes, setNotes] = useState('')

  const [loadingInitial, setLoadingInitial] = useState(true)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [slotsError, setSlotsError] = useState('')

  useEffect(() => {
    setLoadingInitial(true)
    Promise.all([api.get('/services'), api.get('/doctors')])
      .then(([servicesRes, doctorsRes]) => {
        const servicesList: Service[] = Array.isArray(servicesRes.data)
          ? servicesRes.data
          : servicesRes.data.data ?? []
        const doctorsList: Doctor[] = Array.isArray(doctorsRes.data)
          ? doctorsRes.data
          : doctorsRes.data.data ?? []

        setServices(servicesList.filter((s) => s.is_active !== false))
        setDoctors(doctorsList.filter((d) => d.is_active !== false))
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati podatke za zakazivanje.')
      })
      .finally(() => {
        setLoadingInitial(false)
      })
  }, [])

  useEffect(() => {
    setSelectedSlot('')
    setSlots([])
    setSlotsError('')

    if (!doctorId || !serviceId || !date) {
      return
    }

    setLoadingSlots(true)
    api
      .get('/appointments/available-slots', {
        params: {
          doctor_id: Number(doctorId),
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
          setSlotsError('Nema slobodnih termina za izabrani dan i kombinaciju.')
        }
      })
      .catch(() => {
        setSlotsError('Nije moguće učitati slobodne termine.')
      })
      .finally(() => {
        setLoadingSlots(false)
      })
  }, [doctorId, serviceId, date])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!serviceId || !doctorId || !date || !selectedSlot) {
      setError('Izaberite uslugu, lekara, datum i slobodan termin.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/appointments', {
        service_id: Number(serviceId),
        doctor_id: Number(doctorId),
        appointment_date: date,
        appointment_time: selectedSlot,
        notes: notes.trim() || undefined,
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

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Zakazivanje pregleda</h1>
        <p className="mt-1 text-sm text-slate-600">
          Izaberite uslugu, lekara, datum i jedan od dostupnih termina.
        </p>
      </div>

      {loadingInitial ? (
        <p className="text-sm text-slate-500">Učitavanje podataka...</p>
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
                      {s.name} ({s.duration_minutes} min)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="booking-doctor" className="text-sm font-medium text-slate-700">
                  Lekar
                </label>
                <select
                  id="booking-doctor"
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
                >
                  <option value="">Izaberite lekara</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      Dr {d.first_name} {d.last_name}
                      {d.specialization ? ` — ${d.specialization}` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Input
              label="Datum pregleda"
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <div>
              <span className="block text-sm font-medium text-slate-700">Slobodni termini</span>
              {!doctorId || !serviceId || !date ? (
                <p className="mt-2 text-xs text-slate-500">
                  Prvo izaberite uslugu, lekara i datum da biste videli slobodne termine.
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

            <div className="flex flex-col gap-1">
              <label htmlFor="booking-notes" className="text-sm font-medium text-slate-700">
                Napomena (opciono)
              </label>
              <textarea
                id="booking-notes"
                rows={3}
                placeholder="Simptomi, prethodna dioptrija ili dodatna napomena za lekara..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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