import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { ConfirmModal } from '../components/ConfirmModal'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { NameTable } from '../components/NameTable'
import { StatsCards } from '../components/StatsCards'
import { StatusBadge } from '../components/StatusBadge'
import type { AdminStats, Brand, Category, Frame, Service, User } from '../types/models'
import { NewsletterPanel } from '../components/NewsletterPanel'
import { OrdersPanel } from '../components/OrdersPanel'
import { GENDERS, getError, PRICE_RANGES } from '../utils'
import { usePageTitle } from '../usePageTitle'

type AdminTab = 'services' | 'frames' | 'categories' | 'brands' | 'users' | 'orders' | 'newsletter'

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
  brand_id: string
  category_id: string
  model_code: string
  name: string
  shape: string
  material: string
  color: string
  gender: string
  price_range: string
  description: string
  is_available: boolean
  imageFile: File | null
}

const emptyServiceForm: ServiceFormState = {
  name: '',
  description: '',
  price: '',
  duration_minutes: '30',
  is_active: true,
}

const emptyFrameForm: FrameFormState = {
  brand_id: '',
  category_id: '',
  model_code: '',
  name: '',
  shape: '',
  material: '',
  color: '',
  gender: 'unisex',
  price_range: '',
  description: '',
  is_available: true,
  imageFile: null,
}

export function AdminDashboard() {
  usePageTitle('Admin panel', 'Administracija sajta.')
  const [activeTab, setActiveTab] = useState<AdminTab>('services')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [formError, setFormError] = useState('')
  const [deleteUrl, setDeleteUrl] = useState('')

  const [stats, setStats] = useState<AdminStats>({
    appointments_today: 0,
    appointments_pending: 0,
    online_this_month: 0,
    frames_total: 0,
  })
  const [services, setServices] = useState<Service[]>([])
  const [frames, setFrames] = useState<Frame[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [users, setUsers] = useState<User[]>([])

  const [serviceModalOpen, setServiceModalOpen] = useState(false)
  const [serviceForm, setServiceForm] = useState<ServiceFormState>(emptyServiceForm)
  const [savingService, setSavingService] = useState(false)

  const [frameModalOpen, setFrameModalOpen] = useState(false)
  const [frameForm, setFrameForm] = useState<FrameFormState>(emptyFrameForm)
  const [savingFrame, setSavingFrame] = useState(false)

  const loadAllData = async () => {
    try {
      const [statsRes, srvRes, frmRes, brdRes, catRes, usrRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/services'),
        api.get('/frames'),
        api.get('/brands'),
        api.get('/categories'),
        api.get('/users'),
      ])
      setStats(statsRes.data)
      setServices(srvRes.data)
      setFrames(frmRes.data)
      setBrands(brdRes.data)
      setCategories(catRes.data)
      setUsers(usrRes.data)
    } catch (err) {
      setError(getError(err, 'Nije moguće učitati podatke za administraciju.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  const openCreateService = () => {
    setServiceForm(emptyServiceForm)
    setFormError('')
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
    setFormError('')
    setServiceModalOpen(true)
  }

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setFormError('')
    setSavingService(true)
    try {
      const payload = {
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim(),
        price: Number(serviceForm.price),
        duration_minutes: Number(serviceForm.duration_minutes),
        is_active: serviceForm.is_active,
      }
      if (serviceForm.id) {
        const res = await api.put(`/services/${serviceForm.id}`, payload)
        setMessage(res.data?.message || 'Sistem je zapamtio izmene usluge.')
      } else {
        const res = await api.post('/services', payload)
        setMessage(res.data?.message || 'Sistem je zapamtio uslugu.')
      }
      setServiceModalOpen(false)
      await loadAllData()
    } catch (err) {
      setFormError(getError(err, 'Čuvanje usluge nije uspelo.'))
    } finally {
      setSavingService(false)
    }
  }

  const handleDelete = async () => {
    setError('')
    setMessage('')
    try {
      const res = await api.delete(deleteUrl)
      setMessage(res.data.message)
      await loadAllData()
    } catch (err) {
      setError(getError(err, 'Brisanje nije uspelo.'))
    }
    setDeleteUrl('')
  }

  const openCreateFrame = () => {
    setFrameForm({
      ...emptyFrameForm,
      brand_id: brands[0] ? String(brands[0].id) : '',
      category_id: categories[0] ? String(categories[0].id) : '',
    })
    setFormError('')
    setFrameModalOpen(true)
  }

  const openEditFrame = (frm: Frame) => {
    setFrameForm({
      id: frm.id,
      brand_id: frm.brand_id ? String(frm.brand_id) : '',
      category_id: frm.category_id ? String(frm.category_id) : '',
      model_code: frm.model_code ?? '',
      name: frm.name ?? frm.model ?? '',
      shape: frm.shape ?? '',
      material: frm.material ?? '',
      color: frm.color ?? '',
      gender: frm.gender || 'unisex',
      price_range: `${Number(frm.price_from)}-${Number(frm.price_to)}`,
      description: frm.description ?? '',
      is_available: Boolean(frm.is_available),
      imageFile: null,
    })
    setFormError('')
    setFrameModalOpen(true)
  }

  const handleSaveFrame = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setFormError('')
    setSavingFrame(true)
    try {
      const [priceFrom, priceTo] = frameForm.price_range.split('-')
      const formData = new FormData()
      formData.append('brand_id', frameForm.brand_id)
      formData.append('category_id', frameForm.category_id)
      formData.append('name', frameForm.name.trim())
      formData.append('model_code', frameForm.model_code.trim())
      formData.append('shape', frameForm.shape.trim())
      formData.append('material', frameForm.material.trim())
      formData.append('color', frameForm.color.trim())
      formData.append('gender', frameForm.gender)
      formData.append('price_from', priceFrom)
      formData.append('price_to', priceTo)
      formData.append('description', frameForm.description.trim())
      formData.append('is_available', frameForm.is_available ? '1' : '0')
      if (frameForm.imageFile) {
        formData.append('image', frameForm.imageFile)
      }

      if (frameForm.id) {
        formData.append('_method', 'PUT')
        const res = await api.post(`/frames/${frameForm.id}`, formData)
        setMessage(res.data?.message || 'Sistem je zapamtio izmene okvira.')
      } else {
        const res = await api.post('/frames', formData)
        setMessage(res.data?.message || 'Sistem je zapamtio okvir.')
      }
      setFrameModalOpen(false)
      await loadAllData()
    } catch (err) {
      setFormError(getError(err, 'Čuvanje okvira nije uspelo.'))
    } finally {
      setSavingFrame(false)
    }
  }

  const handleRoleChange = async (userId: number, role: 'PATIENT' | 'EMPLOYEE' | 'ADMIN') => {
    setError('')
    setMessage('')
    try {
      const res = await api.patch(`/users/${userId}/role`, { role })
      setMessage(res.data?.message || 'Uloga korisnika je promenjena.')
      await loadAllData()
    } catch (err) {
      setError(getError(err, 'Promena uloge nije uspela.'))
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
      render: (item) => <StatusBadge status={item.is_active ? 'Aktivna' : 'Neaktivna'} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openEditService(item)}>
            Izmeni
          </Button>
          <Button variant="danger" onClick={() => setDeleteUrl(`/services/${item.id}`)}>
            Obriši
          </Button>
        </div>
      ),
    },
  ]

  const frameColumns: Column<Frame>[] = [
    {
      header: 'Brend i naziv',
      render: (item) => (
        <span className="font-medium text-slate-900">
         {typeof item.brand === 'object' && item.brand?.name
  ? `${item.brand.name} — `
  : typeof item.brand === 'string' && item.brand
    ? `${item.brand} — `
    : ''}
          {item.name}
        </span>
      ),
    },
    {
      header: 'Kategorija i materijal',
      render: (item) =>
        `${
  typeof item.category === 'object'
    ? item.category?.name || '—'
    : item.category || '—'
} • ${item.material || '—'}`,
    },
    {
      header: 'Cena',
      render: (item) =>
        `${Number(item.price_from).toLocaleString('sr-RS')} – ${Number(item.price_to).toLocaleString('sr-RS')} RSD`,
    },
    {
      header: 'Dostupnost',
      render: (item) => <StatusBadge status={item.is_available ? 'U radnji' : 'Nije u radnji'} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => openEditFrame(item)}>
            Izmeni
          </Button>
          <Button variant="danger" onClick={() => setDeleteUrl(`/frames/${item.id}`)}>
            Obriši
          </Button>
        </div>
      ),
    },
  ]

  const userColumns: Column<User>[] = [
    {
      header: 'Korisnik',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.first_name} {item.last_name}
        </span>
      ),
    },
    {
      header: 'E-mail',
      render: (item) => item.email,
    },
    {
      header: 'Uloga',
      render: (item) => (
        <select
          aria-label={`Uloga za ${item.email}`}
          value={item.role?.name || 'PATIENT'}
          onChange={(e) =>
            handleRoleChange(item.id, e.target.value as 'PATIENT' | 'EMPLOYEE' | 'ADMIN')
          }
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900"
        >
          <option value="PATIENT">PATIENT</option>
          <option value="EMPLOYEE">EMPLOYEE</option>
          <option value="ADMIN">ADMIN</option>
        </select>
      ),
    },
    {
      header: 'Akcije',
      render: (item) => (
        <Button variant="danger" onClick={() => setDeleteUrl(`/users/${item.id}`)}>
          Obriši
        </Button>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Administratorski panel</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pregled statistike, upravljanje uslugama, okvirima, kategorijama, brendovima i korisnicima.
        </p>
      </div>

      <StatsCards stats={stats} />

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
            onClick={() => setActiveTab('categories')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'categories'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Kategorije
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('brands')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'brands'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Brendovi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'users'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Korisnici
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'orders'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Prodaja
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('newsletter')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              activeTab === 'newsletter'
                ? 'bg-teal-700 text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Newsletter
          </button>
        </div>

        {activeTab === 'services' && (
          <Button onClick={openCreateService}>+ Dodaj uslugu</Button>
        )}
        {activeTab === 'frames' && (
          <Button onClick={openCreateFrame}>+ Dodaj okvir</Button>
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

          {activeTab === 'categories' && (
            <NameTable
              key="categories"
              url="/categories"
              items={categories}
              hasDescription
              onChange={loadAllData}
            />
          )}

          {activeTab === 'brands' && (
            <NameTable key="brands" url="/brands" items={brands} onChange={loadAllData} />
          )}

          {activeTab === 'orders' && <OrdersPanel />}
          {activeTab === 'newsletter' && <NewsletterPanel />}
          {activeTab === 'users' && (
            <DataTable
              columns={userColumns}
              data={users}
              keyExtractor={(item) => item.id}
              emptyMessage="Nema korisnika."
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
          {formError && <p className="text-sm text-red-700">{formError}</p>}
          <Input
            label="Naziv usluge *"
            required
            value={serviceForm.name}
            onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
          />
          <Input
            label="Opis *"
            required
            value={serviceForm.description}
            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Cena (RSD) *"
              required
              type="number"
              value={serviceForm.price}
              onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
            />
            <Input
              label="Trajanje (min) *"
              required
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
          {formError && <p className="text-sm text-red-700">{formError}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="admin-frame-brand" className="text-sm font-medium text-slate-700">
                Brend *
              </label>
              <select
                id="admin-frame-brand"
                required
                value={frameForm.brand_id}
                onChange={(e) => setFrameForm({ ...frameForm, brand_id: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Izaberite brend</option>
                {brands.map((b) => (
                  <option key={b.id} value={String(b.id)}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="admin-frame-category" className="text-sm font-medium text-slate-700">
                Kategorija *
              </label>
              <select
                id="admin-frame-category"
                required
                value={frameForm.category_id}
                onChange={(e) => setFrameForm({ ...frameForm, category_id: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Izaberite kategoriju</option>
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Naziv modela *"
              required
              value={frameForm.name}
              onChange={(e) => setFrameForm({ ...frameForm, name: e.target.value })}
            />
            <Input
              label="Šifra modela *"
              required
              value={frameForm.model_code}
              onChange={(e) => setFrameForm({ ...frameForm, model_code: e.target.value })}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Oblik *"
              required
              value={frameForm.shape}
              onChange={(e) => setFrameForm({ ...frameForm, shape: e.target.value })}
            />
            <Input
              label="Materijal *"
              required
              value={frameForm.material}
              onChange={(e) => setFrameForm({ ...frameForm, material: e.target.value })}
            />
            <Input
              label="Boja *"
              required
              value={frameForm.color}
              onChange={(e) => setFrameForm({ ...frameForm, color: e.target.value })}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <label htmlFor="admin-frame-gender" className="text-sm font-medium text-slate-700">
                Namena
              </label>
              <select
                id="admin-frame-gender"
                value={frameForm.gender}
                onChange={(e) => setFrameForm({ ...frameForm, gender: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                {Object.entries(GENDERS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <label htmlFor="admin-frame-price" className="text-sm font-medium text-slate-700">
                Cenovna kategorija *
              </label>
              <select
                id="admin-frame-price"
                required
                value={frameForm.price_range}
                onChange={(e) => setFrameForm({ ...frameForm, price_range: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="">Izaberite cenovnu kategoriju</option>
                {PRICE_RANGES.map((r) => (
                  <option key={r.label} value={`${r.min}-${r.max}`}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="admin-frame-image" className="text-sm font-medium text-slate-700">
              Fotografija okvira
            </label>
            <input
              id="admin-frame-image"
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFrameForm({ ...frameForm, imageFile: e.target.files?.[0] ?? null })
              }
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>

          <Input
            label="Opis"
            value={frameForm.description}
            onChange={(e) => setFrameForm({ ...frameForm, description: e.target.value })}
          />

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={frameForm.is_available}
              onChange={(e) => setFrameForm({ ...frameForm, is_available: e.target.checked })}
            />
            Trenutno u radnji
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

      <ConfirmModal
        isOpen={deleteUrl !== ''}
        text="Da li ste sigurni da želite da obrišete?"
        onConfirm={handleDelete}
        onClose={() => setDeleteUrl('')}
      />
    </div>
  )
}

export default AdminDashboard