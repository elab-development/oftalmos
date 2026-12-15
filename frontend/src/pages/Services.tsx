import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import type { Service } from '../types/models'

export function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/services')
      .then((res) => {
        const list: Service[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setServices(list.filter((item) => item.is_active !== false))
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati spisak oftalmoloških usluga.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-r from-teal-50 via-white to-cyan-50 p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Pregledi i dijagnostika
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Oftalmološke usluge</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Kompletni oftalmološki pregledi, merenje očnog pritiska, određivanje dioptrije i
          specijalistički pregledi uz jasno istaknuto trajanje i cenu.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje usluga...</p>}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && services.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
          Trenutno nema aktivnih usluga.
        </div>
      )}

      {!loading && !error && services.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <article
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                    {service.duration_minutes} min
                  </span>
                  <span className="text-base font-bold text-slate-900">
                    {Number(service.price).toLocaleString('sr-RS')} RSD
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900">{service.name}</h2>

                {service.description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                )}
              </div>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  to="/zakazivanje"
                  state={{ serviceId: service.id }}
                  className="inline-flex w-full items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
                >
                  Zakaži pregled
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}