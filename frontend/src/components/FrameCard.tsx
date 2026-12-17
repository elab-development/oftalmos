import type { Frame } from '../types/models'

interface FrameCardProps {
  frame: Frame
  onSelect?: (frame: Frame) => void
}

export function FrameCard({ frame, onSelect }: FrameCardProps) {
  const formatPrice = (price: string | number) => {
    const num = Number(price)
    if (Number.isNaN(num)) return String(price)
    return num.toLocaleString('sr-RS')
  }

  const genderLabel = (gender: string) => {
    const map: Record<string, string> = {
      male: 'Muški',
      female: 'Ženski',
      unisex: 'Uniseks',
    }
    return map[gender] ?? gender
  }

  const brandName =
    typeof frame.brand === 'object' && frame.brand !== null
      ? (frame.brand as { name?: string }).name ?? 'Oftalmos'
      : frame.brand || 'Oftalmos'

  const categoryName =
    typeof (frame as { category?: unknown }).category === 'object' &&
    (frame as { category?: { name?: string } }).category !== null
      ? (frame as { category?: { name?: string } }).category?.name
      : undefined

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md">
      <div>
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-stone-100 via-stone-50 to-amber-50/40">
          {frame.image_url ? (
            <img
              src={frame.image_url}
              alt={`${brandName} ${frame.model}`}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-5 text-center">
              <span className="rounded-full border border-stone-200/90 bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal-900">
                Studio slot • {frame.frame_type || 'Okvir'}
              </span>
              <p className="mt-3 text-base font-medium tracking-tight text-slate-800">
                {frame.model}
              </p>
              <p className="mt-1 text-xs text-stone-500">
                {frame.material || 'Premijum izrada'} • {genderLabel(frame.gender)}
              </p>
            </div>
          )}

          <div className="absolute left-3.5 top-3.5 flex items-center gap-1.5">
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-slate-800 shadow-2xs backdrop-blur-xs">
              {genderLabel(frame.gender)}
            </span>
            {categoryName && (
              <span className="rounded-full bg-teal-900/90 px-2.5 py-1 text-[11px] font-medium text-white">
                {categoryName}
              </span>
            )}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-900">
              {brandName}
            </span>
            <span className="text-xs font-medium text-stone-500">{frame.frame_type}</span>
          </div>

          <h3 className="mt-1.5 text-lg font-semibold tracking-tight text-slate-900">
            {frame.model}
          </h3>

          <p className="mt-1 text-xs text-stone-500">Materijal: {frame.material}</p>

          {frame.description && (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
              {frame.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-stone-100 bg-stone-50/50 px-5 py-3.5">
        <div>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
            Raspon cene
          </span>
          <span className="text-sm font-semibold text-slate-900">
            {formatPrice(frame.price_from)} – {formatPrice(frame.price_to)} RSD
          </span>
        </div>

        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(frame)}
            className="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-teal-900 hover:bg-teal-900 hover:text-white"
          >
            Detalji
          </button>
        )}
      </div>
    </article>
  )
}