import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment } from '../types/models'



export function MyAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [cancellingId, setCancellingId] = useState<number | null>(null)

  const loadMyAppointments = () => {
    setLoading(true)
    api
      .get('/my/appointments')
      .then((res) => {
        const list: Appointment[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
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
    loadMyAppointments()
  }, [])

  const handleCancel = async (id: number) => {
    setError('')
    setMessage('')
    setCancellingId(id)
    try {
      const res = await api.patch(`/appointments/${id}/cancel`)
      setMessage(res.data?.message || 'Pregled je otkazan.')
      loadMyAppointments()
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } }
      setError(apiErr.response?.data?.message || 'Otkazivanje termina nije uspelo.')
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-gradient-to-r from-teal-50 via-white to-cyan-50 p-6 shadow-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Karton pacijenta
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Moji termini</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pregled zakazanih pregleda i otkazivanje termina najkasnije 24 sata unapred.
          </p>
        </div>

        <Link
          to="/zakazivanje"
          className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
        >
          + Zakaži novi pregled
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
        <p className="text-sm text-slate-500">Učitavanje termina...</p>
      ) : appointments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-base font-medium text-slate-800">Još uvek nemate zakazanih termina.</p>
          <p className="mt-1 text-sm text-slate-500">
            Izaberite uslugu i slobodan termin u formi za zakazivanje.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((item) => {
            const canCancel = item.status === 'pending' || item.status === 'confirmed'
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold text-slate-900">
                      {item.service?.name || `Usluga #${item.service_id}`}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-sm text-slate-600">
                    Datum: <strong className="text-slate-800">{item.date}</strong> • Vreme:{' '}
                    <strong className="text-slate-800">{item.time}</strong>
                    {item.service?.price !== undefined && (
                      <>
                        {' '}
                        • Cena:{' '}
                        <strong className="text-slate-800">
                          {Number(item.service.price).toLocaleString('sr-RS')} RSD
                        </strong>
                      </>
                    )}
                  </p>
                  {item.note && <p className="text-xs text-slate-500">Napomena: {item.note}</p>}
                </div>

                {canCancel && (
                  <Button
                    type="button"
                    variant="danger"
                    loading={cancellingId === item.id}
                    onClick={() => handleCancel(item.id)}
                  >
                    Otkaži termin
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default MyAppointments