import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import type { AuditLog, Doctor, Frame, Service } from '../types/models'

type AdminTab = 'services' | 'frames' | 'doctors' | 'audit'

interface ServiceFormState {
  id?: number
  name: string
  description: string
  price: string
  duration_minutes: string
  is_active: boolean
}

interface FrameFormState {
  id?: number
  brand: string
  model: string
  material: string
  frame_type: string
  gender: string
  price_from: string
  price_to: string
  description: string
  image_url: string
  is_active: boolean
}

interface DoctorFormState {
  id?: number
  first_name: string
  last_name: string
  specialization: string
  bio: string
  image_url: string
  is_active: boolean
}

const emptyServiceForm: ServiceFormState = {
  name: '',
  description: '',
  price: '',
  duration_minutes: '30',
  is_active: true,
}

const emptyFrameForm: FrameFormState = {
  brand: '',
  model: '',
  material: '',
  frame_type: '',
  gender: 'unisex',
  price_from: '',
  price_to: '',
  description: '',
  image_url: '',
  is_active: true,
}

const emptyDoctorForm: DoctorFormState = {
  first_name: '',
  last_name: '',
  specialization: '',
  bio: '',
  image_url: '',
  is_active: true,
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('services')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [services, setServices] = useState<Service[]>([])
  const [frames, setFrames] = useState<Frame[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])

  const [serviceModalOpen, setServiceModalOpen] = useState(false)
  const [serviceForm, setServiceForm] = useState<ServiceFormState>(emptyServiceForm)
  const [savingService, setSavingService] = useState(false)

  const [frameModalOpen, setFrameModalOpen] = useState(false)
  const [frameForm, setFrameForm] = useState<FrameFormState>(emptyFrameForm)
  const [savingFrame, setSavingFrame] = useState(false)

  const [doctorModalOpen, setDoctorModalOpen] = useState(false)
  const [doctorForm, setDoctorForm] = useState<DoctorFormState>(emptyDoctorForm)
  const [savingDoctor, setSavingDoctor] = useState(false)

  const loadAllData = async () => {
    setLoading(true)
    setError('')
    try {
      const [srvRes, frmRes, docRes, audRes] = await Promise.allSettled([
        api.get('/services'),
        api.get('/frames'),
        api.get('/doctors'),
        api.get('/audit-logs'),
      ])

      if (srvRes.status === 'fulfilled') {
        const d = srvRes.value.data
        setServices(Array.isArray(d) ? d : d.data ?? [])
      }
      if (frmRes.status === 'fulfilled') {
        const d = frmRes.value.data
        setFrames(Array.isArray(d) ? d : d.data ?? [])
      }
      if (docRes.status === 'fulfilled') {
        const d = docRes.value.data
        setDoctors(Array.isArray(d) ? d : d.data ?? [])
      }
      if (audRes.status === 'fulfilled') {
        const d = audRes.value.data
        setAuditLogs(Array.isArray(d) ? d : d.data ?? [])
      }
    } catch {
      setError('Nije moguće učitati podatke za administraciju.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  const openCreateService = () => {
    setServiceForm(emptyServiceForm)
    setServiceModalOpen(true)
  }

  const openEditService = (srv: Service) => {
    setServiceForm({
      id: srv.id,
      name: srv.name,
      description: srv.description ?? '',
      price: String(srv.price),
      duration_minutes: String(srv.duration_minutes),
      is_active: Boolean(srv.is_active),
    })
    setServiceModalOpen(true)
  }

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!serviceForm.name.trim() || !serviceForm.price) {
      setError('Naziv i cena usluge su obavezni.')
      return
    }
    setSavingService(true)
    try {
      const payload = {
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim() || null,
        price: Number(serviceForm.price),
        duration_minutes: Number(serviceForm.duration_minutes) || 30,
        is_active: serviceForm.is_active,
      }
      if (serviceForm.id) {
        await api.put(`/services/${serviceForm.id}`, payload)
        setMessage('Usluga je ažurirana.')
      } else {
        await api.post('/services', payload)
        setMessage('Nova usluga je dodata.')
      }
      setServiceModalOpen(false)
      await loadAllData()
    } catch {
      setError('Čuvanje usluge nije uspelo.')
    } finally {
      setSavingService(false)
    }
  }

  const handleDeleteService = async (id: number) => {
    setError('')
    setMessage('')
    try {
      await api.delete(`/services/${id}`)
      setMessage('Usluga je obrisana.')
      await loadAllData()
    } catch {
      setError('Brisanje usluge nije uspelo.')
    }
  }

  const openCreateFrame = () => {
    setFrameForm(emptyFrameForm)
    setFrameModalOpen(true)
  }

  const openEditFrame = (frm: Frame) => {
    setFrameForm({
      id: frm.id,
      brand: frm.brand,
      model: frm.model,
      material: frm.material,
      frame_type: frm.frame_type,
      gender: frm.gender || 'unisex',
      price_from: String(frm.price_from),
      price_to: String(frm.price_to),
      description: frm.description ?? '',
      image_url: frm.image_url ?? '',
      is_active: Boolean(frm.is_active),
    })
    setFrameModalOpen(true)
  }

  const handleSaveFrame = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!frameForm.brand.trim() || !frameForm.model.trim()) {
      setError('Brend i model okvira su obavezni.')
      return
    }
    setSavingFrame(true)
    try {
      const payload = {
        brand: frameForm.brand.trim(),
        model: frameForm.model.trim(),
        material: frameForm.material.trim(),
        frame_type: frameForm.frame_type.trim(),
        gender: frameForm.gender,
        price_from: Number(frameForm.price_from) || 0,
        price_to: Number(frameForm.price_to) || 0,
        description: frameForm.description.trim() || null,
        image_url: frameForm.image_url.trim() || null,
        is_active: frameForm.is_active,
      }
      if (frameForm.id) {
        await api.put(`/frames/${frameForm.id}`, payload)
        setMessage('Okvir je ažuriran.')
      } else {
        await api.post('/frames', payload)
        setMessage('Novi okvir je dodat.')
      }
      setFrameModalOpen(false)
      await loadAllData()
    } catch {
      setError('Čuvanje okvira nije uspelo.')
    } finally {
      setSavingFrame(false)
    }
  }

  const handleDeleteFrame = async (id: number) => {
    setError('')
    setMessage('')
    try {
      await api.delete(`/frames/${id}`)
      setMessage('Okvir je obrisan.')
      await loadAllData()
    } catch {
      setError('Brisanje okvira nije uspelo.')
    }
  }

  const openCreateDoctor = () => {
    setDoctorForm(emptyDoctorForm)
    setDoctorModalOpen(true)
  }

  const openEditDoctor = (doc: Doctor) => {
    setDoctorForm({
      id: doc.id,
      first_name: doc.first_name,
      last_name: doc.last_name,
      specialization: doc.specialization ?? '',
      bio: doc.bio ?? '',
      image_url: doc.image_url ?? '',
      is_active: Boolean(doc.is_active),
    })
    setDoctorModalOpen(true)
  }

  const handleSaveDoctor = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    if (!doctorForm.first_name.trim() || !doctorForm.last_name.trim()) {
      setError('Ime i prezime lekara su obavezni.')
      return
    }
    setSavingDoctor(true)
    try {
      const payload = {
        first_name: doctorForm.first_name.trim(),
        last_name: doctorForm.last_name.trim(),
        specialization: doctorForm.specialization.trim() || null,
        bio: doctorForm.bio.trim() || null,
        image_url: doctorForm.image_url.trim() || null,
        is_active: doctorForm.is_active,
      }
      if (doctorForm.id) {
        await api.put(`/doctors/${doctorForm.id}`, payload)
        setMessage('Podaci o lekaru su ažurirani.')
      } else {
        await api.post('/doctors', payload)
        setMessage('Novi lekar je dodat.')
      }
      setDoctorModalOpen(false)
      await loadAllData()
    } catch {
      setError('Čuvanje lekara nije uspelo.')
    } finally {
      setSavingDoctor(false)
    }
  }

  const handleDeleteDoctor = async (id: number) => {
    setError('')
    setMessage('')
    try {
      await api.delete(`/doctors/${id}`)
      setMessage('Lekar je obrisan.')
      await loadAllData()
    } catch {
      setError('Brisanje lekara nije uspelo.')
    }
  }

  const serviceColumns: Column<Service>[] = [
    {
      header: 'Naziv',
      render: (item) => <span className="font-medium text-slate-900">{item.name}</span>,
    },
    {
      header: 'Trajanje',
      render: (item) => `${item.duration_minutes} min`,
    },
    {
      header: 'Cena',
      render: (item) => `${Number(item.price).toLocaleString('sr-RS')} RSD`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={Boolean(item.is_active)} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openEditService(item)}>
            Izmeni
          </Button>
          <Button variant="danger" onClick={() => handleDeleteService(item.id)}>
            Obriši
          </Button>
        </div>
      ),
    },
  ]

  const frameColumns: Column<Frame>[] = [
    {
      header: 'Brend i model',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.brand} — {item.model}
        </span>
      ),
    },
    {
      header: 'Tip i materijal',
      render: (item) => `${item.frame_type} • ${item.material}`,
    },
    {
      header: 'Cena',
      render: (item) =>
        `${Number(item.price_from).toLocaleString('sr-RS')} – ${Number(item.price_to).toLocaleString('sr-RS')} RSD`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={Boolean(item.is_active)} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openEditFrame(item)}>
            Izmeni
          </Button>
          <Button variant="danger" onClick={() => handleDeleteFrame(item.id)}>
            Obriši
          </Button>
        </div>
      ),
    },
  ]

  const doctorColumns: Column<Doctor>[] = [
    {
      header: 'Lekar',
      render: (item) => (
        <span className="font-medium text-slate-900">
          Dr {item.first_name} {item.last_name}
        </span>
      ),
    },
    {
      header: 'Specijalizacija',
      render: (item) => item.specialization || '—',
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={Boolean(item.is_active)} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openEditDoctor(item)}>
            Izmeni
          </Button>
          <Button variant="danger" onClick={() => handleDeleteDoctor(item.id)}>
            Obriši
          </Button>
        </div>
      ),
    },
  ]

  const auditColumns: Column<AuditLog>[] = [
    {
      header: 'Vreme',
      render: (item) => item.created_at?.replace('T', ' ').slice(0, 19) || '—',
    },
    {
      header: 'Korisnik',
      render: (item) =>
        item.user
          ? `${item.user.first_name} ${item.user.last_name} (${item.user.email})`
          : item.user_id
            ? `Korisnik #${item.user_id}`
            : 'Sistem',
    },
    {
      header: 'Akcija',
      render: (item) => <span className="font-medium text-slate-900">{item.action}</span>,
    },
    {
      header: 'Entitet',
      render: (item) =>
        item.entity_id ? `${item.entity_type} #${item.entity_id}` : item.entity_type,
    },
    {
      header: 'Opis',
      render: (item) => item.description || '—',
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Administratorski panel</h1>
        <p className="mt-1 text-sm text-slate-600">
          Upravljanje uslugama, katalogom okvira, lekarima i evidencijom aktivnosti.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Usluge</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{services.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Okviri</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{frames.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Lekari</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{doctors.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Dnevnik aktivnosti</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{auditLogs.length}</p>
        </div>
      </div>

      {message && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('services')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'services'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Usluge
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('frames')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'frames'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Okviri
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('doctors')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'doctors'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Lekari
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'audit'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Dnevnik aktivnosti
          </button>
        </div>

        {activeTab === 'services' && (
          <Button onClick={openCreateService}>+ Dodaj uslugu</Button>
        )}
        {activeTab === 'frames' && (
          <Button onClick={openCreateFrame}>+ Dodaj okvir</Button>
        )}
        {activeTab === 'doctors' && (
          <Button onClick={openCreateDoctor}>+ Dodaj lekara</Button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Učitavanje podataka...</p>
      ) : (
        <>
          {activeTab === 'services' && (
            <DataTable
              columns={serviceColumns}
              data={services}
              keyExtractor={(item) => item.id}
              emptyMessage="Nema unetih usluga."
            />
          )}

          {activeTab === 'frames' && (
            <DataTable
              columns={frameColumns}
              data={frames}
              keyExtractor={(item) => item.id}
              emptyMessage="Nema unetih okvira."
            />
          )}

          {activeTab === 'doctors' && (
            <DataTable
              columns={doctorColumns}
              data={doctors}
              keyExtractor={(item) => item.id}
              emptyMessage="Nema unetih lekara."
            />
          )}

          {activeTab === 'audit' && (
            <DataTable
              columns={auditColumns}
              data={auditLogs}
              keyExtractor={(item) => item.id}
              emptyMessage="Nema zapisa u dnevniku aktivnosti."
            />
          )}
        </>
      )}

      <Modal
        isOpen={serviceModalOpen}
        title={serviceForm.id ? 'Izmena usluge' : 'Nova usluga'}
        onClose={() => setServiceModalOpen(false)}
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <Input
            label="Naziv usluge *"
            value={serviceForm.name}
            onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
          />
          <Input
            label="Opis"
            value={serviceForm.description}
            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Cena (RSD) *"
              type="number"
              value={serviceForm.price}
              onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
            />
            <Input
              label="Trajanje (min) *"
              type="number"
              value={serviceForm.duration_minutes}
              onChange={(e) =>
                setServiceForm({ ...serviceForm, duration_minutes: e.target.value })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={serviceForm.is_active}
              onChange={(e) => setServiceForm({ ...serviceForm, is_active: e.target.checked })}
            />
            Aktivna usluga
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setServiceModalOpen(false)}>
              Otkaži
            </Button>
            <Button type="submit" loading={savingService}>
              Sačuvaj
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={frameModalOpen}
        title={frameForm.id ? 'Izmena okvira' : 'Novi okvir'}
        onClose={() => setFrameModalOpen(false)}
      >
        <form onSubmit={handleSaveFrame} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Brend *"
              value={frameForm.brand}
              onChange={(e) => setFrameForm({ ...frameForm, brand: e.target.value })}
            />
            <Input
              label="Model *"
              value={frameForm.model}
              onChange={(e) => setFrameForm({ ...frameForm, model: e.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Materijal"
              value={frameForm.material}
              onChange={(e) => setFrameForm({ ...frameForm, material: e.target.value })}
            />
            <Input
              label="Tip okvira"
              value={frameForm.frame_type}
              onChange={(e) => setFrameForm({ ...frameForm, frame_type: e.target.value })}
            />
            <div className="flex flex-col gap-1">
              <label htmlFor="admin-frame-gender" className="text-sm font-medium text-slate-700">
                Pol
              </label>
              <select
                id="admin-frame-gender"
                value={frameForm.gender}
                onChange={(e) => setFrameForm({ ...frameForm, gender: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="unisex">Uniseks</option>
                <option value="male">Muški</option>
                <option value="female">Ženski</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Cena od (RSD)"
              type="number"
              value={frameForm.price_from}
              onChange={(e) => setFrameForm({ ...frameForm, price_from: e.target.value })}
            />
            <Input
              label="Cena do (RSD)"
              type="number"
              value={frameForm.price_to}
              onChange={(e) => setFrameForm({ ...frameForm, price_to: e.target.value })}
            />
          </div>
          <Input
            label="URL fotografije"
            value={frameForm.image_url}
            onChange={(e) => setFrameForm({ ...frameForm, image_url: e.target.value })}
          />
          <Input
            label="Opis"
            value={frameForm.description}
            onChange={(e) => setFrameForm({ ...frameForm, description: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={frameForm.is_active}
              onChange={(e) => setFrameForm({ ...frameForm, is_active: e.target.checked })}
            />
            Aktivan okvir
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setFrameModalOpen(false)}>
              Otkaži
            </Button>
            <Button type="submit" loading={savingFrame}>
              Sačuvaj
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={doctorModalOpen}
        title={doctorForm.id ? 'Izmena podataka lekara' : 'Novi lekar'}
        onClose={() => setDoctorModalOpen(false)}
      >
        <form onSubmit={handleSaveDoctor} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Ime *"
              value={doctorForm.first_name}
              onChange={(e) => setDoctorForm({ ...doctorForm, first_name: e.target.value })}
            />
            <Input
              label="Prezime *"
              value={doctorForm.last_name}
              onChange={(e) => setDoctorForm({ ...doctorForm, last_name: e.target.value })}
            />
          </div>
          <Input
            label="Specijalizacija"
            value={doctorForm.specialization}
            onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })}
          />
          <Input
            label="URL fotografije"
            value={doctorForm.image_url}
            onChange={(e) => setDoctorForm({ ...doctorForm, image_url: e.target.value })}
          />
          <Input
            label="Biografija"
            value={doctorForm.bio}
            onChange={(e) => setDoctorForm({ ...doctorForm, bio: e.target.value })}
          />
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={doctorForm.is_active}
              onChange={(e) => setDoctorForm({ ...doctorForm, is_active: e.target.checked })}
            />
            Aktivan lekar
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setDoctorModalOpen(false)}>
              Otkaži
            </Button>
            <Button type="submit" loading={savingDoctor}>
              Sačuvaj
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default AdminDashboard