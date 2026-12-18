import { useMemo, useState } from 'react'

export interface DemoOrder {
  id: string
  date: string
  customerGroup: 'Mladi (katalog i Instagram)' | 'Roditelji i deca' | 'Stariji pacijenti'
  channel: 'Instagram' | 'Pretraga (SEO)' | 'Preporuka / Ordinacija' | 'Direktno'
  itemType: 'Dioptrijski okvir' | 'Sunčani okvir' | 'Dodaci i stakla'
  itemName: string
  quantity: number
  unitPrice: number
  discountPercent: number
  paymentMethod: 'Gotovina u ordinaciji' | 'Platna kartica' | 'Pouzećem'
  status: 'Realizovana' | 'Na čekanju' | 'Otkazana'
}

export const DEMO_ORDERS_22: DemoOrder[] = [
  {
    id: 'ORD-101',
    date: '2026-11-02',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Instagram',
    itemType: 'Dioptrijski okvir',
    itemName: 'Ray-Ban RX5154 Clubmaster',
    quantity: 1,
    unitPrice: 14800,
    discountPercent: 10,
    paymentMethod: 'Platna kartica',
    status: 'Realizovana',
  },
  {
    id: 'ORD-102',
    date: '2026-11-03',
    customerGroup: 'Roditelji i deca',
    channel: 'Preporuka / Ordinacija',
    itemType: 'Dioptrijski okvir',
    itemName: 'Nano Vista Junior Flex',
    quantity: 1,
    unitPrice: 9600,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-103',
    date: '2026-11-04',
    customerGroup: 'Stariji pacijenti',
    channel: 'Pretraga (SEO)',
    itemType: 'Dioptrijski okvir',
    itemName: 'Silhouette Titan Minimal',
    quantity: 1,
    unitPrice: 18500,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-104',
    date: '2026-11-05',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Instagram',
    itemType: 'Sunčani okvir',
    itemName: 'Polaroid PLD 6012/S',
    quantity: 1,
    unitPrice: 7400,
    discountPercent: 10,
    paymentMethod: 'Pouzećem',
    status: 'Realizovana',
  },
  {
    id: 'ORD-105',
    date: '2026-11-06',
    customerGroup: 'Roditelji i deca',
    channel: 'Pretraga (SEO)',
    itemType: 'Dodaci i stakla',
    itemName: 'Tvrda futrola + mikrofiber set',
    quantity: 2,
    unitPrice: 1850,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-106',
    date: '2026-11-07',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Instagram',
    itemType: 'Dioptrijski okvir',
    itemName: 'Vogue VO5237',
    quantity: 1,
    unitPrice: 11200,
    discountPercent: 10,
    paymentMethod: 'Platna kartica',
    status: 'Na čekanju',
  },
  {
    id: 'ORD-107',
    date: '2026-11-09',
    customerGroup: 'Stariji pacijenti',
    channel: 'Preporuka / Ordinacija',
    itemType: 'Dodaci i stakla',
    itemName: 'Antirefleks stakla + kontrola',
    quantity: 1,
    unitPrice: 6800,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-108',
    date: '2026-11-10',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Direktno',
    itemType: 'Dioptrijski okvir',
    itemName: 'Carrera CA8827',
    quantity: 1,
    unitPrice: 10900,
    discountPercent: 0,
    paymentMethod: 'Platna kartica',
    status: 'Realizovana',
  },
  {
    id: 'ORD-109',
    date: '2026-11-11',
    customerGroup: 'Roditelji i deca',
    channel: 'Preporuka / Ordinacija',
    itemType: 'Dioptrijski okvir',
    itemName: 'Centrostyle Kids Clip-On',
    quantity: 1,
    unitPrice: 8900,
    discountPercent: 10,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-110',
    date: '2026-11-12',
    customerGroup: 'Stariji pacijenti',
    channel: 'Pretraga (SEO)',
    itemType: 'Dioptrijski okvir',
    itemName: 'Rodenstock R2248',
    quantity: 1,
    unitPrice: 15400,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-111',
    date: '2026-11-13',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Instagram',
    itemType: 'Sunčani okvir',
    itemName: 'Hawkers Warwick Polarized',
    quantity: 1,
    unitPrice: 5900,
    discountPercent: 0,
    paymentMethod: 'Pouzećem',
    status: 'Otkazana',
  },
  {
    id: 'ORD-112',
    date: '2026-11-14',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Instagram',
    itemType: 'Dioptrijski okvir',
    itemName: 'Emporio Armani EA3144',
    quantity: 1,
    unitPrice: 16200,
    discountPercent: 10,
    paymentMethod: 'Platna kartica',
    status: 'Realizovana',
  },
  {
    id: 'ORD-113',
    date: '2026-11-16',
    customerGroup: 'Roditelji i deca',
    channel: 'Direktno',
    itemType: 'Dodaci i stakla',
    itemName: 'Zaštitna traka i sprej za sočiva',
    quantity: 2,
    unitPrice: 1350,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-114',
    date: '2026-11-17',
    customerGroup: 'Stariji pacijenti',
    channel: 'Preporuka / Ordinacija',
    itemType: 'Dioptrijski okvir',
    itemName: 'Charmant Line Art XL2113',
    quantity: 1,
    unitPrice: 19800,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-115',
    date: '2026-11-18',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Pretraga (SEO)',
    itemType: 'Dioptrijski okvir',
    itemName: 'Oakley OX8156 Holbrook RX',
    quantity: 1,
    unitPrice: 13900,
    discountPercent: 10,
    paymentMethod: 'Platna kartica',
    status: 'Na čekanju',
  },
  {
    id: 'ORD-116',
    date: '2026-11-19',
    customerGroup: 'Roditelji i deca',
    channel: 'Pretraga (SEO)',
    itemType: 'Dioptrijski okvir',
    itemName: 'Fisher-Price FP5012',
    quantity: 1,
    unitPrice: 8200,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-117',
    date: '2026-11-20',
    customerGroup: 'Stariji pacijenti',
    channel: 'Direktno',
    itemType: 'Dodaci i stakla',
    itemName: 'Futrola sa magnetom + krpica',
    quantity: 1,
    unitPrice: 1600,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Realizovana',
  },
  {
    id: 'ORD-118',
    date: '2026-11-21',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Instagram',
    itemType: 'Sunčani okvir',
    itemName: 'Guess GU7784',
    quantity: 1,
    unitPrice: 9800,
    discountPercent: 10,
    paymentMethod: 'Pouzećem',
    status: 'Realizovana',
  },
  {
    id: 'ORD-119',
    date: '2026-11-23',
    customerGroup: 'Stariji pacijenti',
    channel: 'Preporuka / Ordinacija',
    itemType: 'Dioptrijski okvir',
    itemName: 'Eschenbach Titanflex 820',
    quantity: 1,
    unitPrice: 17100,
    discountPercent: 0,
    paymentMethod: 'Platna kartica',
    status: 'Realizovana',
  },
  {
    id: 'ORD-120',
    date: '2026-11-24',
    customerGroup: 'Roditelji i deca',
    channel: 'Instagram',
    itemType: 'Dioptrijski okvir',
    itemName: 'Levi’s LV5015',
    quantity: 1,
    unitPrice: 10400,
    discountPercent: 10,
    paymentMethod: 'Platna kartica',
    status: 'Realizovana',
  },
  {
    id: 'ORD-121',
    date: '2026-11-25',
    customerGroup: 'Mladi (katalog i Instagram)',
    channel: 'Pretraga (SEO)',
    itemType: 'Dodaci i stakla',
    itemName: 'Blue-light zaštita za ekran',
    quantity: 1,
    unitPrice: 5400,
    discountPercent: 0,
    paymentMethod: 'Platna kartica',
    status: 'Realizovana',
  },
  {
    id: 'ORD-122',
    date: '2026-11-26',
    customerGroup: 'Stariji pacijenti',
    channel: 'Preporuka / Ordinacija',
    itemType: 'Dioptrijski okvir',
    itemName: 'Jaguar 33560',
    quantity: 1,
    unitPrice: 14200,
    discountPercent: 0,
    paymentMethod: 'Gotovina u ordinaciji',
    status: 'Otkazana',
  },
]

function orderTotalRsd(order: DemoOrder): number {
  const gross = order.quantity * order.unitPrice
  return Math.round(gross * (1 - order.discountPercent / 100))
}

export function SalesAnalyticsPanel() {
  const [channelFilter, setChannelFilter] = useState<string>('ALL')
  const [groupFilter, setGroupFilter] = useState<string>('ALL')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')

  const filteredOrders = useMemo(() => {
    return DEMO_ORDERS_22.filter((order) => {
      if (channelFilter !== 'ALL' && order.channel !== channelFilter) return false
      if (groupFilter !== 'ALL' && order.customerGroup !== groupFilter) return false
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false
      return true
    })
  }, [channelFilter, groupFilter, statusFilter])

  const kpis = useMemo(() => {
    const validOrders = filteredOrders.filter((o) => o.status !== 'Otkazana')
    const revenue = validOrders.reduce((acc, o) => acc + orderTotalRsd(o), 0)
    const totalUnits = validOrders.reduce((acc, o) => acc + o.quantity, 0)
    const avgOrder = validOrders.length > 0 ? Math.round(revenue / validOrders.length) : 0
    const couponOrders = filteredOrders.filter((o) => o.discountPercent > 0).length
    return {
      ordersCount: filteredOrders.length,
      validCount: validOrders.length,
      revenue,
      totalUnits,
      avgOrder,
      couponOrders,
    }
  }, [filteredOrders])

  const byChannel = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>()
    for (const o of filteredOrders) {
      if (o.status === 'Otkazana') continue
      const cur = map.get(o.channel) ?? { count: 0, revenue: 0 }
      cur.count += 1
      cur.revenue += orderTotalRsd(o)
      map.set(o.channel, cur)
    }
    const maxRev = Math.max(1, ...Array.from(map.values()).map((v) => v.revenue))
    return Array.from(map.entries()).map(([channel, stats]) => ({
      channel,
      ...stats,
      pctWidth: Math.max(8, Math.round((stats.revenue / maxRev) * 100)),
    }))
  }, [filteredOrders])

  const byGroup = useMemo(() => {
    const map = new Map<string, { count: number; revenue: number }>()
    for (const o of filteredOrders) {
      if (o.status === 'Otkazana') continue
      const cur = map.get(o.customerGroup) ?? { count: 0, revenue: 0 }
      cur.count += 1
      cur.revenue += orderTotalRsd(o)
      map.set(o.customerGroup, cur)
    }
    return Array.from(map.entries()).map(([group, stats]) => ({ group, ...stats }))
  }, [filteredOrders])

  return (
    <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
            Analitika prodaje i marketing učinka
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            Pregled porudžbina (uzorak od {DEMO_ORDERS_22.length} zapisa)
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Filtrirajte uzorak po kanalu dolaska, ciljnoj grupi i statusu porudžbine.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-slate-800"
          >
            <option value="ALL">Svi kanali</option>
            <option value="Instagram">Instagram</option>
            <option value="Pretraga (SEO)">Pretraga (SEO)</option>
            <option value="Preporuka / Ordinacija">Preporuka / Ordinacija</option>
            <option value="Direktno">Direktno</option>
          </select>

          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-slate-800"
          >
            <option value="ALL">Sve ciljne grupe</option>
            <option value="Mladi (katalog i Instagram)">Mladi (katalog i Instagram)</option>
            <option value="Roditelji i deca">Roditelji i deca</option>
            <option value="Stariji pacijenti">Stariji pacijenti</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-slate-800"
          >
            <option value="ALL">Svi statusi</option>
            <option value="Realizovana">Realizovana</option>
            <option value="Na čekanju">Na čekanju</option>
            <option value="Otkazana">Otkazana</option>
          </select>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
          <p className="text-xs font-medium text-stone-500">Prikazano porudžbina</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{kpis.ordersCount}</p>
          <p className="mt-0.5 text-[11px] text-slate-600">
            Aktivnih/realizovanih: {kpis.validCount}
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
          <p className="text-xs font-medium text-stone-500">Ukupan promet (bez otkazanih)</p>
          <p className="mt-1 text-2xl font-bold text-teal-900">
            {kpis.revenue.toLocaleString('sr-RS')} RSD
          </p>
          <p className="mt-0.5 text-[11px] text-slate-600">Prodatih jedinica: {kpis.totalUnits}</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
          <p className="text-xs font-medium text-stone-500">Prosečna vrednost porudžbine</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {kpis.avgOrder.toLocaleString('sr-RS')} RSD
          </p>
          <p className="mt-0.5 text-[11px] text-slate-600">Sa uračunatim kuponima</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
          <p className="text-xs font-medium text-stone-500">Porudžbine sa kuponom</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{kpis.couponOrders}</p>
          <p className="mt-0.5 text-[11px] text-slate-600">Promotivni popust 10%</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-stone-200 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
            Promet po kanalu dolaska
          </h3>
          <div className="mt-3 space-y-3">
            {byChannel.length === 0 ? (
              <p className="text-xs text-stone-500">Nema aktivnih porudžbina za izbor.</p>
            ) : (
              byChannel.map((row) => (
                <div key={row.channel} className="space-y-1 text-xs">
                  <div className="flex justify-between font-medium text-slate-800">
                    <span>
                      {row.channel} ({row.count})
                    </span>
                    <span>{row.revenue.toLocaleString('sr-RS')} RSD</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-teal-800"
                      style={{ width: `${row.pctWidth}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-600">
            Promet po ciljnoj grupi (CRM segmenti)
          </h3>
          <div className="mt-3 space-y-2.5 text-xs">
            {byGroup.length === 0 ? (
              <p className="text-xs text-stone-500">Nema aktivnih porudžbina za izbor.</p>
            ) : (
              byGroup.map((g) => (
                <div
                  key={g.group}
                  className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2"
                >
                  <span className="font-medium text-slate-800">{g.group}</span>
                  <span className="font-semibold text-teal-900">
                    {g.count} por. · {g.revenue.toLocaleString('sr-RS')} RSD
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-stone-200">
        <table className="min-w-full divide-y divide-stone-200 text-left text-xs">
          <thead className="bg-stone-50 text-[11px] font-semibold uppercase text-stone-500">
            <tr>
              <th className="px-3 py-2.5">ID</th>
              <th className="px-3 py-2.5">Datum</th>
              <th className="px-3 py-2.5">Artikal</th>
              <th className="px-3 py-2.5">Ciljna grupa</th>
              <th className="px-3 py-2.5">Kanal</th>
              <th className="px-3 py-2.5">Plaćanje</th>
              <th className="px-3 py-2.5">Iznos</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-slate-700">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-stone-50/70">
                <td className="px-3 py-2 font-medium text-slate-900">{order.id}</td>
                <td className="px-3 py-2">{order.date}</td>
                <td className="px-3 py-2">
                  {order.itemName}{' '}
                  {order.quantity > 1 ? <span className="text-stone-500">x{order.quantity}</span> : null}
                  {order.discountPercent > 0 ? (
                    <span className="ml-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                      -{order.discountPercent}%
                    </span>
                  ) : null}
                </td>
                <td className="px-3 py-2">{order.customerGroup}</td>
                <td className="px-3 py-2">{order.channel}</td>
                <td className="px-3 py-2">{order.paymentMethod}</td>
                <td className="px-3 py-2 font-semibold text-slate-900">
                  {orderTotalRsd(order).toLocaleString('sr-RS')} RSD
                </td>
                <td className="px-3 py-2">{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default SalesAnalyticsPanel