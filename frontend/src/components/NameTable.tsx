import { useState, type FormEvent } from 'react'
import api from '../api/axios'
import { getError } from '../utils'
import { Button } from './Button'
import { ConfirmModal } from './ConfirmModal'
import { DataTable, type Column } from './DataTable'
import { Input } from './Input'
import { Modal } from './Modal'

interface Item {
  id: number
  name: string
  description?: string | null
}

interface NameTableProps {
  url: string
  items: Item[]
  hasDescription?: boolean
  onChange: () => void
}

export function NameTable({ url, items, hasDescription = false, onChange }: NameTableProps) {
  const [formOpen, setFormOpen] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [deleteItem, setDeleteItem] = useState<Item | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  const openForm = (item?: Item) => {
    setEditId(item ? item.id : null)
    setName(item ? item.name : '')
    setDescription(item?.description ?? '')
    setFormError('')
    setFormOpen(true)
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setFormError('')
    const data = hasDescription ? { name, description } : { name }
    try {
      const res = editId
        ? await api.put(`${url}/${editId}`, data)
        : await api.post(url, data)
      setMessage(res.data.message)
      setFormOpen(false)
      onChange()
    } catch (err) {
      setFormError(getError(err, 'Čuvanje nije uspelo.'))
    }
  }

  const handleDelete = async () => {
    if (!deleteItem) return
    setMessage('')
    setError('')
    try {
      const res = await api.delete(`${url}/${deleteItem.id}`)
      setMessage(res.data.message)
      onChange()
    } catch (err) {
      setError(getError(err, 'Brisanje nije uspelo.'))
    }
    setDeleteItem(null)
  }

  const columns: Column<Item>[] = [
    {
      header: 'Naziv',
      render: (item) => <span className="font-medium text-slate-900">{item.name}</span>,
    },
  ]

  if (hasDescription) {
    columns.push({ header: 'Opis', render: (item) => item.description || '—' })
  }

  columns.push({
    header: 'Akcije',
    render: (item) => (
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => openForm(item)}>
          Izmeni
        </Button>
        <Button variant="danger" onClick={() => setDeleteItem(item)}>
          Obriši
        </Button>
      </div>
    ),
  })

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => openForm()}>+ Dodaj</Button>
      </div>

      {message && (
        <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</p>
      )}
      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <DataTable columns={columns} data={items} keyExtractor={(item) => item.id} />

      <Modal
        isOpen={formOpen}
        title={editId ? 'Izmena' : 'Dodavanje'}
        onClose={() => setFormOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && <p className="text-sm text-red-700">{formError}</p>}
          <Input label="Naziv *" required value={name} onChange={(e) => setName(e.target.value)} />
          {hasDescription && (
            <Input
              label="Opis"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setFormOpen(false)}>
              Otkaži
            </Button>
            <Button type="submit">Sačuvaj</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteItem !== null}
        text={`Da li želite da obrišete „${deleteItem?.name}”?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteItem(null)}
      />
    </div>
  )
}
