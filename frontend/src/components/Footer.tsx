import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50 text-sm text-slate-600">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row">
        <p>© {new Date().getFullYear()} Oftalmos — Oftalmološka ordinacija i optika</p>
        <div className="flex items-center gap-4">
          <Link to="/usluge" className="hover:text-teal-700">
            Usluge
          </Link>
          <Link to="/okviri" className="hover:text-teal-700">
            Okviri
          </Link>
          <Link to="/lekari" className="hover:text-teal-700">
            Lekari
          </Link>
        </div>
      </div>
    </footer>
  )
}