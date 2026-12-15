import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import type { Brand, Frame, Service } from '../types/models'

const API_BASE = (api.defaults.baseURL || 'http://localhost:8000/api').replace(/\/api\/?$/, '')

function resolveFrameImage(frame: Frame): string | null {
  const raw = frame.image_url || frame.image_path
  if (!raw) return null
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/')) {
    return raw
  }
  return `${API_BASE}/storage/${raw.replace(/^storage\//, '')}`
}

export function Home() {
  const { isAuthenticated, roleName } = useAuth()

  const [services, setServices] = useState<Service[]>([])
  const [frames, setFrames] = useState<Frame[]>([])
  const [brands, setBrands] = useState<Brand[]>([])

  useEffect(() => {
    Promise.allSettled([
      api.get('/services'),
      api.get('/frames', { params: { sort: 'price_asc' } }),
      api.get('/brands'),
    ]).then(([srvRes, frmRes, brdRes]) => {
      if (srvRes.status === 'fulfilled') {
        const list: Service[] = Array.isArray(srvRes.value.data)
          ? srvRes.value.data
          : srvRes.value.data.data ?? []
        setServices(list.filter((item) => item.is_active !== false).slice(0, 3))
      }
      if (frmRes.status === 'fulfilled') {
        const list: Frame[] = Array.isArray(frmRes.value.data) ? frmRes.value.data : frmRes.value.data.data ?? []
        setFrames(list.filter((item) => item.is_available !== false).slice(0, 3))
      }
      if (brdRes.status === 'fulfilled') {
        const list: Brand[] = Array.isArray(brdRes.value.data) ? brdRes.value.data : brdRes.value.data.data ?? []
        setBrands(list)
      }
    })
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-teal-900 via-teal-800 to-cyan-900 p-8 text-white shadow-md md:p-12">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-teal-100">
            Oftalmološka ordinacija i optika Oftalmos
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Precizna oftalmološka dijagnostika i pažljivo birani okviri
          </h1>
          <p className="mt-4 text-base leading-relaxed text-teal-50/90">
            Zakažite kompletan oftalmološki pregled, merenje očnog pritiska ili određivanje
            dioptrije online i istražite naš katalog okvira različitih brendova i stilova.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            {isAuthenticated && roleName === 'PATIENT' ? (
              <Link
                to="/zakazivanje"
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-teal-900 shadow-sm transition hover:bg-teal-50"
              >
                Zakaži pregled
              </Link>
            ) : !isAuthenticated ? (
              <Link
                to="/registracija"
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-teal-900 shadow-sm transition hover:bg-teal-50"
              >
                Kreiraj nalog i zakaži
              </Link>
            ) : null}

            <Link
              to="/usluge"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Sve usluge
            </Link>
            <Link
              to="/okviri"
              className="rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Katalog okvira
            </Link>
          </div>
        </div>
      </section>

      {brands.length > 0 && (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Brendovi u ponudi
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {brands.map((brand) => (
              <span
                key={brand.id}
                className="rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-medium text-slate-700"
              >
                {brand.name}
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Ordinacija
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Izdvojene usluge</h2>
          </div>
          <Link to="/usluge" className="text-sm font-semibold text-teal-700 hover:underline">
            Pogledaj sve usluge →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                    {service.duration_minutes} min
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {Number(service.price).toLocaleString('sr-RS')} RSD
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{service.name}</h3>
                {service.description && (
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                    {service.description}
                  </p>
                )}
              </div>
              <div className="mt-5 border-t border-slate-100 pt-4">
                <Link
                  to="/zakazivanje"
                  state={{ serviceId: service.id }}
                  className="text-sm font-semibold text-teal-700 hover:underline"
                >
                  Zakaži ovaj pregled →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Optika
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Izdvojeni okviri</h2>
          </div>
          <Link to="/okviri" className="text-sm font-semibold text-teal-700 hover:underline">
            Ceo katalog okvira →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {frames.map((frame) => {
            const imgSrc = resolveFrameImage(frame)
            return (
              <div
                key={frame.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-48 items-center justify-center bg-slate-50 p-4">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={frame.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      {frame.brand?.name || 'Oftalmos'}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      {frame.brand?.name || 'Kolekcija'}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{frame.name}</h3>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-bold text-slate-900">
                      {Number(frame.price_from).toLocaleString('sr-RS')} –{' '}
                      {Number(frame.price_to).toLocaleString('sr-RS')} RSD
                    </span>
                    <Link
                      to="/okviri"
                      className="text-xs font-semibold text-teal-700 hover:underline"
                    >
                      Detalji →
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}