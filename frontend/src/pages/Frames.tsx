import { useEffect, useMemo, useState } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { FrameCard } from '../components/FrameCard'
import { Input } from '../components/Input'
import type { Brand, Category, Frame } from '../types/models'
import { usePageTitle } from '../usePageTitle'
import { GENDERS } from '../utils'

const PRICE_RANGES = [
  { label: '1.900–5.000 RSD', min: 1900, max: 5000 },
  { label: '5.000–7.500 RSD', min: 5000, max: 7500 },
  { label: '7.500–15.000 RSD', min: 7500, max: 15000 },
]

function getName(value: string | Brand | Category | undefined | null): string {
  if (!value) return ''
  return typeof value === 'string' ? value : value.name
}

export function Frames() {
  usePageTitle(
    'Katalog okvira',
    'Okviri za naočare za odrasle i decu, clip-on modeli i cene. Pretraga po brendu, obliku i ceni u optici Oftalmos u Paraćinu.'
  )
  const [frames, setFrames] = useState<Frame[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedGender, setSelectedGender] = useState('')
  const [selectedShape, setSelectedShape] = useState('')
  const [selectedPriceRange, setSelectedPriceRange] = useState('')
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default')
  const [onlyWishlist, setOnlyWishlist] = useState(false)

  const [wishlistIds, setWishlistIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('oftalmos_wishlist')
      return raw ? (JSON.parse(raw) as number[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    setLoading(true)
    Promise.all([api.get('/frames'), api.get('/brands'), api.get('/categories')])
      .then(([framesRes, brandsRes, catRes]) => {
        setFrames(framesRes.data)
        setBrands(brandsRes.data)
        setCategories(catRes.data)
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati katalog okvira.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const toggleWishlist = (frameId: number) => {
    setWishlistIds((prev) => {
      const next = prev.includes(frameId)
        ? prev.filter((id) => id !== frameId)
        : [...prev, frameId]
      localStorage.setItem('oftalmos_wishlist', JSON.stringify(next))
      return next
    })
  }

  const shapes = [...new Set(frames.map((f) => f.shape))]

  const filteredFrames = useMemo(() => {
    let list = [...frames]

    if (onlyWishlist) {
      list = list.filter((f) => wishlistIds.includes(f.id))
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter((f) => {
        const text = `${f.name ?? ''} ${f.model ?? ''} ${f.model_code ?? ''} ${getName(
          f.brand
        )} ${getName(f.category)} ${f.material ?? ''} ${f.color ?? ''}`.toLowerCase()
        return text.includes(q)
      })
    }

    if (selectedBrand) {
      list = list.filter((f) => String(f.brand_id) === selectedBrand)
    }

    if (selectedCategory) {
      list = list.filter((f) => String(f.category_id) === selectedCategory)
    }

    if (selectedGender) {
      list = list.filter((f) => f.gender === selectedGender)
    }

    if (selectedShape) {
      list = list.filter((f) => f.shape === selectedShape)
    }

    if (selectedPriceRange) {
      const range = PRICE_RANGES[Number(selectedPriceRange)]
      list = list.filter(
        (f) => Number(f.price_from) < range.max && Number(f.price_to) > range.min
      )
    }

    if (sortBy === 'price_asc') {
      list.sort((a, b) => Number(a.price_from) - Number(b.price_from))
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => Number(b.price_from) - Number(a.price_from))
    }

    return list
  }, [
    frames,
    onlyWishlist,
    wishlistIds,
    search,
    selectedBrand,
    selectedCategory,
    selectedGender,
    selectedShape,
    selectedPriceRange,
    sortBy,
  ])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
            Kolekcija i optika
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Katalog okvira
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Filtrirajte okvire po brendu, kategoriji, polu, cenovnom rangu i listi želja.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOnlyWishlist((prev) => !prev)}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
            onlyWishlist
              ? 'border-teal-900 bg-teal-900 text-white'
              : 'border-stone-300 bg-white text-slate-700 hover:border-teal-800'
          }`}
        >
          Lista želja ({wishlistIds.length})
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant={selectedPriceRange === '' ? 'primary' : 'outline'}
          onClick={() => setSelectedPriceRange('')}
        >
          Sve cene
        </Button>
        {PRICE_RANGES.map((range, index) => (
          <Button
            key={range.label}
            variant={selectedPriceRange === String(index) ? 'primary' : 'outline'}
            onClick={() => setSelectedPriceRange(String(index))}
          >
            {range.label}
          </Button>
        ))}
      </div>

      <div className="mb-8 grid gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <Input
          label="Pretraga"
          placeholder="Naziv, brend, šifra..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div>
          <label htmlFor="filter-category" className="mb-1 block text-xs font-medium text-slate-700">Kategorija</label>
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="">Sve kategorije</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-brand" className="mb-1 block text-xs font-medium text-slate-700">Brend</label>
          <select
            id="filter-brand"
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="">Svi brendovi</option>
            {brands.map((brand) => (
              <option key={brand.id} value={String(brand.id)}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-gender" className="mb-1 block text-xs font-medium text-slate-700">Pol</label>
          <select
            id="filter-gender"
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="">Svi polovi</option>
            {Object.entries(GENDERS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-shape" className="mb-1 block text-xs font-medium text-slate-700">Oblik</label>
          <select
            id="filter-shape"
            value={selectedShape}
            onChange={(e) => setSelectedShape(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="">Svi oblici</option>
            {shapes.map((shape) => (
              <option key={shape} value={shape ?? ''}>
                {shape}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="mb-1 block text-xs font-medium text-slate-700">Sortiranje</label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')
            }
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="default">Podrazumevano</option>
            <option value="price_asc">Cena: niža ka višoj</option>
            <option value="price_desc">Cena: viša ka nižoj</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje kataloga okvira...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && filteredFrames.length === 0 && (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-slate-500">
          Nema okvira koji odgovaraju izabranim kriterijumima.
        </div>
      )}

      {!loading && !error && filteredFrames.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFrames.map((frame) => (
            <FrameCard
              key={frame.id}
              frame={frame}
              isWishlisted={wishlistIds.includes(frame.id)}
              onToggleWishlist={toggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default Frames