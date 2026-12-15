import api from '../api/axios'
import { Button } from './Button'
import type { Frame } from '../types/models'

interface FrameCardProps {
  frame: Frame
  onSelect?: (frame: Frame) => void
}

const API_BASE = (api.defaults.baseURL || 'http://localhost:8000/api').replace(/\/api\/?$/, '')

function getFrameImage(frame: Frame): string | null {
  const raw = frame.image_url || frame.image_path
  if (!raw) return null
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/')) {
    return raw
  }
  return `${API_BASE}/storage/${raw.replace(/^storage\//, '')}`
}

export function FrameCard({ frame, onSelect }: FrameCardProps) {
  const imageSrc = getFrameImage(frame)

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex h-52 items-center justify-center bg-slate-50 p-4">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={`${frame.brand?.name ?? ''} ${frame.name}`.trim()}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {frame.brand?.name || 'Oftalmos'}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            {frame.brand?.name || 'Kolekcija'}
          </p>
          <h3 className="mt-1 text-lg font-bold text-slate-900">{frame.name}</h3>
          <p className="mt-1 text-xs text-slate-500">
            {[frame.category?.name, frame.shape, frame.material, frame.color]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {frame.description && (
            <p className="mt-2 line-clamp-2 text-sm text-slate-600">{frame.description}</p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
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