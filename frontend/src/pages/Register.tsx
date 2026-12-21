import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { getError } from '../utils'
import { usePageTitle } from '../usePageTitle'

export function Register() {
  usePageTitle('Registracija', 'Otvorite nalog i zakažite pregled u ordinaciji Oftalmos u Paraćinu preko interneta.')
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

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !password) {
      setError('Popunite sva obavezna polja.')
      return
    }

    if (password !== passwordConfirmation) {
      setError('Lozinke se ne podudaraju.')
      return
    }

    if (!privacyAccepted) {
      setError('Potrebno je prihvatiti politiku privatnosti.')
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
      navigate('/', { replace: true })
    } catch (err) {
      setError(getError(err, 'Registracija nije uspela. Proverite unete podatke.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-stone-50/70 py-14">
      <div className="mx-auto max-w-lg px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200/90 bg-white p-8 shadow-2xs">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
            Novi pacijent
          </span>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
            Kreiranje naloga
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Registrujte se da biste zakazali oftalmološki pregled i pratili svoje termine.
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Ime *"
                name="first_name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <Input
                label="Prezime *"
                name="last_name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <Input
              label="E-mail adresa *"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Telefon *"
              name="phone"
              placeholder="+381 60 000 0000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Lozinka *"
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Input
                label="Potvrda lozinke *"
                type="password"
                name="password_confirmation"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
              />
            </div>

            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                name="privacy_accepted"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-1"
              />
              <span>
                Saglasan/na sam sa politikom privatnosti: ime, telefon i e-mail čuvaju se samo radi
                zakazivanja pregleda. *
              </span>
            </label>

            <Button type="submit" loading={submitting} className="w-full py-2.5">
              Registruj se
            </Button>
          </form>

          <p className="mt-6 border-t border-stone-100 pt-5 text-center text-sm text-slate-600">
            Već imate nalog?{' '}
            <Link to="/prijava" className="font-semibold text-teal-900 hover:underline">
              Prijavite se
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register