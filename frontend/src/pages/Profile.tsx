import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { useAuth } from '../context/AuthContext'

export function Profile() {
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (user) {
      setFirstName(user.first_name || '')
      setLastName(user.last_name || '')
      setPhone(user.phone || '')
    }
  }, [user])

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setProfileMessage('')
    setProfileError('')

    if (!firstName.trim() || !lastName.trim()) {
      setProfileError('Ime i prezime su obavezni.')
      return
    }

    setSavingProfile(true)
    try {
      const res = await api.put('/profile', {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
      })
      const updated = res.data?.user ?? res.data?.data ?? res.data
      if (updated && typeof updated === 'object') {
        updateUser({
          ...user,
          ...updated,
          first_name: updated.first_name ?? firstName.trim(),
          last_name: updated.last_name ?? lastName.trim(),
          phone: updated.phone ?? phone.trim(),
        })
      }
      setProfileMessage('Podaci profila su uspešno sačuvani.')
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } }
      setProfileError(apiErr.response?.data?.message || 'Nije moguće sačuvati promene profila.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setPasswordMessage('')
    setPasswordError('')

    if (!currentPassword || !password) {
      setPasswordError('Unesite trenutnu i novu lozinku.')
      return
    }

    if (password.length < 6) {
      setPasswordError('Nova lozinka mora imati najmanje 6 karaktera.')
      return
    }

    if (password !== passwordConfirmation) {
      setPasswordError('Nova lozinka i potvrda lozinke se ne podudaraju.')
      return
    }

    setSavingPassword(true)
    try {
      await api.put('/profile/password', {
        current_password: currentPassword,
        password,
        password_confirmation: passwordConfirmation,
      })
      setCurrentPassword('')
      setPassword('')
      setPasswordConfirmation('')
      setPasswordMessage('Lozinka je uspešno promenjena.')
    } catch (err: unknown) {
      const apiErr = err as { response?: { data?: { message?: string } } }
      setPasswordError(apiErr.response?.data?.message || 'Promena lozinke nije uspela.')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleting(true)
    try {
      await api.delete('/profile')
      await logout()
      navigate('/', { replace: true })
    } catch {
      setDeleting(false)
      setDeleteModalOpen(false)
      setProfileError('Nije moguće obrisati nalog.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Moj profil</h1>
        <p className="mt-1 text-sm text-slate-600">
          Upravljajte ličnim podacima, lozinkom i nalogom.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Osnovni podaci</h2>
          {user && (
            <div className="mt-2 space-y-1 text-xs text-slate-500">
              <p>E-mail: {user.email}</p>
              <p>Uloga: {user.role?.name || 'KORISNIK'}</p>
            </div>
          )}

          {profileMessage && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {profileMessage}
            </div>
          )}
          {profileError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="mt-4 space-y-4">
            <Input
              label="Ime"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              label="Prezime"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <Input
              label="Telefon"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Button type="submit" loading={savingProfile}>
              Sačuvaj promene
            </Button>
          </form>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Promena lozinke</h2>

          {passwordMessage && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {passwordMessage}
            </div>
          )}
          {passwordError && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
            <Input
              label="Trenutna lozinka"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              label="Nova lozinka"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Input
              label="Potvrda nove lozinke"
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
            <Button type="submit" loading={savingPassword}>
              Promeni lozinku
            </Button>
          </form>
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-red-200 bg-red-50/50 p-6">
        <h2 className="text-base font-semibold text-red-900">Brisanje naloga</h2>
        <p className="mt-1 text-sm text-red-700">
          Brisanjem naloga trajno gubite pristup korisničkom profilu i povezanim podacima.
        </p>
        <div className="mt-4">
          <Button variant="danger" onClick={() => setDeleteModalOpen(true)}>
            Obriši nalog
          </Button>
        </div>
      </section>

      <Modal
        isOpen={deleteModalOpen}
        title="Potvrda brisanja naloga"
        onClose={() => setDeleteModalOpen(false)}
      >
        <p className="text-sm text-slate-600">
          Da li ste sigurni da želite da trajno obrišete svoj nalog? Ova radnja se ne može opozvati.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
            Otkaži
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDeleteAccount}>
            Potvrdi brisanje
          </Button>
        </div>
      </Modal>
    </div>
  )
}

export default Profile