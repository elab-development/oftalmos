import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Home() {
  const { isAuthenticated, roleName } = useAuth()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-8 md:p-12">
        <span className="inline-block rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
          Oftalmološka ordinacija i optika
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
          Jasnoća vida i stručna briga o vašim očima
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Specijalistički oftalmološki pregledi, savremena dijagnostika i pažljivo odabrani
          dioptrijski i sunčani okviri na jednom mestu.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {isAuthenticated && roleName === 'PATIENT' ? (
            <Link
              to="/zakazivanje"
              className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              Zakaži pregled
            </Link>
          ) : (
            <Link
              to="/registracija"
              className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
            >
              Kreiraj nalog i zakaži
            </Link>
          )}

          <Link
            to="/usluge"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Pogledaj usluge
          </Link>
          <Link
            to="/okviri"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Katalog okvira
          </Link>
        </div>
      </section>

      <section className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Specijalistički pregledi</h2>
          <p className="mt-2 text-sm text-slate-600">
            Kompletni pregledi oštrine vida, određivanje dioptrije i kontrole uz čuvanje
            elektronskih nalaza.
          </p>
          <Link
            to="/usluge"
            className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline"
          >
            Sve usluge →
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Katalog okvira</h2>
          <p className="mt-2 text-sm text-slate-600">
            Pregledajte okvire različitih brendova, materijala i stilova sa jasnim rasponom cena.
          </p>
          <Link
            to="/okviri"
            className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline"
          >
            Istraži okvire →
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Stručni tim lekara</h2>
          <p className="mt-2 text-sm text-slate-600">
            Upoznajte naše lekare specijaliste i izaberite termin koji vam najviše odgovara.
          </p>
          <Link
            to="/lekari"
            className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline"
          >
            Upoznaj lekare →
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home