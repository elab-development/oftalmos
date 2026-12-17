import type { ReactNode } from 'react'

export interface Column<T> {
  header: string
  render: (item: T) => ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T) => string | number
  emptyMessage?: string
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'Nema podataka za prikaz.',
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200/90 bg-white p-10 text-center text-sm text-stone-500">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200/90 bg-white shadow-2xs">
      <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
        <thead className="bg-stone-50/90 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="px-4 py-3.5">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100 text-slate-700">
          {data.map((item) => (
            <tr key={keyExtractor(item)} className="transition-colors hover:bg-stone-50/60">
              {columns.map((col, idx) => (
                <td key={idx} className="px-4 py-3.5 align-middle">
                  {col.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}