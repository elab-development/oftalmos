import api from '../api/axios'
import { Button } from './Button'
import type { Brand, Category, Frame } from '../types/models'

interface FrameCardProps {
  frame: Frame
  onSelect?: (frame: Frame) => void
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

function getFrameImage(frame: Frame): string | null {
  const raw = frame.image_url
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

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative flex h-52 items-center justify-center bg-stone-50 p-4">
        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(frame.id)}
            className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
              isWishlisted
                ? 'border-teal-900 bg-teal-900 text-white'
                : 'border-stone-200 bg-white/90 text-slate-700 hover:border-teal-800 hover:text-teal-900'
            }`}
          >
            {isWishlisted ? 'Sačuvano ♥' : 'Lista želja ♡'}
          </button>
        )}

        {imageSrc ? (
          <img
            src={imageSrc}
            alt={`${brandName} ${frame.name}`.trim()}
            className="max-h-full max-w-full object-contain"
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
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
              {brandName || 'Kolekcija'}
            </p>
            <span className="text-xs font-medium text-amber-700">
              ★ {ratingAvg} ({reviewsCount})
            </span>
          </div>

          <h3 className="mt-1 text-lg font-bold text-slate-900">{frame.name}</h3>
          <p className="mt-1 text-xs text-slate-500">
            {[categoryName, frame.shape, frame.material, frame.color]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {frame.description && (
            <p className="mt-2 line-clamp-2 text-sm text-slate-600">{frame.description}</p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
          <span className="text-sm font-bold text-slate-900">
            {Number(frame.price_from).toLocaleString('sr-RS')} –{' '}
            {Number(frame.price_to).toLocaleString('sr-RS')} RSD
          </span>
          {onSelect && (
            <Button type="button" variant="outline" onClick={() => onSelect(frame)}>
              Detalji
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export default FrameCard