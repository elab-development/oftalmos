import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { FrameCard } from '../components/FrameCard'
import { useAuth } from '../context/AuthContext'
import type { Frame, Service } from '../types/models'
import { usePageTitle } from '../usePageTitle'

export function Home() {
  usePageTitle('Oftalmolog i optika', 'Oftalmološki pregledi, određivanje dioptrije, online zakazivanje termina i okviri za naočare u ordinaciji Oftalmos u Paraćinu.')
  const { isAuthenticated, roleName } = useAuth()
  const [services, setServices] = useState<Service[]>([])
  const [frames, setFrames] = useState<Frame[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([api.get('/services'), api.get('/frames')])
      .then(([servicesRes, framesRes]) => {
        if (servicesRes.status === 'fulfilled') {
          const rawServices = servicesRes.value.data
          const list: Service[] = Array.isArray(rawServices)
            ? rawServices
            : rawServices.data ?? []
          setServices(list.filter((item) => item.is_active !== false).slice(0, 3))
        }

        if (framesRes.status === 'fulfilled') {
          const rawFrames = framesRes.value.data
          const list: Frame[] = Array.isArray(rawFrames) ? rawFrames : rawFrames.data ?? []
          setFrames(list.filter((item) => item.is_available).slice(0, 3))
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const formatPrice = (price: string | number) => {
    const num = Number(price)
    if (Number.isNaN(num)) return String(price)
    return num.toLocaleString('sr-RS')
  }

  return (
    <div className="bg-stone-50/70">
      <section className="border-b border-stone-200/80 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center rounded-full border border-teal-900/15 bg-teal-900/5 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-teal-900">
              Oftalmos • Ordinacija i optika
            </span>

            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
              Jasnoća vida i bezvremenski dizajn okvira.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Precizni specijalistički pregledi, savremena optometrija i pažljivo birani
              dioptrijski i sunčani okviri izrađeni za svakodnevnu udobnost.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {isAuthenticated && roleName === 'PATIENT' ? (
                <Link
                  to="/zakazivanje"
                  className="rounded-full bg-teal-900 px-6 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-800"
                >
                  Zakaži pregled
                </Link>
              ) : (
                <Link
                  to="/registracija"
                  className="rounded-full bg-teal-900 px-6 py-3 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-800"
                >
                  Zakaži svoj termin
                </Link>
              )}

              <Link
                to="/okviri"
                className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-stone-400 hover:bg-stone-50"
              >
                Kolekcija okvira
              </Link>

              <Link
                to="/usluge"
                className="rounded-full px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:text-teal-900"
              >
                Pregled usluga →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-stone-200/90 bg-gradient-to-br from-stone-100 via-amber-50/40 to-teal-900/10 p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
                  Studio &amp; Optika
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-teal-900 shadow-2xs">
                  Pon–pet 08–13h
                </span>
              </div>

              <div className="my-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white/80 px-6 py-12 text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-900">
                  Kolekcija okvira
                </span>
                <p className="mt-2 text-lg font-medium text-slate-900">
                  Ručno birani acetat, titan i kombinovani modeli
                </p>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-500">
                  Okviri za odrasle i decu, koje možete probati i kupiti u našoj radnji.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-stone-200/80 pt-5 text-center">
                <div>
                  <p className="text-base font-semibold text-slate-900">100%</p>
                  <p className="text-[11px] text-stone-500">Preciznost</p>
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-900">08–13h</p>
                  <p className="text-[11px] text-stone-500">Radnim danima</p>
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-900">Od–Do</p>
                  <p className="text-[11px] text-stone-500">Jasne cene</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-900">
              Specijalistička nega
            </span>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Istaknute usluge
            </h2>
          </div>
          <Link to="/usluge" className="text-sm font-medium text-teal-900 hover:underline">
            Sve usluge →
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {['a', 'b', 'c'].map((item) => (
              <div
                key={item}
                className="h-60 animate-pulse rounded-2xl border border-stone-200 bg-white p-6"
              />
            ))}
          </div>
        ) : services.length > 0 ? (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex min-h-60 flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-slate-900">{service.name}</h3>
                    <span className="shrink-0 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {service.duration_minutes} min
                    </span>
                  </div>
                  {service.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {service.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                  <span className="text-sm font-semibold text-slate-900">
                    {formatPrice(service.price)} RSD
                  </span>
                  <Link
                    to={isAuthenticated && roleName === 'PATIENT' ? '/zakazivanje' : '/registracija'}
                    className="text-xs font-semibold uppercase tracking-wider text-teal-900 hover:underline"
                  >
                    Zakaži →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-slate-500">
            Usluge se uskoro učitavaju iz kataloga.
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-900">
              Izbor iz optike
            </span>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Aktuelni okviri
            </h2>
          </div>
          <Link to="/okviri" className="text-sm font-medium text-teal-900 hover:underline">
            Ceo katalog →
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {['a', 'b', 'c'].map((item) => (
              <div
                key={item}
                className="h-[28rem] animate-pulse rounded-2xl border border-stone-200 bg-white p-5"
              />
            ))}
          </div>
        ) : frames.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {frames.map((frame) => (
              <FrameCard key={frame.id} frame={frame} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-slate-500">
            Okviri će biti prikazani čim budu dostupni u katalogu.
          </div>
        )}
      </section>
    </div>
  )
}

export default Home