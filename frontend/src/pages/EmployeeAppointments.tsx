import { useEffect, useState, type FormEvent } from 'react'
import api from '../api/axios'
import { Button } from '../components/Button'
import { DataTable, type Column } from '../components/DataTable'
import { Input } from '../components/Input'
import { Modal } from '../components/Modal'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment, AppointmentStatus } from '../types/models'

export function EmployeeAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [examAppointment, setExamAppointment] = useState<Appointment | null>(null)
  const [diagnosis, setDiagnosis] = useState('')
  const [rightSphere, setRightSphere] = useState('')
  const [rightCylinder, setRightCylinder] = useState('')
  const [rightAxis, setRightAxis] = useState('')
  const [leftSphere, setLeftSphere] = useState('')
  const [leftCylinder, setLeftCylinder] = useState('')
  const [leftAxis, setLeftAxis] = useState('')
  const [pd, setPd] = useState('')
  const [recommendations, setRecommendations] = useState('')
  const [recommendedFrameType, setRecommendedFrameType] = useState('')
  const [savingExam, setSavingExam] = useState(false)

  const fetchAppointments = () => {
    setLoading(true)
    api
      .get('/appointments')
      .then((res) => {
        const list: Appointment[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setAppointments(list)
        setError('')
      })
      .catch(() => {
        setError('Nije moguće učitati termine.')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const handleStatusChange = async (id: number, status: AppointmentStatus) => {
    setMessage('')
    setError('')
    try {
      await api.put(`/appointments/${id}/status`, { status })
      setMessage('Status termina je ažuriran.')
      fetchAppointments()
    } catch {
      setError('Nije moguće promeniti status termina.')
    }
  }

  const openExamModal = (item: Appointment) => {
    setExamAppointment(item)
    setDiagnosis('')
    setRightSphere('')
    setRightCylinder('')
    setRightAxis('')
    setLeftSphere('')
    setLeftCylinder('')
    setLeftAxis('')
    setPd('')
    setRecommendations('')
    setRecommendedFrameType('')
  }

  const handleExamSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!examAppointment) return
    if (!diagnosis.trim()) {
      setError('Dijagnoza je obavezna za kreiranje nalaza.')
      return
    }

    setSavingExam(true)
    setError('')
    setMessage('')
    try {
      await api.post('/examinations', {
        appointment_id: examAppointment.id,
        patient_id: examAppointment.patient_id,
        doctor_id: examAppointment.doctor_id,
        diagnosis: diagnosis.trim(),
        right_eye_sphere: rightSphere.trim() || null,
        right_eye_cylinder: rightCylinder.trim() || null,
        right_eye_axis: rightAxis ? Number(rightAxis) : null,
        left_eye_sphere: leftSphere.trim() || null,
        left_eye_cylinder: leftCylinder.trim() || null,
        left_eye_axis: leftAxis ? Number(leftAxis) : null,
        pupillary_distance: pd.trim() || null,
        recommendations: recommendations.trim() || null,
        recommended_frame_type: recommendedFrameType.trim() || null,
      })
      setExamAppointment(null)
      setMessage('Ofalmološki nalaz je uspešno sačuvan.')
      fetchAppointments()
    } catch {
      setError('Čuvanje nalaza nije uspelo.')
    } finally {
      setSavingExam(false)
    }
  }

  const filtered = appointments.filter((item) => {
    const matchesStatus = !statusFilter || item.status === statusFilter
    const matchesDate = !dateFilter || item.appointment_date === dateFilter
    return matchesStatus && matchesDate
  })

  const columns: Column<Appointment>[] = [
    {
      header: 'Datum i vreme',
      render: (item) => (
        <span className="font-medium text-slate-900">
          {item.appointment_date} {item.appointment_time}
        </span>
      ),
    },
    {
      header: 'Pacijent',
      render: (item) =>
        item.patient
          ? `${item.patient.first_name} ${item.patient.last_name}`
          : `Pacijent #${item.patient_id}`,
    },
    {
      header: 'Lekar',
      render: (item) =>
        item.doctor
          ? `Dr ${item.doctor.first_name} ${item.doctor.last_name}`
          : `Lekar #${item.doctor_id}`,
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name || `Usluga #${item.service_id}`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Akcije',
      render: (item) => (
        <div className="flex flex-wrap gap-2">
          {item.status !== 'completed' && (
            <Button
              variant="outline"
              onClick={() => handleStatusChange(item.id, 'completed')}
            >
              Završi
            </Button>
          )}
          {item.status !== 'cancelled' && (
            <Button
              variant="danger"
              onClick={() => handleStatusChange(item.id, 'cancelled')}
            >
              Otkaži
            </Button>
          )}
          <Button variant="secondary" onClick={() => openExamModal(item)}>
            + Nalaz
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Upravljanje terminima</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pregled svih zakazanih termina, promena statusa i unos oftalmoloških nalaza.
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-4 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="emp-status-filter" className="text-sm font-medium text-slate-700">
            Filter po statusu
          </label>
          <select
            id="emp-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="">Svi statusi</option>
            <option value="scheduled">Zakazan</option>
            <option value="completed">Završen</option>
            <option value="cancelled">Otkazan</option>
          </select>
        </div>

        <Input
          label="Filter po datumu"
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Učitavanje termina...</p>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(item) => item.id}
          emptyMessage="Nema termina za izabrane filtere."
        />
      )}

      <Modal
        isOpen={Boolean(examAppointment)}
        title={
          examAppointment
            ? `Novi nalaz — ${
                examAppointment.patient
                  ? `${examAppointment.patient.first_name} ${examAppointment.patient.last_name}`
                  : `Pacijent #${examAppointment.patient_id}`
              }`
            : 'Novi nalaz'
        }
        onClose={() => setExamAppointment(null)}
      >
        <form onSubmit={handleExamSubmit} className="space-y-4">
          <Input
            label="Dijagnoza *"
            placeholder="npr. Astigmatizam, prezbiopija..."
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Desno oko (OD) sfera"
              placeholder="npr. -1.25"
              value={rightSphere}
              onChange={(e) => setRightSphere(e.target.value)}
            />
            <Input
              label="Desno oko cilindar"
              placeholder="npr. -0.50"
              value={rightCylinder}
              onChange={(e) => setRightCylinder(e.target.value)}
            />
            <Input
              label="Desno oko osa"
              type="number"
              placeholder="0-180"
              value={rightAxis}
              onChange={(e) => setRightAxis(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Levo oko (OS) sfera"
              placeholder="npr. -1.00"
              value={leftSphere}
              onChange={(e) => setLeftSphere(e.target.value)}
            />
            <Input
              label="Levo oko cilindar"
              placeholder="npr. -0.25"
              value={leftCylinder}
              onChange={(e) => setLeftCylinder(e.target.value)}
            />
            <Input
              label="Levo oko osa"
              type="number"
              placeholder="0-180"
              value={leftAxis}
              onChange={(e) => setLeftAxis(e.target.value)}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Razmak zenica (PD)"
              placeholder="npr. 64 mm"
              value={pd}
              onChange={(e) => setPd(e.target.value)}
            />
            <Input
              label="Preporučeni tip okvira"
              placeholder="npr. Metalni, acetat..."
              value={recommendedFrameType}
              onChange={(e) => setRecommendedFrameType(e.target.value)}
            />
          </div>

          <Input
            label="Preporuka i terapija"
            placeholder="Kontrola za 6 meseci, veštačke suze..."
            value={recommendations}
            onChange={(e) => setRecommendations(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setExamAppointment(null)}>
              Otkaži
            </Button>
            <Button type="submit" loading={savingExam}>
              Sačuvaj nalaz
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default EmployeeAppointments