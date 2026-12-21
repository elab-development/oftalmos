import { useState, type FormEvent } from 'react'
import { Button } from './Button'

interface FollowUp {
  question: string
  answer: string
}

interface TopicItem {
  id: string
  topic: string
  question: string
  answer: string
  followUps: FollowUp[]
}

interface ChatMessage {
  id: string
  sender: 'bot' | 'user'
  text: string
  followUps?: FollowUp[]
}

const CHAT_TOPICS: TopicItem[] = [
  {
    id: 'eye-exam',
    topic: 'Kompletni pregled',
    question: 'Šta obuhvata kompletan oftalmološki pregled i koliko traje?',
    answer:
      'Kompletan pregled obuhvata proveru oštrine vida, određivanje dioptrije i detaljniji oftalmološki pregled oka, i obično traje oko 45 minuta.',
    followUps: [
      {
        question: 'Da li je kompletan pregled dobar ako dugo nisam proveravao/la vid?',
        answer:
          'Da, kompletan pregled se najčešće i preporučuje kada duže vreme niste radili pregled ili primećujete zamagljenje, zamor očiju ili glavobolje.',
      },
      {
        question: 'Treba li nešto da ponesem sa sobom na pregled?',
        answer:
          'Ponesite stare naočare ili kontaktna sočiva ako ih koristite, kao i eventualne ranije izveštaje ili nalaz dioptrije.',
      },
      {
        question: 'Hoću li moći odmah da vozim posle kompletnog pregleda?',
        answer:
          'Ako je na pregledu potrebno širenje zenica kapima, vid može biti privremeno zamućen ili osetljiv na svetlo, pa je bolje da ne vozite odmah po završetku.',
      },
    ],
  },
  {
    id: 'diopter-checkup',
    topic: 'Dioptrija i kontrola',
    question: 'Koji pregled treba da izaberem za određivanje dioptrije ili kontrolu?',
    answer:
      'Za proveru i određivanje dioptrije ili kraći kontrolni pregled postoje posebne usluge koje su kraće (obično oko 10 minuta) i povoljnije od kompletnog pregleda.',
    followUps: [
      {
        question: 'Po čemu se razlikuju kontrolni pregled i određivanje dioptrije?',
        answer:
          'Određivanje dioptrije je fokusirano na tačnu korekciju za naočare, dok se kontrolni pregled koristi za praćenje postojećeg stanja ili ranije preporučene terapije/korekcije.',
      },
      {
        question: 'Koliko često treba raditi kontrolu vida?',
        answer:
          'Uobičajeno na godinu dana ili češće ako to preporuči lekar ili ako primetite promenu oštrine vida.',
      },
      {
        question: 'Mogu li posle određivanja dioptrije odmah da izaberem okvir?',
        answer:
          'Da, na stranici Okviri možete unapred pogledati modele, brendove i okvirne cene, a okvir probati i kupiti u našoj radnji.',
      },
    ],
  },
  {
    id: 'how-to-book',
    topic: 'Kako zakazati',
    question: 'Kako mogu da zakažem termin online i šta mi je potrebno?',
    answer:
      'Za online zakazivanje potrebno je da imate nalog na portalu (registracija i prijava), zatim odete na stranicu Zakaži pregled, izaberete uslugu, datum i jedan od ponuđenih slobodnih termina.',
    followUps: [
      {
        question: 'Zašto ne vidim određeni sat kao slobodan termin?',
        answer:
          'Sistem prikazuje samo slobodne termine za izabrani datum i uslugu, u skladu sa radnim vremenom ordinacije (ponedeljak–petak, 08:00–13:00) i već zauzetim terminima.',
      },
      {
        question: 'Mogu li da zakažem termin za mamu, tatu ili baku/deku?',
        answer:
          'Možete zakazati preko naloga i upisati korisne napomene o terminu, a u ordinaciji se evidentiraju i telefonski termini kada je pacijentima tako lakše.',
      },
      {
        question: 'Kako da proverim da li mi je termin uspešno zakazan?',
        answer:
          'Nakon zakazivanja termin možete videti na stranici Moji termini zajedno sa datumom, vremenom i trenutnim statusom.',
      },
    ],
  },
  {
    id: 'cancel-reschedule',
    topic: 'Otkazivanje i izmena',
    question: 'Do kada mogu da otkažem zakazani termin ako iskrsne obaveza?',
    answer:
      'Zakazani termin možete otkazati najkasnije 24 sata pre početka pregleda direktno u sekciji Moji termini.',
    followUps: [
      {
        question: 'Šta ako je ostalo manje od 24 sata do termina?',
        answer:
          'Otkazivanje je predviđeno do 24 sata unapred — ako imate hitnu prepreku bliže terminu, najbolje je da što pre pozovete ordinaciju na 064 671 7092.',
      },
      {
        question: 'Kako da zakažem novi termin nakon što otkažem stari?',
        answer:
          'Jednostavno ponovo otvorite stranicu Zakaži pregled, izaberite uslugu i novi slobodan datum i vreme.',
      },
      {
        question: 'Da li otkazani termin ostaje vidljiv u mojoj listi?',
        answer:
          'Da, u pregledu vaših termina možete videti status termina (na čekanju, potvrđen, odbijen, završen ili otkazan).',
      },
    ],
  },
  {
    id: 'prices-frames',
    topic: 'Cene i okviri',
    question: 'Koliko koštaju pregledi i kako se kreću cene okvira?',
    answer:
      'Tačne cene pregleda i trajanje u minutima prikazani su na stranici Usluge, dok je kod okvira u katalogu prikazan cenovni raspon od–do. Sajt je katalog, a okviri se kupuju u našoj radnji.',
    followUps: [
      {
        question: 'Zašto kod okvira piše raspon cene od–do, a ne jedna fiksna cena?',
        answer:
          'Zato što konačna cena zavisi od izbora modela, opcija stakala i dodatnih stavki, pa raspon daje realan okvir već pri pretrazi.',
      },
      {
        question: 'Da li postoje posebne kategorije okvira, na primer za decu?',
        answer:
          'Da, u ponudi i katalogu postoje različite kategorije (poput dečijih okvira, okvira za odrasle, običnih i clip-on okvira) i više brendova.',
      },
      {
        question: 'Mogu li da filtriram okvire po brendu, kategoriji ili ceni?',
        answer:
          'Da, na stranici Okviri možete pretraživati modele, filtrirati ih po kategoriji, brendu, polu, obliku i ceni i sačuvati u listu želja.',
      },
    ],
  },
  {
    id: 'working-hours-clinic',
    topic: 'Ordinacija i radno vreme',
    question: 'Kada ordinacija radi i gde se nalazi u Paraćinu?',
    answer:
      'Ordinacija Oftalmos se nalazi u ulici Vojvode Bojovića 16 u Paraćinu i radi od ponedeljka do petka od 08:00 do 13:00.',
    followUps: [
      {
        question: 'Da li ordinacija radi vikendom?',
        answer:
          'Vikendom ordinacija ne radi po redovnom rasporedu — pregledi se zakazuju radnim danima od ponedeljka do petka između 08:00 i 13:00.',
      },
      {
        question: 'Da li moram da budem ulogovan/a da bih pogledao/la usluge i okvire?',
        answer:
          'Ne, početna stranica, usluge i katalog okvira su otvoreni za pregled, dok je prijava potrebna za zakazivanje, profil i radne/admin uloge.',
      },
      {
        question: 'Gde mogu da vidim aktuelne objave i novosti ordinacije?',
        answer:
          'U futeru sajta nalaze se linkovi ka društvenim mrežama (uključujući Instagram @oftalmos_paracin) i prijava na newsletter.',
      },
    ],
  },
]

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [inputText, setInputText] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Zdravo! Kako mogu da vam pomognem oko pregleda, dioptrije, zakazivanja termina ili izbora okvira u ordinaciji Oftalmos?',
    },
  ])

  const appendTopicResponse = (userQuestion: string, topic: TopicItem) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        text: userQuestion,
      },
      {
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'bot',
        text: topic.answer,
        followUps: topic.followUps,
      },
    ])
  }

  const handleFollowUpClick = (fu: FollowUp) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        text: fu.question,
      },
      {
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'bot',
        text: fu.answer,
      },
    ])
  }

  const handleSend = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = inputText.trim()
    if (!trimmed) return

    const lower = trimmed.toLowerCase()
    const matched =
      CHAT_TOPICS.find((t) => {
        const hay = `${t.topic} ${t.question} ${t.answer}`.toLowerCase()
        return lower
          .split(/\s+/)
          .filter((w) => w.length > 3)
          .some((word) => hay.includes(word))
      })

    setInputText('')

    if (!matched) {
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: 'Nemam odgovor na to pitanje. Izaberite neku od tema iznad ili nas pozovite na 064 671 7092.',
        },
      ])
      return
    }

    appendTopicResponse(trimmed, matched)
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div className="mb-3 flex max-h-[75vh] w-[92vw] max-w-sm flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
          <div className="flex items-center justify-between bg-teal-900 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Oftalmos podrška</p>
              <p className="text-[11px] text-amber-100/90">
                Usluge, dioptrija, zakazivanje i otkazivanje
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full px-2.5 py-1 text-xs font-medium text-white/90 hover:bg-teal-800"
            >
              Zatvori
            </button>
          </div>

          <div className="border-b border-stone-100 bg-stone-50 px-3 py-2">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-500">
              Česta pitanja korisnika
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CHAT_TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => appendTopicResponse(t.question, t)}
                  className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-teal-800 hover:text-teal-900"
                >
                  {t.topic}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-teal-900 text-white'
                      : 'bg-stone-100 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>

                {m.followUps && m.followUps.length > 0 && (
                  <div className="mt-2 flex max-w-[92%] flex-col gap-1.5">
                    <span className="text-[10px] font-medium text-stone-500">
                      Potpitanja:
                    </span>
                    {m.followUps.map((fu, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleFollowUpClick(fu)}
                        className="rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-1.5 text-left text-[11px] font-medium text-teal-950 transition hover:bg-teal-100"
                      >
                        {fu.question}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-2.5"
          >
            <input
              type="text"
              aria-label="Vaše pitanje"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Pitajte za pregled, termin ili cenu..."
              className="flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs text-slate-900 placeholder-stone-400 focus:border-teal-800 focus:outline-none"
            />
            <Button type="submit" variant="primary" className="px-3 py-1.5 text-xs">
              Pošalji
            </Button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full bg-teal-900 px-4 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-teal-800"
      >
        <span>{isOpen ? 'Sakrij čet' : 'Pitaj Oftalmos'}</span>
      </button>
    </div>
  )
}

export default ChatWidget