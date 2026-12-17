import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { FrameCard } from '../components/FrameCard'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import type { Frame } from '../types/models'

interface OptionItem {
  id: number | string
  name: string
}

export function Frames() {
  const [frames, setFrames] = useState<Frame[]>([])
  const [brands, setBrands] = useState<OptionItem[]>([])
  const [categories, setCategories] = useState<OptionItem[]>([])
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [genderFilter, setGenderFilter] = useState('')
  const [sortBy, setSortBy] = useState('default')
  const [selectedFrame, setSelectedFrame] = useState<Frame | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.allSettled([api.get('/frames'), api.get('/brands'), api.get('/categories')])
      .then(([framesRes, brandsRes, categoriesRes]) => {
        if (framesRes.status === 'fulfilled') {
          const raw = framesRes.value.data
          const list: Frame[] = Array.isArray(raw) ? raw : raw.data ?? []
          setFrames(list.filter((item) => item.is_active !== false))
          setError('')
        } else {
          setError('Nije moguće učitati katalog okvira.')
        }

        if (brandsRes.status === 'fulfilled') {
          const rawBrands = brandsRes.value.data
          const bList = Array.isArray(rawBrands) ? rawBrands : rawBrands.data ?? []
          setBrands(
            bList.map((b: { id?: number | string; name?: string } | string) =>
              typeof b === 'string'
                ? { id: b, name: b }
                : { id: b.id ?? b.name ?? '', name: b.name ?? '' }
            )
          )
        }

        if (categoriesRes.status === 'fulfilled') {
          const rawCats = categoriesRes.value.data
          const cList = Array.isArray(rawCats) ? rawCats : rawCats.data ?? []
          setCategories(
            cList.map((c: { id?: number | string; name?: string } | string) =>
              typeof c === 'string'
                ? { id: c, name: c }
                : { id: c.id ?? c.name ?? '', name: c.name ?? '' }
            )
          )
        }
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const getBrandText = (frame: Frame) =>
    typeof frame.brand === 'object' && frame.brand !== null
      ? (frame.brand as { name?: string }).name ?? ''
      : String(frame.brand ?? '')

  const getCategoryText = (frame: Frame) => {
    const cat = (frame as { category?: { id?: number | string; name?: string } | string })
      .category
    if (!cat) return ''
    if (typeof cat === 'string') return cat
    return cat.name ?? ''
  }

  const filteredFrames = useMemo(() => {
    const q = search.trim().toLowerCase()

    const list = frames.filter((frame) => {
      const brandText = getBrandText(frame)
      const categoryText = getCategoryText(frame)
      const catId =
        typeof (frame as { category_id?: number | string }).category_id !== 'undefined'
          ? String((frame as { category_id?: number | string }).category_id)
          : ''
      const brandId =
        typeof (frame as { brand_id?: number | string }).brand_id !== 'undefined'
          ? String((frame as { brand_id?: number | string }).brand_id)
          : ''

      if (q) {
        const matchesSearch =
          (frame.model ?? frame.name ?? '').toLowerCase().includes(q)  ||
          brandText.toLowerCase().includes(q) ||
          frame.material.toLowerCase().includes(q) ||
          (frame.frame_type ?? '').toLowerCase().includes(q) ||
          (frame.description ?? '').toLowerCase().includes(q)
        if (!matchesSearch) return false
      }

      if (brandFilter && brandText !== brandFilter && brandId !== brandFilter) {
        return false
      }

      if (
        categoryFilter &&
        categoryText !== categoryFilter &&
        catId !== categoryFilter
      ) {
        return false
      }

      if (genderFilter && frame.gender !== genderFilter) {
        return false
      }

      return true
    })

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price_from) - Number(b.price_from))
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price_from) - Number(a.price_from))
    }
    if (sortBy === 'name-asc') {
     return [...list].sort((a, b) =>
  (a.model ?? a.name ?? '').localeCompare(b.model ?? b.name ?? '', 'sr')
)
    }
    return list
  }, [frames, search, brandFilter, categoryFilter, genderFilter, sortBy])

  const formatPrice = (price: string | number) => {
    const num = Number(price)
    if (Number.isNaN(num)) return String(price)
    return num.toLocaleString('sr-RS')
  }

  const resetFilters = () => {
    setSearch('')
    setBrandFilter('')
    setCategoryFilter('')
    setGenderFilter('')
    setSortBy('default')
  }

  return (
    <div className="bg-stone-50/70 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-stone-200/80 pb-8 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
              Kolekcija optike
            </span>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Katalog okvira
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Istražite pažljivo odabrane dioptrijske i sunčane okvire različitih brendova,
              materijala i krojeva uz pregled raspona cena.
            </p>
          </div>

          <div className="text-xs font-medium text-stone-500">
            Prikazano: <span className="font-semibold text-slate-900">{filteredFrames.length}</span>{' '}
            od {frames.length} modela
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Input
                label="Pretraga"
                placeholder="Model, brend, materijal..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Brend</label>
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-900/15"
              >
                <option value="">Svi brendovi</option>
                {brands.map((b, idx) => (
                  <option key={`${b.id}-${idx}`} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Kategorija</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-900/15"
              >
                <option value="">Sve kategorije</option>
                {categories.map((c, idx) => (
                  <option key={`${c.id}-${idx}`} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Pol i sortiranje</label>
              <div className="flex gap-2">
                <select
                  value={genderFilter}
                  onChange={(e) => setGenderFilter(e.target.value)}
                  className="w-1/2 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-900/15"
                >
                  <option value="">Svi</option>
                  <option value="male">Muški</option>
                  <option value="female">Ženski</option>
                  <option value="unisex">Uniseks</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-1/2 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-900/15"
                >
                  <option value="default">Podrazumevano</option>
                  <option value="price-asc">Cena: niža ka višoj</option>
                  <option value="price-desc">Cena: viša ka nižoj</option>
                  <option value="name-asc">Naziv A–Š</option>
                </select>
              </div>
            </div>
          </div>

          {(search || brandFilter || categoryFilter || genderFilter || sortBy !== 'default') && (
            <div className="mt-4 flex justify-end border-t border-stone-100 pt-3">
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold uppercase tracking-wider text-teal-900 hover:underline"
              >
                Resetuj filtere
              </button>
            </div>
          )}
        </div>

        {loading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-white"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && filteredFrames.length === 0 && (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-12 text-center">
            <p className="text-base font-medium text-slate-800">
              Nema okvira koji odgovaraju izabranim filterima.
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Pokušajte da promenite pretragu ili poništite filtere.
            </p>
          </div>
        )}

        {!loading && !error && filteredFrames.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFrames.map((frame) => (
              <FrameCard
                key={frame.id}
                frame={frame}
                onSelect={(item) => setSelectedFrame(item)}
              />
            ))}
          </div>
        )}

        <Modal
          isOpen={Boolean(selectedFrame)}
          title={selectedFrame ? `${getBrandText(selectedFrame)} — ${selectedFrame.model}` : ''}
          onClose={() => setSelectedFrame(null)}
        >
          {selectedFrame && (
            <div className="space-y-4">
              <div className="flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                {selectedFrame.image_url ? (
                  <img
                    src={selectedFrame.image_url}
                    alt={selectedFrame.model}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="px-4 text-center">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-900">
                      Studio fotografija okvira
                    </p>
                    <p className="mt-1 text-sm text-stone-500">
                      {selectedFrame.model} • {selectedFrame.material}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-stone-50 p-3.5 text-sm">
                <div>
                  <span className="block text-xs text-stone-500">Tip okvira</span>
                  <span className="font-medium text-slate-900">{selectedFrame.frame_type}</span>
                </div>
                <div>
                  <span className="block text-xs text-stone-500">Materijal</span>
                  <span className="font-medium text-slate-900">{selectedFrame.material}</span>
                </div>
                <div className="col-span-2 border-t border-stone-200/70 pt-2.5">
                  <span className="block text-xs text-stone-500">Raspon cene</span>
                  <span className="text-base font-semibold text-teal-900">
                    {formatPrice(selectedFrame.price_from)} – {formatPrice(selectedFrame.price_to)}{' '}
                    RSD
                  </span>
                </div>
              </div>

              {selectedFrame.description && (
                <p className="text-sm leading-relaxed text-slate-600">
                  {selectedFrame.description}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Link
                  to="/zakazivanje"
                  onClick={() => setSelectedFrame(null)}
                  className="rounded-lg bg-teal-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800"
                >
                  Zakaži pregled
                </Link>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  )
}

export default Frames