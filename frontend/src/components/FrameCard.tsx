import api from '../api/axios'
import { Button } from './Button'
import type { Brand, Category, Frame } from '../types/models'

interface FrameWithImages extends Frame {
  images?: string[]
}

interface FrameCardProps {
  frame: FrameWithImages
  onSelect?: (frame: FrameWithImages) => void
  isWishlisted?: boolean
  onToggleWishlist?: (frameId: number) => void
  ratingAvg?: string
  reviewsCount?: number
}

const API_BASE = (api.defaults.baseURL || 'http://localhost:8000/api').replace(/\/api\/?$/, '')

function getName(value: string | Brand | Category | undefined | null): string {
  if (!value) return ''
  return typeof value === 'string' ? value : value.name
}

function getFrameImage(frame: FrameWithImages): string | null {
  const raw = frame.image_url || frame.images?.[0]
  if (!raw) return null
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/')) {
    return raw
  }
  return `${API_BASE}/storage/${raw.replace(/^storage\//, '')}`
}

export function FrameCard({
  frame,
  onSelect,
  isWishlisted = false,
  onToggleWishlist,
  ratingAvg = '4.8',
  reviewsCount = 6,
}: FrameCardProps) {
  const imageSrc = getFrameImage(frame)
  const brandName = getName(frame.brand)
  const categoryName = getName(frame.category)
  const title = frame.name ?? frame.model ?? ''

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-teal-800/30 hover:shadow-lg">
      <div className="relative flex h-56 items-center justify-center overflow-hidden border-b border-stone-100 bg-gradient-to-b from-white via-stone-50/60 to-stone-100/70 p-5">
        {frame.gender && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600 shadow-sm ring-1 ring-stone-200/80">
            {frame.gender}
          </span>
        )}

        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(frame.id)}
            aria-label={isWishlisted ? 'Ukloni iz liste želja' : 'Dodaj u listu želja'}
            className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm backdrop-blur-sm transition ${
              isWishlisted
                ? 'border-teal-900 bg-teal-900 text-white'
                : 'border-stone-200/90 bg-white/90 text-slate-700 hover:border-teal-800 hover:text-teal-900'
            }`}
          >
            {isWishlisted ? 'Sačuvano ♥' : 'Lista želja ♡'}
          </button>
        )}

        {imageSrc ? (
          <img
            src={imageSrc}
            alt={`${brandName} ${title}`.trim()}
            className="max-h-full max-w-full object-contain mix-blend-multiply transition duration-300 group-hover:scale-105"
          />
        ) : (
          <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
            {brandName || 'Oftalmos'}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-800">
              {brandName || 'Kolekcija'}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              ★ {ratingAvg}
              <span className="font-normal text-amber-700/80">({reviewsCount})</span>
            </span>
          </div>

          <h3 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">{title}</h3>

          <p className="mt-1 line-clamp-1 text-xs text-slate-500">
            {[categoryName, frame.shape, frame.material, frame.color]
              .filter(Boolean)
              .join(' · ')}
          </p>

          {frame.description && (
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
              {frame.description}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-3.5">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-stone-400">
              Cena okvira
            </p>
            <p className="text-sm font-bold text-slate-900">
              {Number(frame.price_from).toLocaleString('sr-RS')} –{' '}
              {Number(frame.price_to).toLocaleString('sr-RS')} RSD
            </p>
          </div>
          {onSelect && (
            <Button
              type="button"
              variant="outline"
              className="px-4 py-1.5 text-xs"
              onClick={() => onSelect(frame)}
            >
              Detalji
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export default FrameCard