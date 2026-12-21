import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/axios'
import { Button } from '../components/Button'
import { FrameCard } from '../components/FrameCard'
import { ShareButtons } from '../components/ShareButtons'
import { useAuth } from '../context/AuthContext'
import type { Accessory, Frame } from '../types/models'
import { usePageTitle } from '../usePageTitle'
import { formatPrice, frameUrl, GENDERS, getError, STORAGE_URL } from '../utils'

function getName(value: Frame['brand'] | Frame['category']) {
  if (!value) return ''
  return typeof value === 'string' ? value : value.name
}

export function FrameDetail() {
  const { slug } = useParams()
  const id = parseInt(slug ?? '')
  const { roleName } = useAuth()

  const [frame, setFrame] = useState<Frame | null>(null)
  const [frames, setFrames] = useState<Frame[]>([])
  const [accessories, setAccessories] = useState<Accessory[]>([])
  const [error, setError] = useState('')

  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')

  const title = frame ? `${getName(frame.brand)} ${frame.name}` : 'Okvir'
  usePageTitle(title, `${title} - ${frame?.description ?? 'Okvir za naočare'} Optika Oftalmos, Paraćin.`)

  useEffect(() => {
    setFrame(null)
    setError('')
    setReviewError('')
    setReviewMessage('')
    setComment('')
    window.scrollTo(0, 0)

    Promise.all([api.get(`/frames/${id}`), api.get('/frames'), api.get('/accessories')])
      .then(([frameRes, framesRes, accessoriesRes]) => {
        setFrame(frameRes.data)
        setFrames(framesRes.data)
        setAccessories(accessoriesRes.data)
      })
      .catch(() => setError('Okvir nije pronađen.'))
  }, [id])

  const handleReview = async (e: FormEvent) => {
    e.preventDefault()
    setReviewError('')
    setReviewMessage('')
    try {
      const res = await api.post(`/frames/${id}/reviews`, { rating, comment })
      setReviewMessage(res.data.message)
      setComment('')
      const frameRes = await api.get(`/frames/${id}`)
      setFrame(frameRes.data)
    } catch (err) {
      setReviewError(getError(err, 'Čuvanje recenzije nije uspelo.'))
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h1 className="text-2xl font-semibold text-slate-900">{error}</h1>
        <Link to="/okviri" className="mt-4 inline-block text-teal-900 hover:underline">
          Nazad na katalog
        </Link>
      </div>
    )
  }

  if (!frame) {
    return <p className="min-h-screen px-4 py-16 text-center text-sm text-slate-600">Učitavanje okvira...</p>
  }

  const others = frames.filter(
    (f) => f.id !== frame.id && f.is_available && (f.gender === 'kids') === (frame.gender === 'kids')
  )
  const betterFrame = others
    .filter((f) => Number(f.price_from) > Number(frame.price_from))
    .sort((a, b) => Number(a.price_from) - Number(b.price_from))[0]
  const upgrades = accessories.filter((a) => a.is_upgrade)
  const extras = accessories.filter((a) => !a.is_upgrade)
  const reviews = frame.reviews ?? []

  const accessoryRow = (item: Accessory) => (
    <li key={item.id} className="flex justify-between gap-3 text-sm text-slate-700">
      <span>{item.name}</span>
      <span className="shrink-0 font-medium">{formatPrice(item.price)}</span>
    </li>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link to="/okviri" className="text-sm text-teal-900 hover:underline">
        ← Katalog okvira
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="flex h-80 items-center justify-center rounded-2xl border border-stone-200 bg-white p-6 md:h-[28rem]">
          {frame.image_path && (
            <img
              src={`${STORAGE_URL}/${frame.image_path}`}
              alt={title}
              className="max-h-full max-w-full object-contain"
            />
          )}
        </div>

        <div>
          <p className="text-sm font-semibold text-teal-900">{getName(frame.brand)}</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">{frame.name}</h1>
          {reviews.length > 0 && (
            <p className="mt-1 text-sm text-amber-800">
              ★ {(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)} ({reviews.length})
            </p>
          )}
          <p className="mt-3 text-slate-700">{frame.description}</p>

          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-700">
            <dt className="text-slate-600">Šifra</dt>
            <dd>{frame.model_code}</dd>
            <dt className="text-slate-600">Kategorija</dt>
            <dd>{getName(frame.category)}</dd>
            <dt className="text-slate-600">Pol</dt>
            <dd>{GENDERS[frame.gender]}</dd>
            <dt className="text-slate-600">Oblik</dt>
            <dd>{frame.shape || '—'}</dd>
            <dt className="text-slate-600">Materijal</dt>
            <dd>{frame.material || '—'}</dd>
            <dt className="text-slate-600">Boja</dt>
            <dd>{frame.color || '—'}</dd>
          </dl>

          <p className="mt-5 text-2xl font-bold text-slate-900">od {formatPrice(frame.price_from)}</p>
          <p className="text-sm text-slate-600">
            Raspon cene je do {formatPrice(frame.price_to)}, u zavisnosti od stakala.
          </p>
          <p className={`mt-2 font-semibold ${frame.is_available ? 'text-emerald-700' : 'text-red-700'}`}>
            {frame.is_available ? 'Trenutno u radnji' : 'Trenutno nije u radnji'}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Okvir možete probati i kupiti u našoj radnji.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/zakazivanje"
              className="rounded-lg bg-teal-900 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
            >
              Zakaži pregled
            </Link>
          </div>
          <div className="mt-5">
            <ShareButtons title={title} />
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-teal-200 bg-teal-50 p-5">
          <h2 className="font-semibold text-slate-900">Bolja opcija za vas</h2>
          <ul className="mt-3 space-y-3">
            {betterFrame && (
              <li className="flex items-center justify-between gap-3 text-sm text-slate-700">
                <span>
                  {getName(betterFrame.brand)} {betterFrame.name} (od {formatPrice(betterFrame.price_from)})
                </span>
                <Link to={frameUrl(betterFrame)} className="shrink-0 font-medium text-teal-900 underline">
                  Pogledaj model
                </Link>
              </li>
            )}
            {upgrades.map(accessoryRow)}
          </ul>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Uz ovaj okvir ide i</h2>
          <ul className="mt-3 space-y-3">{extras.map(accessoryRow)}</ul>
        </section>
      </div>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-slate-900">Recenzije kupaca</h2>
        {reviews.length === 0 && <p className="mt-2 text-sm text-slate-600">Još nema recenzija.</p>}
        <div className="mt-3 space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="rounded-xl border border-stone-200 bg-white p-4 text-sm">
              <p className="font-semibold text-slate-900">
                {review.user?.first_name}{' '}
                <span className="text-amber-700">{'★'.repeat(review.rating)}</span>
              </p>
              <p className="mt-1 text-slate-700">{review.comment}</p>
            </div>
          ))}
        </div>

        {roleName === 'PATIENT' ? (
          <form onSubmit={handleReview} className="mt-4 max-w-lg space-y-3">
            <select
              aria-label="Ocena"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  Ocena: {value}
                </option>
              ))}
            </select>
            <textarea
              aria-label="Komentar"
              placeholder="Vaš utisak o okviru"
              required
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
            />
            {reviewError && <p className="text-sm text-red-700">{reviewError}</p>}
            {reviewMessage && <p className="text-sm text-emerald-700">{reviewMessage}</p>}
            <Button type="submit">Sačuvaj recenziju</Button>
          </form>
        ) : (
          !roleName && (
            <p className="mt-4 text-sm text-slate-600">
              <Link
                to="/prijava"
                state={{ from: { pathname: frameUrl(frame) } }}
                className="text-teal-900 underline"
              >
                Prijavite se
              </Link>{' '}
              da biste ostavili recenziju.
            </p>
          )
        )}
      </section>

      {others.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Slični modeli</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.slice(0, 3).map((item) => (
              <FrameCard key={item.id} frame={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
