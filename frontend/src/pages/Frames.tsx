import { useEffect, useMemo, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { FrameCard } from '../components/FrameCard'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import type { Brand, Category, Frame } from '../types/models'

interface ReviewItem {
  id: string
  author: string
  rating: number
  comment: string
}

export type PriceCategoryKey = '1900-5000' | '5000-7500' | '7500-15000'
type PriceRangeFilter = '' | PriceCategoryKey

interface FrameItem extends Frame {
  images?: string[]
}

const PRICE_CATEGORY_OPTIONS: {
  value: PriceCategoryKey
  label: string
  min: number
  max: number
}[] = [
  { value: '1900-5000', label: '1900–5000 RSD', min: 1900, max: 5000 },
  { value: '5000-7500', label: '5000–7500 RSD', min: 5000, max: 7500 },
  { value: '7500-15000', label: '7500–15000 RSD', min: 7500, max: 15000 },
]

const ANNABEL_LEE_IMAGES_REVERSED: string[] = [
  '/frontendpublicframesannabel-lee-al-204-1.jpeg',
  '/frontendpublicframesannabel-lee-al-204-2.jpeg',
  '/frontendpublicframesannabel-lee-al-204-3.jpeg',
]

const TABU_IMAGES: string[] = [
  '/frontendpublicframestabu-tb-101-1.jpeg',
  '/frontendpublicframestabu-tb-101-2.jpeg',
  '/frontendpublicframestabu-tb-101-3.jpeg',
]

const ANNABEL_LEE_UNISEX_IMAGES: string[] = [
  '/frontendpublicframesannabel-lee-al-305-1.jpeg',
  '/frontendpublicframesannabel-lee-al-305-2.jpeg',
  '/frontendpublicframesannabel-lee-al-305-3.jpeg',
]

const TABU_CLIPON_IMAGES: string[] = [
  '/frontendpublicframestabu-tb-205-1.jpeg',
  '/frontendpublicframestabu-tb-205-2.jpg',
]

const ACTIONMAN_IMAGES: string[] = [
  '/frontendpublicframesactionman-am-101-1.webp',
  '/frontendpublicframesactionman-am-101-2.webp',
]

const ACTIONMAN_SET2_IMAGES: string[] = [
  '/frontendpublicframesactionman-am-102-1.webp',
]

const FALLBACK_BRANDS: Brand[] = [
  { id: 9901, name: 'Annabel Lee' },
  { id: 9902, name: 'TABU' },
  { id: 9903, name: 'ActionMan' },
]

const FALLBACK_FRAMES: FrameItem[] = [
  {
    id: 990001,
    brand: 'Annabel Lee',
    brand_id: 9901,
    model: 'AL-204',
    name: 'AL-204 Lila / Rose Gold',
    model_code: 'AL-204',
    category: 'Dioptrijski okviri',
    category_id: 9901,
    gender: 'ženski',
    shape: 'Leptir / blago mačkasti',
    material: 'Acetat + metalne ručkice',
    frame_type: 'dioptrijski',
    color: 'Prozirno lila / Rose Gold',
    price_from: 5000,
    price_to: 7500,
    is_active: true,
    is_available: true,
    description: 'Ženski dioptrijski okvir Annabel Lee (5000–7500 RSD).',
    image_url: ANNABEL_LEE_IMAGES_REVERSED[0],
    images: ANNABEL_LEE_IMAGES_REVERSED,
  },
  {
    id: 990002,
    brand: 'TABU',
    brand_id: 9902,
    model: 'TB-101',
    name: 'TB-101 Siva / Drvo',
    model_code: 'TB-101',
    category: 'Dioptrijski okviri',
    category_id: 9901,
    gender: 'muški',
    shape: 'Pravougaoni',
    material: 'Acetat + drveni umetak',
    frame_type: 'dioptrijski',
    color: 'Prozirno siva / Tamno drvo',
    price_from: 5000,
    price_to: 7500,
    is_active: true,
    is_available: true,
    description:
      'Muški dioptrijski okvir TABU (5000–7500 RSD) sa drvenim detaljem na ručkicama.',
    image_url: TABU_IMAGES[0],
    images: TABU_IMAGES,
  },
  {
    id: 990003,
    brand: 'Annabel Lee',
    brand_id: 9901,
    model: 'AL-305',
    name: 'AL-305 Havana / Zlatno-siva',
    model_code: 'AL-305',
    category: 'Dioptrijski okviri',
    category_id: 9901,
    gender: 'unisex',
    shape: 'Okrugli / pantos',
    material: 'Acetat',
    frame_type: 'dioptrijski',
    color: 'Tamna havana / Zlatno-siva',
    price_from: 5000,
    price_to: 7500,
    is_active: true,
    is_available: true,
    description:
      'Unisex dioptrijski okvir Annabel Lee (5000–7500 RSD) sa dvobojnim acetatom i detaljem na ručkicama.',
    image_url: ANNABEL_LEE_UNISEX_IMAGES[0],
    images: ANNABEL_LEE_UNISEX_IMAGES,
  },
  {
    id: 990004,
    brand: 'TABU',
    brand_id: 9902,
    model: 'TB-205',
    name: 'TB-205 Clip-on Zelena / Crna',
    model_code: 'TB-205',
    category: 'Clip-on okviri',
    category_id: 9902,
    gender: 'dečiji',
    shape: 'Blago mačkasti / leptir',
    material: 'Acetat + magnetni clip-on',
    frame_type: 'clip-on',
    color: 'Prozirno zelena / Crni clip-on',
    price_from: 7500,
    price_to: 15000,
    is_active: true,
    is_available: true,
    description:
      'Dečiji clip-on dioptrijski okvir TABU (7500–15000 RSD) sa magnetnim tamnim dodatkom za sunce.',
    image_url: TABU_CLIPON_IMAGES[0],
    images: TABU_CLIPON_IMAGES,
  },
  {
    id: 990005,
    brand: 'ActionMan',
    brand_id: 9903,
    model: 'AM-101',
    name: 'AM-101 Plava / Narandžasta',
    model_code: 'AM-101',
    category: 'Dečiji okviri',
    category_id: 9903,
    gender: 'dečiji',
    shape: 'Pravougaoni / zaobljeni',
    material: 'Metal + plastične ručkice',
    frame_type: 'dioptrijski',
    color: 'Plava / Narandžasto-braon',
    price_from: 1900,
    price_to: 5000,
    is_active: true,
    is_available: true,
    description:
      'Dečiji dioptrijski okviri ActionMan (1900–5000 RSD), lagani i izdržljivi, dostupni uz originalnu futrolu.',
    image_url: ACTIONMAN_IMAGES[0],
    images: ACTIONMAN_IMAGES,
  },
  {
    id: 990006,
    brand: 'ActionMan',
    brand_id: 9903,
    model: 'AM-102',
    name: 'AM-102 Crvena / Providna / Bela',
    model_code: 'AM-102',
    category: 'Dečiji okviri',
    category_id: 9903,
    gender: 'dečiji',
    shape: 'Pravougaoni',
    material: 'Acetat',
    frame_type: 'dioptrijski',
    color: 'Crvena / Providna / Bela',
    price_from: 1900,
    price_to: 5000,
    is_active: true,
    is_available: true,
    description:
      'Dečiji dioptrijski okviri ActionMan (1900–5000 RSD) u crvenoj, providnoj i beloj boji, dostupni uz originalnu futrolu.',
    image_url: ACTIONMAN_SET2_IMAGES[0],
    images: ACTIONMAN_SET2_IMAGES,
  },
]

function getName(value: string | Brand | Category | undefined | null): string {
  if (!value) return ''
  return typeof value === 'string' ? value : value.name
}

function matchesPriceRange(frame: FrameItem, range: PriceRangeFilter): boolean {
  if (!range) return true
  const from = Number(frame.price_from)
  const to = Number(frame.price_to) || from

  if (range === '1900-5000') {
    return from >= 1900 && from <= 5000
  }
  if (range === '5000-7500') {
    return (from >= 5000 && from <= 7500) || (to >= 5000 && to <= 7500)
  }
  return from > 7500 && from <= 15000
}

const CROSS_SELL_ITEMS = [
  { id: 'case', name: 'Tvrda zaštitna futrola Oftalmos', price: 1200 },
  { id: 'spray', name: 'Antistatički sprej i mikrofiber krpica', price: 950 },
  { id: 'checkup', name: 'Kontrolni pregled i podešavanje okvira', price: 2000 },
]

const DEFAULT_REVIEWS: ReviewItem[] = [
  {
    id: 'r1',
    author: 'Milica P.',
    rating: 5,
    comment: 'Veoma lagan okvir, odlično leži i pri celodnevnom nošenju.',
  },
  {
    id: 'r2',
    author: 'Dejan S.',
    rating: 4,
    comment: 'Kvalitetna izrada i ljubazna pomoć pri izboru u ordinaciji.',
  },
]

export function Frames() {
  const [frames, setFrames] = useState<FrameItem[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedGender, setSelectedGender] = useState('')
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRangeFilter>('')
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

  const [selectedFrame, setSelectedFrame] = useState<FrameItem | null>(null)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)
  const [couponError, setCouponError] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<
    'Gotovina u ordinaciji' | 'Platna kartica' | 'Pouzećem'
  >('Gotovina u ordinaciji')
  const [selectedCrossSell, setSelectedCrossSell] = useState<string[]>([])
  const [orderNotice, setOrderNotice] = useState('')

  const [reviewsByFrame, setReviewsByFrame] = useState<Record<number, ReviewItem[]>>({})
  const [reviewAuthor, setReviewAuthor] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([api.get('/frames'), api.get('/brands'), api.get('/categories')])
      .then(([framesRes, brandsRes, catRes]) => {
        const framesList: FrameItem[] = Array.isArray(framesRes.data)
          ? framesRes.data
          : framesRes.data.data ?? []
        const brandsList: Brand[] = Array.isArray(brandsRes.data)
          ? brandsRes.data
          : brandsRes.data.data ?? []
        const catList: Category[] = Array.isArray(catRes.data)
          ? catRes.data
          : catRes.data.data ?? []

        const available = framesList.filter(
          (f) => f.is_available !== false && f.is_active !== false
        )

        const missingFallbacks = FALLBACK_FRAMES.filter(
          (fb) =>
            !available.some(
              (f) =>
                getName(f.brand).toLowerCase().includes(getName(fb.brand).toLowerCase()) &&
                (f.model_code || f.model) === (fb.model_code || fb.model)
            )
        )

        const mergedFrames: FrameItem[] = [
          ...missingFallbacks,
          ...available.map((f) => {
            const brandLower = getName(f.brand).toLowerCase()
            const code = (f.model_code || f.model || '').toUpperCase()
            if (brandLower.includes('annabel lee') && code === 'AL-305') {
              const imgs = f.images?.length ? f.images : ANNABEL_LEE_UNISEX_IMAGES
              return { ...f, images: imgs, image_url: imgs[0] }
            }
            if (brandLower.includes('annabel lee')) {
              const imgs = f.images?.length ? [...f.images].reverse() : ANNABEL_LEE_IMAGES_REVERSED
              return { ...f, images: imgs, image_url: imgs[0] }
            }
            if (brandLower.includes('tabu') && code === 'TB-205') {
              const imgs = f.images?.length ? f.images : TABU_CLIPON_IMAGES
              return { ...f, images: imgs, image_url: imgs[0] }
            }
            if (brandLower.includes('tabu')) {
              const imgs = f.images?.length ? f.images : TABU_IMAGES
              return { ...f, images: imgs, image_url: imgs[0] }
            }
            if (brandLower.includes('actionman') && code === 'AM-102') {
              const imgs = f.images?.length ? f.images : ACTIONMAN_SET2_IMAGES
              return { ...f, images: imgs, image_url: imgs[0] }
            }
            if (brandLower.includes('actionman')) {
              const imgs = f.images?.length ? f.images : ACTIONMAN_IMAGES
              return { ...f, images: imgs, image_url: imgs[0] }
            }
            return f
          }),
        ]

        const missingBrands = FALLBACK_BRANDS.filter(
          (fb) => !brandsList.some((b) => b.name.toLowerCase().includes(fb.name.toLowerCase()))
        )

        setFrames(mergedFrames)
        setBrands([...missingBrands, ...brandsList])
        setCategories(catList)
        setError('')
      })
      .catch(() => {
        setFrames(FALLBACK_FRAMES)
        setBrands(FALLBACK_BRANDS)
        setError('')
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
      list = list.filter((f) => (f.gender || '').toLowerCase() === selectedGender.toLowerCase())
    }

    if (selectedPriceRange) {
      list = list.filter((f) => matchesPriceRange(f, selectedPriceRange))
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
    selectedPriceRange,
    sortBy,
  ])

  const openFrameModal = (frame: FrameItem) => {
    setSelectedFrame(frame)
    setActiveImageIdx(0)
    setCouponInput('')
    setAppliedCoupon(null)
    setCouponError('')
    setSelectedCrossSell([])
    setOrderNotice('')
    setReviewError('')
  }

  const upsellFrame = useMemo(() => {
    if (!selectedFrame || frames.length <= 1) return null
    const basePrice = Number(selectedFrame.price_from)
    const higher = frames.find(
      (f) => f.id !== selectedFrame.id && Number(f.price_from) >= basePrice
    )
    return higher ?? frames.find((f) => f.id !== selectedFrame.id) ?? null
  }, [selectedFrame, frames])

  const currentReviews = useMemo(() => {
    if (!selectedFrame) return []
    return reviewsByFrame[selectedFrame.id] ?? DEFAULT_REVIEWS
  }, [selectedFrame, reviewsByFrame])

  const toggleCrossSell = (id: string) => {
    setSelectedCrossSell((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleApplyCoupon = () => {
    setCouponError('')
    const normalized = couponInput.trim().toUpperCase()
    if (normalized === 'OFTALMOS10') {
      setAppliedCoupon('OFTALMOS10')
    } else {
      setAppliedCoupon(null)
      setCouponError('Nevažeći kod. Isprobajte promotivni kod OFTALMOS10 za 10% popusta.')
    }
  }

  const calculatedSummary = useMemo(() => {
    if (!selectedFrame) return { base: 0, extras: 0, discount: 0, total: 0 }
    const base = Number(selectedFrame.price_from) || 0
    const extras = CROSS_SELL_ITEMS.filter((item) =>
      selectedCrossSell.includes(item.id)
    ).reduce((acc, item) => acc + item.price, 0)
    const subtotal = base + extras
    const discount = appliedCoupon === 'OFTALMOS10' ? Math.round(subtotal * 0.1) : 0
    return { base, extras, discount, total: subtotal - discount }
  }, [selectedFrame, selectedCrossSell, appliedCoupon])

  const handleReserveSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!selectedFrame) return
    setOrderNotice(
      `Rezervacija za „${selectedFrame.name ?? selectedFrame.model ?? ''}” (${calculatedSummary.total.toLocaleString(
        'sr-RS'
      )} RSD, plaćanje: ${paymentMethod}) je zabeležena.`
    )
  }

  const handleAddReview = (e: FormEvent) => {
    e.preventDefault()
    if (!selectedFrame) return
    setReviewError('')

    if (!reviewAuthor.trim() || !reviewComment.trim()) {
      setReviewError('Unesite ime i komentar recenzije.')
      return
    }

    const newReview: ReviewItem = {
      id: `rev-${Date.now()}`,
      author: reviewAuthor.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
    }

    setReviewsByFrame((prev) => ({
      ...prev,
      [selectedFrame.id]: [newReview, ...(prev[selectedFrame.id] ?? DEFAULT_REVIEWS)],
    }))
    setReviewAuthor('')
    setReviewRating(5)
    setReviewComment('')
  }

  const modalImages = selectedFrame?.images?.length ? selectedFrame.images : []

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

      <div className="mb-8 grid gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <Input
          label="Pretraga"
          placeholder="Naziv, brend, šifra..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Kategorija</label>
          <select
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
          <label className="mb-1 block text-xs font-medium text-slate-700">Brend</label>
          <select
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
          <label className="mb-1 block text-xs font-medium text-slate-700">Pol</label>
          <select
            value={selectedGender}
            onChange={(e) => setSelectedGender(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="">Svi polovi</option>
            <option value="unisex">Unisex</option>
            <option value="muški">Muški</option>
            <option value="ženski">Ženski</option>
            <option value="dečiji">Dečiji</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Kategorija cene</label>
          <select
            value={selectedPriceRange}
            onChange={(e) => setSelectedPriceRange(e.target.value as PriceRangeFilter)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="">Sve cene</option>
            {PRICE_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Sortiranje</label>
          <select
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
          {filteredFrames.map((frame) => {
            const revs = reviewsByFrame[frame.id] ?? DEFAULT_REVIEWS
            const avg = (
              revs.reduce((acc, item) => acc + item.rating, 0) / revs.length
            ).toFixed(1)

            return (
              <FrameCard
                key={frame.id}
                frame={frame}
                onSelect={openFrameModal}
                isWishlisted={wishlistIds.includes(frame.id)}
                onToggleWishlist={toggleWishlist}
                ratingAvg={avg}
                reviewsCount={revs.length}
              />
            )
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedFrame)}
        onClose={() => setSelectedFrame(null)}
        title={
          selectedFrame
            ? `${getName(selectedFrame.brand)} ${selectedFrame.name ?? selectedFrame.model ?? ''}`.trim()
            : ''
        }
      >
        {selectedFrame && (
          <div className="space-y-5 text-sm text-slate-700">
            {modalImages.length > 0 && (
              <div className="space-y-2">
                <img
                  src={modalImages[activeImageIdx] ?? modalImages[0]}
                  alt={`${selectedFrame.name ?? selectedFrame.model ?? 'Okvir'} - prikaz ${activeImageIdx + 1}`}
                  className="h-56 w-full rounded-xl object-cover"
                />
                <div className="grid grid-cols-3 gap-2">
                  {modalImages.map((src, idx) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`overflow-hidden rounded-lg border ${
                        activeImageIdx === idx
                          ? 'border-teal-900 ring-2 ring-teal-900/20'
                          : 'border-stone-200'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`Ugao ${idx + 1}`}
                        className="h-16 w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-stone-50 p-3.5">
              <p className="text-xs text-slate-500">
                {[
                  getName(selectedFrame.category),
                  selectedFrame.gender,
                  selectedFrame.model_code ? `Šifra: ${selectedFrame.model_code}` : null,
                  selectedFrame.shape,
                  selectedFrame.material,
                  selectedFrame.color,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              {selectedFrame.description && (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {selectedFrame.description}
                </p>
              )}
              <p className="mt-2 font-bold text-slate-900">
                Raspon cene: {Number(selectedFrame.price_from).toLocaleString('sr-RS')} –{' '}
                {Number(selectedFrame.price_to).toLocaleString('sr-RS')} RSD
              </p>
            </div>

            {upsellFrame && (
              <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-900">
                  Upsell — naprednija alternativa
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {getName(upsellFrame.brand) ? `${getName(upsellFrame.brand)} ` : ''}
                      {upsellFrame.name ?? upsellFrame.model ?? ''}
                    </p>
                    <p className="text-xs text-slate-600">
                      Od {Number(upsellFrame.price_from).toLocaleString('sr-RS')} RSD
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-xs"
                    onClick={() => openFrameModal(upsellFrame)}
                  >
                    Pogledaj model
                  </Button>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-stone-200 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Cross-sell — komplementarni dodaci
              </p>
              <div className="mt-2 space-y-2">
                {CROSS_SELL_ITEMS.map((item) => (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center justify-between gap-2 text-xs"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedCrossSell.includes(item.id)}
                        onChange={() => toggleCrossSell(item.id)}
                        className="rounded border-stone-300 text-teal-900"
                      />
                      <span>{item.name}</span>
                    </span>
                    <span className="font-semibold text-slate-800">
                      +{item.price.toLocaleString('sr-RS')} RSD
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleReserveSubmit}
              className="space-y-3 rounded-xl border border-stone-200 p-3.5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Kupon, način plaćanja i okvirni obračun
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Kod za popust (npr. OFTALMOS10)"
                  className="flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="text-xs"
                  onClick={handleApplyCoupon}
                >
                  Primeni
                </Button>
              </div>
              {couponError && <p className="text-xs text-red-600">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-xs font-medium text-emerald-700">
                  Kupon {appliedCoupon} aktivan (-10% na zbir).
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Način plaćanja
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value as
                        | 'Gotovina u ordinaciji'
                        | 'Platna kartica'
                        | 'Pouzećem'
                    )
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                >
                  <option value="Gotovina u ordinaciji">Gotovina u ordinaciji</option>
                  <option value="Platna kartica">Platna kartica</option>
                  <option value="Pouzećem">Pouzećem</option>
                </select>
              </div>

              <div className="border-t border-stone-100 pt-2 text-xs">
                <div className="flex justify-between">
                  <span>Osnovna cena (od):</span>
                  <span>{calculatedSummary.base.toLocaleString('sr-RS')} RSD</span>
                </div>
                <div className="flex justify-between">
                  <span>Dodaci (cross-sell):</span>
                  <span>+{calculatedSummary.extras.toLocaleString('sr-RS')} RSD</span>
                </div>
                {calculatedSummary.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Popust (kupon):</span>
                    <span>-{calculatedSummary.discount.toLocaleString('sr-RS')} RSD</span>
                  </div>
                )}
                <div className="mt-1 flex justify-between text-sm font-bold text-slate-900">
                  <span>Ukupno:</span>
                  <span>{calculatedSummary.total.toLocaleString('sr-RS')} RSD</span>
                </div>
              </div>

              {orderNotice && (
                <p className="rounded-lg bg-emerald-50 p-2 text-xs text-emerald-800">
                  {orderNotice}
                </p>
              )}

              <Button type="submit" variant="primary" className="w-full text-xs">
                Sačuvaj upit / rezervaciju okvira
              </Button>
            </form>

            <div className="rounded-xl border border-stone-200 p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-600">
                Recenzije korisnika ({currentReviews.length})
              </p>

              <div className="mt-2 space-y-2">
                {currentReviews.map((rev) => (
                  <div key={rev.id} className="rounded-lg bg-stone-50 p-2.5 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{rev.author}</span>
                      <span className="text-amber-700">{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddReview}
                className="mt-3 space-y-2 border-t border-stone-100 pt-3"
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder="Vaše ime"
                    className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value={5}>Ocena: 5 ★</option>
                    <option value={4}>Ocena: 4 ★</option>
                    <option value={3}>Ocena: 3 ★</option>
                    <option value={2}>Ocena: 2 ★</option>
                    <option value={1}>Ocena: 1 ★</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Kratak utisak o okviru..."
                  className="w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                />
                {reviewError && <p className="text-xs text-red-600">{reviewError}</p>}
                <Button type="submit" variant="outline" className="text-xs">
                  Dodaj recenziju
                </Button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Frames