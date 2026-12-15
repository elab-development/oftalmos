import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'

export function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setError('Popunite sva obavezna polja (ime, prezime, e-mail i lozinka).')
      return
    }

    if (password.length < 6) {
      setError('Lozinka mora imati najmanje 6 karaktera.')
      return
    }

    if (password !== passwordConfirmation) {
      setError('Lozinke se ne podudaraju.')
      return
    }

    if (!privacyAccepted) {
      setError('Morate prihvatiti politiku privatnosti da biste kreirali nalog.')
      return
    }

    setSubmitting(true)
    try {
      await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        privacy_accepted: privacyAccepted,
      })
      navigate('/zakazivanje')
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: {
            message?: string
            errors?: Record<string, string[]>
          }
        }
      }
      const firstValidationError = apiErr.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : null
      setError(
        firstValidationError ||
          apiErr.response?.data?.message ||
          'Registracija nije uspela. Proverite unete podatke.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-lg items-center px-4 py-10">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Registracija pacijenta</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kreirajte nalog radi lakšeg zakazivanja pregleda i uvida u svoje nalaze.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Ime"
              name="first_name"
              placeholder="npr. Ana"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              label="Prezime"
              name="last_name"
              placeholder="npr. Petrović"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>

          <Input
            label="E-mail adresa"
            type="email"
            name="email"
            placeholder="ana.petrovic@primer.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label="Broj telefona"
            type="tel"
            name="phone"
            placeholder="0641234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Lozinka"
              type="password"
              name="password"
              placeholder="Najmanje 6 karaktera"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Input
              label="Potvrda lozinke"
              type="password"
              name="password_confirmation"
              placeholder="Ponovite lozinku"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
          </div>

          <label className="flex items-start gap-2.5 pt-1 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={privacyAccepted}
              onChange={(e) => setPrivacyAccepted(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span>Saglasan sam sa obradom ličnih podataka u svrhu zakazivanja pregleda i vođenja medicinske evidencije.</span>
          </label>

          <Button type="submit" loading={submitting} className="w-full">
            Registruj se
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Već imate nalog?{' '}
          <Link to="/prijava" className="font-medium text-teal-700 hover:underline">
            Prijavite se
          </Link>
        </p>
      </div>
    </div>
  )
}
