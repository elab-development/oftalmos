import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white text-sm text-slate-600">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:flex-row">
        <p>© {new Date().getFullYear()} Oftalmos — Oftalmološka ordinacija i optika</p>
        <div className="flex items-center gap-5 font-medium">
          <Link to="/" className="hover:text-teal-700">
            Početna
          </Link>
          <Link to="/usluge" className="hover:text-teal-700">
            Usluge
          </Link>
          <Link to="/okviri" className="hover:text-teal-700">
            Okviri
          </Link>
          <Link to="/zakazivanje" className="hover:text-teal-700">
            Zakazivanje
          </Link>
        </div>
      </div>
    </footer>
  )
}
