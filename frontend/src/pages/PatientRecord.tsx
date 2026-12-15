import { useEffect, useState } from 'react'
import api from '../api/axios'
import { DataTable, type Column } from '../components/DataTable'
import { StatusBadge } from '../components/StatusBadge'
import type { Appointment } from '../types/models'

export function PatientRecord() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/my/appointments')
      .then((res) => {
        const list: Appointment[] = Array.isArray(res.data) ? res.data : res.data.data ?? []
        setAppointments(list)
      })
      .finally(() => setLoading(false))
  }, [])

  const columns: Column<Appointment>[] = [
    {
      header: 'Datum i vreme',
      render: (item) => `${item.date} ${item.time}`,
    },
    {
      header: 'Usluga',
      render: (item) => item.service?.name || `Usluga #${item.service_id}`,
    },
    {
      header: 'Status',
      render: (item) => <StatusBadge status={item.status} />,
    },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Karton pacijenta</h1>
      {loading ? (
        <p className="text-sm text-slate-500">Učitavanje podataka...</p>
      ) : (
        <DataTable
          columns={columns}
          data={appointments}
          keyExtractor={(item) => item.id}
          emptyMessage="Nema zabeleženih pregleda."
        />
      )}
    </div>
  )
}

export default PatientRecord