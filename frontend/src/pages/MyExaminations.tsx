import { Link } from 'react-router-dom'

export function MyExaminations() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Istorija termina</h1>
        <p className="mt-2 text-sm text-slate-600">
          Pregled vaših zakazanih i završenih pregleda dostupan je na stranici „Moji termini”.
        </p>
        <div className="mt-6">
          <Link
            to="/moji-termini"
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
          >
            Idi na Moje termine
          </Link>
        </div>
      </div>
    </div>
  )
}

export default MyExaminations