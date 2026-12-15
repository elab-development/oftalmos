import { useEffect, useState } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import type { Brand, Category, Frame } from '../types/models'

const API_BASE = (api.defaults.baseURL || 'http://localhost:8000/api').replace(/\/api\/?$/, '')

function resolveFrameImage(frame: Frame): string | null {
  const raw = frame.image_url || frame.image_path
  if (!raw) return null
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/')) {
    return raw
  }
  return `${API_BASE}/storage/${raw.replace(/^storage\//, '')}`
}

function formatGender(gender: string): string {
  if (gender === 'male') return 'Muški'
  if (gender === 'female') return 'Ženski'
  if (gender === 'unisex') return 'Uniseks'
  return gender
}

export function Frames() {
  const [frames, setFrames] = useState<Frame[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [search, setSearch] = useState('')
  const [brandId, setBrandId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [gender, setGender] = useState('')
  const [shape, setShape] = useState('')
  const [priceMin, setPriceMin] = useState('')
  const [priceMax, setPriceMax] = useState('')
  const [sort, setSort] = useState('price_asc')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedFrame, setSelectedFrame] = useState<Frame | null>(null)

  useEffect(() => {
    Promise.allSettled([api.get('/brands'), api.get('/categories')]).then(([bRes, cRes]) => {
      if (bRes.status === 'fulfilled') {
        const d = bRes.value.data
        setBrands(Array.isArray(d) ? d : d.data ?? [])
      }
      if (cRes.status === 'fulfilled') {
        const d = cRes.value.data
        setCategories(Array.isArray(d) ? d : d.data ?? [])
      }
    })
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')

    const params: Record<string, string> = {}
    if (search.trim()) params.search = search.trim()
    if (brandId) params.brand_id = brandId
    if (categoryId) params.category_id = categoryId
    if (gender) params.gender = gender
    if (shape.trim()) params.shape = shape.trim()
    if (priceMin) params.price_min = priceMin
    if (priceMax) params.price_max = priceMax
    if (sort) params.sort = sort

    api
      .get('/frames', { params })
      .then((res) => {
        const list: Frame[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setFrames(list.filter((item) => item.is_available !== false))
      })
      .catch(() => {
        setError('Nije moguće učitati katalog okvira.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [search, brandId, categoryId, gender, shape, priceMin, priceMax, sort])

  const resetFilters = () => {
    setSearch('')
    setBrandId('')
    setCategoryId('')
    setGender('')
    setShape('')
    setPriceMin('')
    setPriceMax('')
    setSort('price_asc')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-r from-teal-50 via-white to-cyan-50 p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          Optika Oftalmos
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Katalog okvira za naočare</h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Istražite ponudu brendiranih i klasičnih okvira različitih oblika, materijala i cenovnih
          razreda uz mogućnost ugradnje dioptrijskih i zaštitnih stakala.
        </p>
      </div>

      <div className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Pretraga (naziv ili brend)"
            placeholder="npr. Tabu, Liu Jo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="flex flex-col gap-1">
            <label htmlFor="frames-brand" className="text-sm font-medium text-slate-700">
              Brend
            </label>
            <select
              id="frames-brand"
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Svi brendovi</option>
              {brands.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="frames-category" className="text-sm font-medium text-slate-700">
              Kategorija
            </label>
            <select
              id="frames-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Sve kategorije</option>
              {categories.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="frames-gender" className="text-sm font-medium text-slate-700">
              Pol
            </label>
            <select
              id="frames-gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="">Svi polovi</option>
              <option value="unisex">Uniseks</option>
              <option value="male">Muški</option>
              <option value="female">Ženski</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Oblik"
            placeholder="npr. okrugli, četvrtasti"
            value={shape}
            onChange={(e) => setShape(e.target.value)}
          />
          <Input
            label="Cena od (RSD)"
            type="number"
            placeholder="0"
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value)}
          />
          <Input
            label="Cena do (RSD)"
            type="number"
            placeholder="25000"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
          />
          <div className="flex flex-col gap-1">
            <label htmlFor="frames-sort" className="text-sm font-medium text-slate-700">
              Sortiranje
            </label>
            <select
              id="frames-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            >
              <option value="price_asc">Cena: niža ka višoj</option>
              <option value="price_desc">Cena: viša ka nižoj</option>
              <option value="name">Naziv (A–Š)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <span className="text-sm text-slate-600">
            Pronađeno okvira: <strong className="text-slate-900">{frames.length}</strong>
          </span>
          <Button type="button" variant="outline" onClick={resetFilters}>
            Resetuj filtere
          </Button>
        </div>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje okvira...</p>}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && frames.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-base font-medium text-slate-800">
            Trenutno nema okvira koji odgovaraju izabranim kriterijumima.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Probajte da promenite filtere ili da resetujete pretragu.
          </p>
          <div className="mt-4">
            <Button type="button" onClick={resetFilters}>
              Prikaži sve okvire
            </Button>
          </div>
        </div>
      )}

      {!loading && !error && frames.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {frames.map((frame) => {
            const imgSrc = resolveFrameImage(frame)
            const brandLabel = frame.brand?.name || 'Oftalmos kolekcija'
            const categoryLabel = frame.category?.name

            return (
              <article
                key={frame.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative flex h-56 w-full items-center justify-center bg-slate-50 p-4">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={`${brandLabel} ${frame.name}`}
                      className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="text-center">
                      <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                        {brandLabel}
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-500">
                        Slika okvira nije uneta
                      </p>
                    </div>
                  )}
                  {categoryLabel && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
                      {categoryLabel}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                      {brandLabel}
                      {frame.model_code ? ` • Šifra: ${frame.model_code}` : ''}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">{frame.name}</h2>

                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-600">
                      {frame.shape && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1">
                          Oblik: {frame.shape}
                        </span>
                      )}
                      {frame.material && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1">
                          Materijal: {frame.material}
                        </span>
                      )}
                      {frame.color && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1">
                          Boja: {frame.color}
                        </span>
                      )}
                      {frame.gender && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1">
                          {formatGender(frame.gender)}
                        </span>
                      )}
                    </div>

                    {frame.description && (
                      <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                        {frame.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-500">Raspon cene</p>
                      <p className="text-base font-bold text-slate-900">
                        {Number(frame.price_from).toLocaleString('sr-RS')} –{' '}
                        {Number(frame.price_to).toLocaleString('sr-RS')} RSD
                      </p>
                    </div>
                    <Button type="button" variant="outline" onClick={() => setSelectedFrame(frame)}>
                      Detalji
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedFrame)}
        title={
          selectedFrame
            ? `${selectedFrame.brand?.name ? `${selectedFrame.brand.name} — ` : ''}${selectedFrame.name}`
            : 'Detalji okvira'
        }
        onClose={() => setSelectedFrame(null)}
      >
        {selectedFrame && (
          <div className="space-y-4">
            {resolveFrameImage(selectedFrame) && (
              <div className="flex h-52 w-full items-center justify-center rounded-xl bg-slate-50 p-4">
                <img
                  src={resolveFrameImage(selectedFrame)!}
                  alt={selectedFrame.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            )}

            <div className="grid gap-2 text-sm sm:grid-cols-2">
              <p>
                <span className="font-medium text-slate-700">Brend:</span>{' '}
                {selectedFrame.brand?.name || '—'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Kategorija:</span>{' '}
                {selectedFrame.category?.name || '—'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Šifra modela:</span>{' '}
                {selectedFrame.model_code || '—'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Pol:</span>{' '}
                {formatGender(selectedFrame.gender)}
              </p>
              <p>
                <span className="font-medium text-slate-700">Oblik:</span>{' '}
                {selectedFrame.shape || '—'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Materijal:</span>{' '}
                {selectedFrame.material || '—'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Boja:</span>{' '}
                {selectedFrame.color || '—'}
              </p>
              <p>
                <span className="font-medium text-slate-700">Cena:</span>{' '}
                {Number(selectedFrame.price_from).toLocaleString('sr-RS')} –{' '}
                {Number(selectedFrame.price_to).toLocaleString('sr-RS')} RSD
              </p>
            </div>

            {selectedFrame.description && (
              <p className="border-t border-slate-100 pt-3 text-sm text-slate-600">
                {selectedFrame.description}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <Button type="button" onClick={() => setSelectedFrame(null)}>
                Zatvori
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}