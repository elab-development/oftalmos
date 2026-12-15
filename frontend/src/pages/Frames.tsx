import { useEffect, useMemo, useState } from 'react'
import api from '../api/axios'
import { FrameCard } from '../components/FrameCard'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import type { Frame } from '../types/models'

export function Frames() {
  const [frames, setFrames] = useState<Frame[]>([])
  const [search, setSearch] = useState('')
  const [gender, setGender] = useState('')
  const [frameType, setFrameType] = useState('')
  const [selectedFrame, setSelectedFrame] = useState<Frame | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/frames')
      .then((res) => {
        const list: Frame[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setFrames(list.filter((item) => item.is_active !== false))
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati katalog okvira.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const frameTypes = useMemo(() => {
    const unique = new Set<string>()
    frames.forEach((f) => {
      if (f.frame_type) unique.add(f.frame_type)
    })
    return Array.from(unique)
  }, [frames])

  const filtered = frames.filter((frame) => {
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      frame.brand.toLowerCase().includes(q) ||
      frame.model.toLowerCase().includes(q) ||
      frame.material.toLowerCase().includes(q)

    const matchesGender = !gender || frame.gender === gender
    const matchesType = !frameType || frame.frame_type === frameType

    return matchesSearch && matchesGender && matchesType
  })

  const formatPrice = (value: string | number) => {
    const num = Number(value)
    if (Number.isNaN(num)) return String(value)
    return num.toLocaleString('sr-RS')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Katalog okvira</h1>
        <p className="mt-1 text-sm text-slate-600">
          Filtrirajte modele po nazivu, brendu, polu ili tipu okvira.
        </p>
      </div>

      <div className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <Input
          label="Pretraga"
          placeholder="Brend, model ili materijal..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-gender" className="text-sm font-medium text-slate-700">
            Pol
          </label>
          <select
            id="filter-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="">Svi polovi</option>
            <option value="unisex">Uniseks</option>
            <option value="male">Muški</option>
            <option value="female">Ženski</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-type" className="text-sm font-medium text-slate-700">
            Tip okvira
          </label>
          <select
            id="filter-type"
            value={frameType}
            onChange={(e) => setFrameType(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="">Svi tipovi</option>
            {frameTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje okvira...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && filtered.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Nema okvira koji odgovaraju izabranim filterima.
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((frame) => (
            <FrameCard key={frame.id} frame={frame} onSelect={(item) => setSelectedFrame(item)} />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedFrame)}
        title={selectedFrame ? `${selectedFrame.brand} — ${selectedFrame.model}` : ''}
        onClose={() => setSelectedFrame(null)}
      >
        {selectedFrame && (
          <div className="space-y-3 text-sm text-slate-700">
            {selectedFrame.image_url && (
              <img
                src={selectedFrame.image_url}
                alt={`${selectedFrame.brand} ${selectedFrame.model}`}
                className="h-52 w-full rounded-lg object-cover"
              />
            )}
            <p>
              <span className="font-semibold">Materijal:</span> {selectedFrame.material}
            </p>
            <p>
              <span className="font-semibold">Tip okvira:</span> {selectedFrame.frame_type}
            </p>
            <p>
              <span className="font-semibold">Pol:</span> {selectedFrame.gender}
            </p>
            <p>
              <span className="font-semibold">Raspon cene:</span> od{' '}
              {formatPrice(selectedFrame.price_from)} do {formatPrice(selectedFrame.price_to)} RSD
            </p>
            {selectedFrame.description && (
              <p className="pt-1 text-slate-600">{selectedFrame.description}</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Frames