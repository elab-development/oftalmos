import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import type { Subscriber } from '../types/models'
import { AUDIENCES, formatDay, getError } from '../utils'
import { Button } from './Button'
import { ConfirmModal } from './ConfirmModal'
import { DataTable, type Column } from './DataTable'
import { Input } from './Input'

const TEMPLATES: Record<string, { subject: string; text: string }> = {
  mladi: {
    subject: 'Novi okviri u katalogu',
    text: 'Zdravo!\n\nPogledajte okvire iz naše ponude i sačuvajte omiljene modele u listi želja. Okvire možete probati u našoj radnji.\n\nPratite nas i na Instagramu: @oftalmos_paracin',
  },
  roditelji: {
    subject: 'Kontrola vida i dečiji okviri',
    text: 'Poštovani roditelji,\n\nRedovna kontrola vida je važna za decu školskog uzrasta. Termin možete zakazati preko sajta, a u katalogu imamo i dečije okvire.\n\nVidimo se u ordinaciji!',
  },
  stariji: {
    subject: 'Vreme je za kontrolu vida',
    text: 'Poštovani,\n\nPodsećamo vas da je dobro da vid proverite jednom godišnje. Pregled možete zakazati preko sajta ili u ordinaciji, radnim danima od 08:00 do 13:00.\n\nPonesite stare naočare i ranije nalaze.',
  },
}

export function NewsletterPanel() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [audience, setAudience] = useState('mladi')
  const [subject, setSubject] = useState(TEMPLATES.mladi.subject)
  const [text, setText] = useState(TEMPLATES.mladi.text)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadSubscribers = () =>
    api
      .get('/newsletter')
      .then((res) => setSubscribers(res.data))
      .catch((err) => setError(getError(err, 'Nije moguće učitati prijavljene.')))

  useEffect(() => {
    loadSubscribers()
  }, [])

  const group = subscribers.filter((s) => s.audience === audience)

  const changeAudience = (value: string) => {
    setAudience(value)
    setSubject(TEMPLATES[value].subject)
    setText(TEMPLATES[value].text)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setShowConfirm(true)
  }

  const sendNewsletter = async () => {
    setShowConfirm(false)
    setError('')
    setMessage('')
    try {
      const res = await api.post('/newsletter/send', { audience, subject, text })
      setMessage(res.data.message)
    } catch (err) {
      setError(getError(err, 'Slanje nije uspelo.'))
    }
  }

  const removeSubscriber = async (id: number) => {
    setError('')
    setMessage('')
    try {
      const res = await api.delete(`/newsletter/${id}`)
      setMessage(res.data.message)
      await loadSubscribers()
    } catch (err) {
      setError(getError(err, 'Brisanje nije uspelo.'))
    }
  }

  const columns: Column<Subscriber>[] = [
    { header: 'E-mail', render: (item) => item.email },
    { header: 'Datum prijave', render: (item) => formatDay(item.created_at) },
    {
      header: 'Akcija',
      render: (item) => (
        <Button variant="danger" onClick={() => removeSubscriber(item.id)}>
          Odjavi
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {Object.entries(AUDIENCES).map(([value, label]) => (
          <Button
            key={value}
            variant={audience === value ? 'primary' : 'outline'}
            onClick={() => changeAudience(value)}
          >
            {label} ({subscribers.filter((s) => s.audience === value).length})
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">Poruka za grupu: {AUDIENCES[audience]}</h2>
          <Input label="Naslov" name="subject" required value={subject} onChange={(e) => setSubject(e.target.value)} />
          <div>
            <label htmlFor="newsletter-text" className="mb-1 block text-sm font-medium text-slate-700">
              Tekst
            </label>
            <textarea
              id="newsletter-text"
              required
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <Button type="submit" disabled={group.length === 0}>
            Pošalji newsletter
          </Button>
        </form>

        <DataTable
          columns={columns}
          data={group}
          keyExtractor={(item) => item.id}
          emptyMessage="Nema prijavljenih u ovoj grupi."
        />
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        text={`Da li želite da pošaljete newsletter? Broj primalaca: ${group.length}`}
        onConfirm={sendNewsletter}
        onClose={() => setShowConfirm(false)}
      />
    </div>
  )
}
