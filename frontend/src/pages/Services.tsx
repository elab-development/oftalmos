import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'
import type { Service } from '../types/models'
import { usePageTitle } from '../usePageTitle'

export function Services() {
  usePageTitle('Usluge i cene pregleda', 'Kompletan oftalmološki pregled, kontrola i određivanje dioptrije u Paraćinu. Cene i trajanje pregleda u ordinaciji Oftalmos.')
  const { isAuthenticated, roleName } = useAuth()
  const [services, setServices] = useState<Service[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/services')
      .then((res) => {
        const raw = res.data
        const list: Service[] = Array.isArray(raw) ? raw : raw.data ?? []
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

  const filteredServices = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (service) =>
        service.name.toLowerCase().includes(q) ||
        (service.description ?? '').toLowerCase().includes(q)
    )
  }, [services, search])

  const formatPrice = (price: string | number) => {
    const num = Number(price)
    if (Number.isNaN(num)) return String(price)
    return num.toLocaleString('sr-RS')
  }

  const bookingTarget = isAuthenticated && roleName === 'PATIENT' ? '/zakazivanje' : '/registracija'

  return (
    <div className="bg-stone-50/70 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-stone-200/80 pb-8 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
              Specijalistička ordinacija
            </span>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Usluge i pregledi
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Pregled dostupnih oftalmoloških pregleda i optometrijskih usluga, okvirnog trajanja i
              cena.
            </p>
          </div>

          <div className="w-full md:w-80">
            <Input
              label="Pretraga usluga"
              placeholder="Unesite naziv ili opis usluge..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-2xl border border-stone-200 bg-white p-6"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && filteredServices.length === 0 && (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-12 text-center">
            <p className="text-base font-medium text-slate-800">
              Nema aktivnih usluga koje odgovaraju pretrazi.
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Pokušajte sa drugim terminom ili obrišite polje pretrage.
            </p>
          </div>
        )}

        {!loading && !error && filteredServices.length > 0 && (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                      {service.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {service.duration_minutes} min
                    </span>
                  </div>

                  {service.description && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {service.description}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-4">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                      Cena pregleda
                    </span>
                    <span className="text-base font-semibold text-slate-900">
                      {formatPrice(service.price)} RSD
                    </span>
                  </div>

                  <Link
                    to={bookingTarget}
                    className="rounded-full bg-teal-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800"
                  >
                    Zakaži termin
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Services