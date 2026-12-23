export const GENDERS: Record<string, string> = {
  male: 'Muški',
  female: 'Ženski',
  unisex: 'Unisex',
  kids: 'Dečiji',
}

export const STORAGE_URL = 'http://localhost:8000/storage'

export const PAYMENTS: Record<string, string> = {
  cash: 'Gotovina u ordinaciji',
  card: 'Platna kartica u ordinaciji',
  delivery: 'Pouzećem (dostava)',
}

export const CHANNELS: Record<string, string> = {
  instagram: 'Instagram',
  google: 'Internet pretraga',
  recommendation: 'Preporuka',
  other: 'Ostalo',
}

export const AUDIENCES: Record<string, string> = {
  mladi: 'Mladi',
  roditelji: 'Roditelji i deca',
  stariji: 'Stariji pacijenti',
}

export function formatPrice(price: string | number) {
  return `${Number(price).toLocaleString('sr-RS')} RSD`
}

export function formatDay(date: string) {
  return new Date(date).toLocaleDateString('sr-RS')
}

export function frameUrl(frame: { id: number; model_code?: string | null }) {
  const code = (frame.model_code ?? '').toLowerCase().replaceAll(' ', '-')
  return `/okviri/${frame.id}-${encodeURIComponent(code)}`
}

export function formatDate(date?: string, time?: string) {
  if (!date || !time) return '—'
  const [year, month, day] = date.split('-')
  return `${day}.${month}.${year}. u ${time.slice(0, 5)}`
}

export function getError(err: unknown, defaultMessage: string) {
  const data = (
    err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } }
  ).response?.data

  if (data?.errors) {
    return Object.values(data.errors).flat().join(' ')
  }
  return data?.message || defaultMessage
}

export const PRICE_RANGES = [
  { label: '1.900–5.000 RSD', min: 1900, max: 5000 },
  { label: '5.000–7.500 RSD', min: 5000, max: 7500 },
  { label: '7.500–15.000 RSD', min: 7500, max: 15000 },
]
