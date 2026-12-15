export interface Role {
  id: number
  name: 'PATIENT' | 'EMPLOYEE' | 'ADMIN' | string
  description?: string | null
}

export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string | null
  role_id: number
  privacy_accepted_at?: string | null
  role?: Role
}

export interface Category {
  id: number
  name: string
  description?: string | null
}

export interface Brand {
  id: number
  name: string
}

export interface Service {
  id: number
  name: string
  description: string | null
  price: string | number
  duration_minutes: number
  is_active: boolean
}

export interface Frame {
  id: number
  category_id: number
  brand_id: number
  created_by?: number | null
  model_code?: string | null
  name: string
  shape?: string | null
  material?: string | null
  color?: string | null
  gender: 'male' | 'female' | 'unisex' | string
  price_from: string | number
  price_to: string | number
  description: string | null
  image_path?: string | null
  image_url?: string | null
  is_available: boolean
  category?: Category
  brand?: Brand
}

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'completed'
  | 'cancelled'

export type AppointmentSource = 'online' | 'phone'

export interface Appointment {
  id: number
  patient_id?: number | null
  service_id: number
  contact_name?: string | null
  contact_phone?: string | null
  date: string
  time: string
  source: AppointmentSource | string
  status: AppointmentStatus | string
  note?: string | null
  patient?: User
  service?: Service
}

export interface AdminStats {
  appointments_today: number
  appointments_pending: number
  online_this_month: number
  frames_total: number
}