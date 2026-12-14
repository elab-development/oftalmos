import type { Frame } from '../types/models'

interface FrameCardProps {
  frame: Frame
  onSelect?: (frame: Frame) => void
}

const genderLabels: Record<string, string> = {
  male: 'Muški',
  female: 'Ženski',
  unisex: 'Uniseks',
}

export function FrameCard({ frame, onSelect }: FrameCardProps) {
  const formatPrice = (value: string | number) => {
    const num = Number(value)
    if (Number.isNaN(num)) return String(value)
    return num.toLocaleString('sr-RS')
  }

  return (
    <div
      onClick={() => onSelect?.(frame)}
      className={`flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md ${
        onSelect ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex h-48 w-full items-center justify-center bg-slate-100">
        {frame.image_url ? (
          <img
            src={frame.image_url}
            alt={`${frame.brand} ${frame.model}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-sm text-slate-400">Nema fotografije</span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-teal-700">
              {frame.brand}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
              {genderLabels[frame.gender] ?? frame.gender}
            </span>
          </div>

          <h3 className="text-base font-semibold text-slate-900">{frame.model}</h3>

          <p className="mt-1 text-xs text-slate-500">
            {frame.material} · {frame.frame_type}
          </p>

          {frame.description && (
            <p className="mt-2 line-clamp-2 text-sm text-slate-600">{frame.description}</p>
          )}
        </div>

        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="text-sm font-semibold text-slate-800">
            Cena: od {formatPrice(frame.price_from)} do {formatPrice(frame.price_to)} RSD
          </p>
        </div>
      </div>
    </div>
  )
}