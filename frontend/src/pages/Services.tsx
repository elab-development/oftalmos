import { useEffect, useState } from 'react'
import api from '../api/axios'
import { Input } from '../components/Input'
import type { Service } from '../types/models'

export function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [search, setSearch] = useState('')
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
        setError('Nije moguće učitati spisak usluga.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const filtered = services.filter((service) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      service.name.toLowerCase().includes(q) ||
      (service.description ?? '').toLowerCase().includes(q)
    )
  })

  const formatPrice = (price: string | number) => {
    const num = Number(price)
    if (Number.isNaN(num)) return String(price)
    return num.toLocaleString('sr-RS')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Usluge i pregledi</h1>
          <p className="mt-1 text-sm text-slate-600">
            Pregled dostupnih oftalmoloških usluga, trajanja i cena.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <Input
            label="Pretraga usluga"
            placeholder="Unesite naziv usluge..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje usluga...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Nema usluga koje odgovaraju pretrazi.
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-slate-900">{service.name}</h2>
                  <span className="shrink-0 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
                    {service.duration_minutes} min
                  </span>
                </div>

                {service.description && (
                  <p className="mt-2 text-sm text-slate-600">{service.description}</p>
                )}
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <span className="text-sm font-semibold text-slate-800">
                  Cena: {formatPrice(service.price)} RSD
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Services