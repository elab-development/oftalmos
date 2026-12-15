import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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
      const role = loggedUser.role?.name

      if (role === 'ADMIN') {
        navigate('/admin')
      } else if (role === 'EMPLOYEE') {
        navigate('/zaposleni/termini')
      } else {
        navigate('/zakazivanje')
      }
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { status?: number; data?: { message?: string } }
      }
      if (apiErr.response?.status === 401 || apiErr.response?.status === 422) {
        setError('E-mail adresa ili lozinka nisu ispravne.')
      } else {
        setError(apiErr.response?.data?.message || 'Došlo je do greške pri prijavi.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Prijava na nalog</h1>
        <p className="mt-1 text-sm text-slate-600">
          Prijavite se da biste zakazali pregled, pratili nalaze ili upravljali radom ordinacije.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            label="E-mail adresa"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="ime.prezime@primer.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Lozinka"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Unesite lozinku"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Button type="submit" loading={submitting} className="w-full">
            Prijavi se
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Nemate nalog?{' '}
          <Link to="/registracija" className="font-medium text-teal-700 hover:underline">
            Registrujte se
          </Link>
        </p>
      </div>
    </div>
  )
}