import { Link } from 'react-router-dom'
import { usePageTitle } from '../usePageTitle'

export function Contact() {
  usePageTitle('Kontakt i lokacija', 'Oftalmos, Vojvode Bojovića 16, Paraćin. Radno vreme od ponedeljka do petka od 08:00 do 13:00.')
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold text-slate-900">Kontakt i lokacija</h1>
      <p className="mt-2 text-slate-600">Posetite nas u ordinaciji i optici u Paraćinu.</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
          <div>
            <h2 className="font-semibold text-slate-900">Adresa</h2>
            <p className="text-slate-600">Vojvode Bojovića 16, Paraćin</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Telefon</h2>
            <a href="tel:+381646717092" className="text-teal-900 hover:underline">
              064 671 7092
            </a>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Radno vreme</h2>
            <p className="text-slate-600">Ponedeljak – petak: 08:00 – 13:00</p>
            <p className="text-slate-600">Subota i nedelja: zatvoreno</p>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Instagram</h2>
            <a
              href="https://www.instagram.com/oftalmos_paracin/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-teal-900 hover:underline"
            >
              @oftalmos_paracin
            </a>
          </div>
          <Link
            to="/zakazivanje"
            className="inline-block rounded-full bg-teal-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800"
          >
            Zakaži pregled
          </Link>
        </div>

        <iframe
          title="Mapa"
          src="https://www.google.com/maps?q=Vojvode%20Bojovi%C4%87a%2016%2C%20Para%C4%87in&output=embed"
          className="h-96 w-full rounded-2xl border border-stone-200"
          loading="lazy"
        />
      </div>
    </div>
  )
}
