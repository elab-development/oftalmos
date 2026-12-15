import { useEffect, useMemo, useState } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment, Examination } from '../types/models'

interface PatientSummary {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string | null
}

export function PatientRecord() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [examinations, setExaminations] = useState<Examination[]>([])
  const [search, setSearch] = useState('')
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null)
  const [selectedExam, setSelectedExam] = useState<Examination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([api.get('/appointments'), api.get('/examinations')])
      .then(([appRes, examRes]) => {
        const appList: Appointment[] = Array.isArray(appRes.data)
          ? appRes.data
          : appRes.data.data ?? []
        const examList: Examination[] = Array.isArray(examRes.data)
          ? examRes.data
          : examRes.data.data ?? []

        setAppointments(appList)
        setExaminations(examList)
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati kartone pacijenata.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  const patients = useMemo<PatientSummary[]>(() => {
    const map = new Map<number, PatientSummary>()

    appointments.forEach((app) => {
      if (app.patient) {
        map.set(app.patient.id, {
          id: app.patient.id,
          first_name: app.patient.first_name,
          last_name: app.patient.last_name,
          email: app.patient.email,
          phone: app.patient.phone,
        })
      } else if (app.patient_id && !map.has(app.patient_id)) {
        map.set(app.patient_id, {
          id: app.patient_id,
          first_name: 'Pacijent',
          last_name: `#${app.patient_id}`,
          email: '',
        })
      }
    })

    examinations.forEach((exam) => {
      if (exam.patient) {
        map.set(exam.patient.id, {
          id: exam.patient.id,
          first_name: exam.patient.first_name,
          last_name: exam.patient.last_name,
          email: exam.patient.email,
        })
      } else if (exam.patient_id && !map.has(exam.patient_id)) {
        map.set(exam.patient_id, {
          id: exam.patient_id,
          first_name: 'Pacijent',
          last_name: `#${exam.patient_id}`,
          email: '',
        })
      }
    })

    return Array.from(map.values()).sort((a, b) =>
      `${a.last_name} ${a.first_name}`.localeCompare(`${b.last_name} ${b.first_name}`, 'sr')
    )
  }, [appointments, examinations])

  const filteredPatients = patients.filter((p) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      p.first_name.toLowerCase().includes(q) ||
      p.last_name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      String(p.id).includes(q)
    )
  })

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) ?? null,
    [patients, selectedPatientId]
  )

  const patientAppointments = useMemo(
    () => appointments.filter((a) => a.patient_id === selectedPatientId),
    [appointments, selectedPatientId]
  )

  const patientExaminations = useMemo(
    () => examinations.filter((e) => e.patient_id === selectedPatientId),
    [examinations, selectedPatientId]
  )

  const appointmentColumns: Column<Appointment>[] = [
    {
      header: 'Datum i vreme',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.appointment_date} {item.appointment_time}
        </span>
      ),
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name || `#${item.service_id}`,
    },
    {
      header: 'Lekar',
      render: (item) =>
        item.doctor
          ? `Dr ${item.doctor.first_name} ${item.doctor.last_name}`
          : `#${item.doctor_id}`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
  ]

  const examinationColumns: Column<Examination>[] = [
    {
      header: 'Termin',
      render: (item) =>
        item.appointment?.appointment_date || `Pregled #${item.appointment_id}`,
    },
    {
      header: 'Lekar',
      render: (item) =>
        item.doctor
          ? `Dr ${item.doctor.first_name} ${item.doctor.last_name}`
          : `#${item.doctor_id}`,
    },
    {
      header: 'Dijagnoza',
      render: (item) => item.diagnosis || '—',
    },
    {
      header: 'Nalaz',
      render: (item) => (
        <Button variant="outline" onClick={() => setSelectedExam(item)}>
          Detalji
        </Button>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Kartoni pacijenata</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pretražite pacijenta i pregledajte istoriju njegovih termina i oftalmoloških nalaza.
        </p>
      </div>

      {loading && <p className="text-sm text-slate-500">Učitavanje podataka...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-1">
            <Input
              label="Pretraga pacijenata"
              placeholder="Ime, prezime ili e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="mt-4 max-h-[480px] space-y-2 overflow-y-auto">
              {filteredPatients.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Nema pronađenih pacijenata.
                </p>
              ) : (
                filteredPatients.map((patient) => {
                  const isSelected = patient.id === selectedPatientId
                  return (
                    <button
                      key={patient.id}
                      type="button"
                      onClick={() => setSelectedPatientId(patient.id)}
                      className={`w-full rounded-lg border p-3 text-left transition ${
                        isSelected
                          ? 'border-teal-700 bg-teal-50'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p className="font-semibold text-slate-900">
                        {patient.first_name} {patient.last_name}
                      </p>
                      {patient.email && (
                        <p className="text-xs text-slate-500">{patient.email}</p>
                      )}
                      {patient.phone && (
                        <p className="text-xs text-slate-500">Tel: {patient.phone}</p>
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-2">
            {!selectedPatient ? (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-sm">
                Izaberite pacijenta sa leve strane da biste videli karton, termine i nalaze.
              </div>
            ) : (
              <>
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-lg font-semibold text-slate-900">
                    {selectedPatient.first_name} {selectedPatient.last_name}
                  </h2>
                  <div className="mt-1 flex flex-wrap gap-4 text-xs text-slate-600">
                    <span>ID: #{selectedPatient.id}</span>
                    {selectedPatient.email && <span>E-mail: {selectedPatient.email}</span>}
                    {selectedPatient.phone && <span>Telefon: {selectedPatient.phone}</span>}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-slate-900">Istorija termina</h3>
                  <DataTable
                    columns={appointmentColumns}
                    data={patientAppointments}
                    keyExtractor={(item) => item.id}
                    emptyMessage="Pacijent nema evidentiranih termina."
                  />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    Ofalmološki nalazi
                  </h3>
                  <DataTable
                    columns={examinationColumns}
                    data={patientExaminations}
                    keyExtractor={(item) => item.id}
                    emptyMessage="Pacijent nema sačuvanih nalaza."
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedExam)}
        title="Detalji oftalmološkog nalaza"
        onClose={() => setSelectedExam(null)}
      >
        {selectedExam && (
          <div className="space-y-3 text-sm text-slate-700">
            <p>
              <span className="font-semibold">Dijagnoza:</span> {selectedExam.diagnosis || '—'}
            </p>
            <div className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-2">
              <p>
                <span className="font-semibold">Levo oko (OS):</span>{' '}
                {selectedExam.left_eye_sphere ?? '—'} / {selectedExam.left_eye_cylinder ?? '—'}{' '}
                (osa: {selectedExam.left_eye_axis ?? '—'})
              </p>
              <p>
                <span className="font-semibold">Desno oko (OD):</span>{' '}
                {selectedExam.right_eye_sphere ?? '—'} / {selectedExam.right_eye_cylinder ?? '—'}{' '}
                (osa: {selectedExam.right_eye_axis ?? '—'})
              </p>
            </div>
            {selectedExam.pupillary_distance && (
              <p>
                <span className="font-semibold">Razmak zenica (PD):</span>{' '}
                {selectedExam.pupillary_distance}
              </p>
            )}
            {selectedExam.recommendations && (
              <p>
                <span className="font-semibold">Preporuka / terapija:</span>{' '}
                {selectedExam.recommendations}
              </p>
            )}
            {selectedExam.recommended_frame_type && (
              <p>
                <span className="font-semibold">Preporučeni tip okvira:</span>{' '}
                {selectedExam.recommended_frame_type}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default PatientRecord