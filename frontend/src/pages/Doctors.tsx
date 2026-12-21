import { Link } from 'react-router-dom'
import { usePageTitle } from '../usePageTitle'

export function Doctors() {
  usePageTitle('Lekari', 'Lekari ordinacije Oftalmos u Paraćinu.')
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Pregledi i zakazivanje</h1>
        <p className="mt-2 text-sm text-slate-600">
          Svi oftalmološki pregledi zakazuju se izborom usluge, datuma i slobodnog termina u
          ordinaciji.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/usluge"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Pregled usluga
          </Link>
          <Link
            to="/zakazivanje"
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Zakaži pregled
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Doctors