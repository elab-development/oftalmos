import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-stone-200/80 bg-white text-sm text-slate-600">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-7 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold tracking-tight text-slate-900">Oftalmos</span>
          <span className="text-stone-300">•</span>
          <span className="text-xs text-stone-500">
            © {new Date().getFullYear()} Oftalmološka ordinacija i optika
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium uppercase tracking-wider text-slate-600">
          <Link to="/" className="transition-colors hover:text-teal-900">
            Početna
          </Link>
          <Link to="/usluge" className="transition-colors hover:text-teal-900">
            Usluge
          </Link>
          <Link to="/okviri" className="transition-colors hover:text-teal-900">
            Okviri
          </Link>
          <Link to="/zakazivanje" className="transition-colors hover:text-teal-900">
            Zakazivanje
          </Link>
        </div>
      </div>
    </footer>
  )
}