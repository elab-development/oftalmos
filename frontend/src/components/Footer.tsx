import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { AUDIENCES, getError } from '../utils'

function InstagramLogo() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3 w-3"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    </span>
  )
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [audience, setAudience] = useState('mladi')
  const [consent, setConsent] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault()
    setStatusMessage('')
    setErrorMessage('')

    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) {
      setErrorMessage('Unesite ispravnu e-mail adresu.')
      return
    }

    if (!consent) {
      setErrorMessage('Potvrdite saglasnost sa politikom privatnosti.')
      return
    }

    try {
      const res = await api.post('/newsletter', { email: trimmed, audience, privacy_accepted: consent })
      setStatusMessage(res.data.message)
      setEmail('')
      setConsent(false)
    } catch (err) {
      setErrorMessage(getError(err, 'Prijava na newsletter nije uspela.'))
    }
  }

  return (
    <footer
      style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
      className="mt-14 border-t border-stone-200"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-teal-900 text-xs font-semibold text-white">
                O
              </span>
              <span style={{ color: '#0f172a' }} className="text-base font-bold">
                Oftalmos
              </span>
            </div>
            <p style={{ color: '#334155' }} className="mt-3 text-sm leading-relaxed">
              Oftalmološka ordinacija i optika. Vojvode Bojovića 16, Paraćin (pon–pet, 08:00–13:00).
            </p>

            <p className="mt-2 text-sm">
              <a href="tel:+381646717092" style={{ color: '#334155' }} className="hover:underline">
                Telefon: 064 671 7092
              </a>
            </p>

            <a
              href="https://www.instagram.com/oftalmos_paracin/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#0f172a' }}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-medium transition hover:border-teal-800 hover:bg-stone-100"
            >
              <InstagramLogo />
              <span>@oftalmos_paracin</span>
            </a>
          </div>

          <div>
            <h2
              style={{ color: '#1e293b', opacity: 1 }}
              className="text-xs font-bold uppercase tracking-wider"
            >
              Navigacija
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/" style={{ color: '#334155' }} className="hover:text-teal-900 hover:underline">
                  Početna
                </Link>
              </li>
              <li>
                <Link to="/usluge" style={{ color: '#334155' }} className="hover:text-teal-900 hover:underline">
                  Usluge
                </Link>
              </li>
              <li>
                <Link to="/okviri" style={{ color: '#334155' }} className="hover:text-teal-900 hover:underline">
                  Okviri
                </Link>
              </li>
              <li>
                <Link to="/zakazivanje" style={{ color: '#334155' }} className="hover:text-teal-900 hover:underline">
                  Zakazivanje
                </Link>
              </li>
              <li>
                <Link to="/kontakt" style={{ color: '#334155' }} className="hover:text-teal-900 hover:underline">
                  Kontakt
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2
              style={{ color: '#1e293b', opacity: 1 }}
              className="text-xs font-bold uppercase tracking-wider"
            >
              Newsletter
            </h2>

            {statusMessage && (
              <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                {statusMessage}
              </p>
            )}
            {errorMessage && (
              <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {errorMessage}
              </p>
            )}

            <form onSubmit={handleSubscribe} className="mt-3 space-y-2.5">
              <input
                type="email"
                aria-label="E-mail adresa za newsletter"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="vas.email@primer.com"
                style={{ color: '#0f172a', backgroundColor: '#ffffff' }}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />

              <select
                aria-label="Ciljna grupa"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                style={{ color: '#0f172a', backgroundColor: '#ffffff' }}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              >
                {Object.entries(AUDIENCES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>

              <label style={{ color: '#334155' }} className="flex items-start gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 rounded border-stone-300"
                />
                <span>Saglasan/a sam sa politikom privatnosti.</span>
              </label>

              <button
                type="submit"
                className="rounded-lg bg-teal-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
              >
                Prijavi se
              </button>
            </form>
          </div>
        </div>

        <div
          style={{ color: '#475569' }}
          className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-stone-200 pt-5 text-xs sm:flex-row"
        >
          <span>© {new Date().getFullYear()} Oftalmos</span>
          <span>Vojvode Bojovića 16, Paraćin</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer