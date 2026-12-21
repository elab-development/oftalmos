import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from './Button'

export function Navbar() {
  const { user, roleName, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/prijava')
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-teal-900 text-white shadow-xs'
        : 'text-slate-600 hover:bg-stone-100 hover:text-slate-900'
    }`

  return (
    <header className="top-0 z-30 md:sticky border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <img
  src="/oftalmos-logo.WEBP"
  alt="Oftalmos logo"
  className="h-10 w-auto shrink-0 rounded-lg object-contain transition-transform group-hover:scale-105"
/>
          <div className="leading-tight">
            <span className="block text-lg font-semibold tracking-tight text-slate-900">
              Oftalmos
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-stone-500">
              Optika &amp; Ordinacija
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/" end className={navLinkClass}>
            Početna
          </NavLink>
          <NavLink to="/usluge" className={navLinkClass}>
            Usluge
          </NavLink>
          <NavLink to="/okviri" className={navLinkClass}>
            Okviri
          </NavLink>
          <NavLink to="/kontakt" className={navLinkClass}>
            Kontakt
          </NavLink>

          {isAuthenticated && roleName === 'PATIENT' && (
            <>
              <NavLink to="/zakazivanje" className={navLinkClass}>
                Zakaži pregled
              </NavLink>
              <NavLink to="/moji-termini" className={navLinkClass}>
                Moji termini
              </NavLink>
            </>
          )}

          {isAuthenticated && roleName === 'EMPLOYEE' && (
            <NavLink to="/zaposleni/termini" className={navLinkClass}>
              Termini
            </NavLink>
          )}

          {isAuthenticated && roleName === 'ADMIN' && (
            <>
              <NavLink to="/zaposleni/termini" className={navLinkClass}>
                Termini
              </NavLink>
              <NavLink to="/admin" className={navLinkClass}>
                Admin panel
              </NavLink>
            </>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                to="/prijava"
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-stone-100 hover:text-slate-900"
              >
                Prijava
              </Link>
              <Link
                to="/registracija"
                className="rounded-full bg-teal-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-teal-800"
              >
                Registracija
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profil"
                className="rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:border-stone-300 hover:bg-stone-100"
              >
                {user?.first_name} {user?.last_name}
              </Link>
              <Button variant="outline" onClick={handleLogout}>
                Odjava
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}