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
    `text-sm font-medium transition-colors ${
      isActive ? 'text-teal-700' : 'text-slate-600 hover:text-teal-700'
    }`

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight text-teal-800">
          Oftalmos
        </Link>

        <nav className="flex flex-wrap items-center gap-5">
          <NavLink to="/" className={navLinkClass}>
            Početna
          </NavLink>
          <NavLink to="/usluge" className={navLinkClass}>
            Usluge
          </NavLink>
          <NavLink to="/okviri" className={navLinkClass}>
            Okviri
          </NavLink>
          <NavLink to="/lekari" className={navLinkClass}>
            Lekari
          </NavLink>

          {isAuthenticated && roleName === 'PATIENT' && (
            <>
              <NavLink to="/zakazivanje" className={navLinkClass}>
                Zakaži pregled
              </NavLink>
              <NavLink to="/moji-termini" className={navLinkClass}>
                Moji termini
              </NavLink>
              <NavLink to="/moji-nalazi" className={navLinkClass}>
                Moji nalazi
              </NavLink>
            </>
          )}

          {isAuthenticated && roleName === 'EMPLOYEE' && (
            <NavLink to="/zaposleni/termini" className={navLinkClass}>
              Termini
            </NavLink>
          )}

          {isAuthenticated && roleName === 'ADMIN' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin panel
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {!isAuthenticated ? (
            <>
              <Link
                to="/prijava"
                className="text-sm font-medium text-slate-700 hover:text-teal-700"
              >
                Prijava
              </Link>
              <Link
                to="/registracija"
                className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-800"
              >
                Registracija
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/profil"
                className="text-sm font-medium text-slate-700 hover:text-teal-700"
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