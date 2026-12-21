import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useAuth } from '../context/AuthContext'
import { getError } from '../utils'
import { usePageTitle } from '../usePageTitle'

export function Profile() {
  usePageTitle('Moj profil', 'Podaci o nalogu.')
  const { user, roleName, updateUser } = useAuth()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name ?? '')
      setLastName(user.last_name ?? '')
      setPhone(user.phone ?? '')
    }
  }, [user])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      setError('Ime, prezime i telefon su obavezni.')
      return
    }

    setSaving(true)
    try {
      const res = await api.put('/profile', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
      })
      const updated = res.data?.user ?? res.data?.data ?? res.data
      if (updated && typeof updated === 'object') {
        updateUser(updated)
      }
      setMessage('Profil je uspešno ažuriran.')
    } catch (err) {
      setError(getError(err, 'Nije moguće sačuvati izmene profila.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-stone-50/70 py-12">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="rounded-3xl border border-stone-200/90 bg-white p-8 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
                Korisnički profil
              </span>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                {user?.first_name} {user?.last_name}
              </h1>
              <p className="text-sm text-stone-500">{user?.email}</p>
            </div>
            {roleName && (
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
                {roleName}
              </span>
            )}
          </div>

          {message && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {message}
            </div>
          )}
          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Ime *"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
              <Input
                label="Prezime *"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
            <Input
              label="Broj telefona *"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className="flex justify-end pt-2">
              <Button type="submit" loading={saving}>
                Sačuvaj promene
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Profile