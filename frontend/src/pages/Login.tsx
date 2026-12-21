import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { usePageTitle } from '../usePageTitle'

export function Login() {
  usePageTitle('Prijava', 'Prijava na nalog ordinacije Oftalmos za zakazivanje pregleda.')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Unesite e-mail adresu i lozinku.')
      return
    }

    setSubmitting(true)
    try {
      const loggedUser = await login(email.trim(), password)
      const role = String(
        (loggedUser as { role?: { name?: string }; role_name?: string })?.role?.name ??
          (loggedUser as { role_name?: string })?.role_name ??
          ''
      ).toUpperCase()

      if (fromPath && fromPath !== '/prijava') {
        navigate(fromPath, { replace: true })
      } else if (role === 'ADMIN') {
        navigate('/admin', { replace: true })
      } else if (role === 'EMPLOYEE') {
        navigate('/zaposleni/termini', { replace: true })
      } else {
        navigate('/', { replace: true })
      }
    } catch {
      setError('E-mail adresa ili lozinka nisu ispravne.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-stone-50/70 py-14">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200/90 bg-white p-8 shadow-2xs">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
            Oftalmos nalog
          </span>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
            Prijava na portal
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Pristupite zakazivanju pregleda, svojim terminima i nalogu ordinacije.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="E-mail adresa"
              type="email"
              name="email"
              placeholder="ime.prezime@primer.rs"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              label="Lozinka"
              type="password"
              name="password"
              placeholder="Unesite lozinku"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" loading={submitting} className="w-full py-2.5">
              Prijavi se
            </Button>
          </form>

          <p className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-slate-600">
            Nemate nalog?{' '}
            <Link to="/registracija" className="font-semibold text-teal-900 hover:underline">
              Registrujte se
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login