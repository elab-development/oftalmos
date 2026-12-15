import { useEffect, useState } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Modal } from '../components/Modal'
import type { Examination } from '../types/models'

export function MyExaminations() {
  const [examinations, setExaminations] = useState<Examination[]>([])
  const [selected, setSelected] = useState<Examination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/examinations')
      .then((res) => {
        const list: Examination[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setExaminations(list)
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati nalaze.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const columns: Column<Examination>[] = [
    {
      header: 'Datum pregleda',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.appointment?.appointment_date || `#${item.appointment_id}`}
        </span>
      ),
    },
    {
      header: 'Lekar',
      render: (item) =>
        item.doctor
          ? `Dr ${item.doctor.first_name} ${item.doctor.last_name}`
          : item.appointment?.doctor
            ? `Dr ${item.appointment.doctor.first_name} ${item.appointment.doctor.last_name}`
            : '—',
    },
    {
      header: 'Dijagnoza',
      render: (item) => item.diagnosis || '—',
    },
    {
      header: 'Detalji',
      render: (item) => (
        <Button variant="outline" onClick={() => setSelected(item)}>
          Pregled nalaza
        </Button>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Moji nalazi</h1>
        <p className="mt-1 text-sm text-slate-600">
          Istorija obavljenih oftalmoloških pregleda, dioptrije i preporuka lekara.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje nalaza...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <DataTable
          columns={columns}
          data={examinations}
          keyExtractor={(item) => item.id}
          emptyMessage="Još uvek nemate evidentiranih nalaza."
        />
      )}

      <Modal
        isOpen={Boolean(selected)}
        title="Detalji oftalmološkog nalaza"
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-3 text-sm text-slate-700">
            <p>
              <span className="font-semibold">Dijagnoza:</span> {selected.diagnosis || '—'}
            </p>
            <div className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
              <p>
                <span className="font-semibold">Levo oko (OS):</span>{' '}
                {selected.left_eye_sphere ?? '—'} / {selected.left_eye_cylinder ?? '—'} (osa:{' '}
                {selected.left_eye_axis ?? '—'})
              </p>
              <p>
                <span className="font-semibold">Desno oko (OD):</span>{' '}
                {selected.right_eye_sphere ?? '—'} / {selected.right_eye_cylinder ?? '—'} (osa:{' '}
                {selected.right_eye_axis ?? '—'})
              </p>
            </div>
            {selected.pupillary_distance && (
              <p>
                <span className="font-semibold">Razmak zenica (PD):</span>{' '}
                {selected.pupillary_distance}
              </p>
            )}
            {selected.recommendations && (
              <p>
                <span className="font-semibold">Preporuka / terapija:</span>{' '}
                {selected.recommendations}
              </p>
            )}
            {selected.recommended_frame_type && (
              <p>
                <span className="font-semibold">Preporučeni tip okvira:</span>{' '}
                {selected.recommended_frame_type}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default MyExaminations