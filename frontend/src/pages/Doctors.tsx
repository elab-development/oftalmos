import { useEffect, useState } from 'react'
import api from '../api/axios'
import type { Doctor } from '../types/models'

export function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/doctors')
      .then((res) => {
        const list: Doctor[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setDoctors(list.filter((item) => item.is_active !== false))
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati spisak lekara.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Naši lekari</h1>
        <p className="mt-1 text-sm text-slate-600">
          Specijalisti oftalmologije posvećeni preciznoj dijagnostici i brizi o pacijentima.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje lekara...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && doctors.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Trenutno nema prikazanih lekara.
        </div>
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex h-52 w-full items-center justify-center bg-slate-100">
                {doctor.image_url ? (
                  <img
                    src={doctor.image_url}
                    alt={`${doctor.first_name} ${doctor.last_name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm text-slate-400">Nema fotografije</span>
                )}
              </div>
              <div className="p-5">
                <h2 className="text-lg font-semibold text-slate-900">
                  Dr {doctor.first_name} {doctor.last_name}
                </h2>
                {doctor.specialization && (
                  <p className="mt-1 text-sm font-medium text-teal-700">{doctor.specialization}</p>
                )}
                {doctor.bio && <p className="mt-2 text-sm text-slate-600">{doctor.bio}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Doctors