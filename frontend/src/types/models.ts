export interface Role {
  id: number
  name: string
  description?: string | null
}

export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  phone?: string | null
  role_id: number
  role?: Role
}

export interface Service {
  id: number
  name: string
  description?: string | null
  price: string | number
  duration_minutes: number
  is_active: boolean
}

export interface Brand {
  id: number
  name: string
  description?: string | null
}

export interface Category {
  id: number
  name: string
  description?: string | null
}

export interface Frame {
  id: number
  brand: string | Brand
  model?: string
  name?: string
  material: string
  frame_type?: string
  gender: string
  price_from: string | number
  price_to: string | number
  description?: string | null
  image_path?: string | null
  category?: Category | string | null
  category_id?: number | string
  brand_id?: number | string
  model_code?: string | null
  shape?: string | null
  color?: string | null
  is_available?: boolean
  reviews_avg_rating?: string | number | null
  reviews_count?: number
  reviews?: Review[]
}

export interface Review {
  id: number
  rating: number
  comment: string
  user?: { id: number; first_name: string }
}

export interface Accessory {
  id: number
  name: string
  price: string | number
  is_upgrade: boolean
}

export interface OrderItem {
  id: number
  name: string
  price: string | number
  quantity: number
}

export interface Order {
  id: number
  contact_name: string
  contact_phone: string
  address?: string | null
  payment_method: string
  channel: string
  coupon_code?: string | null
  discount: string | number
  total: string | number
  status: string
  created_at: string
  items: OrderItem[]
}

export interface Subscriber {
  id: number
  email: string
  audience: string
  created_at: string
}

export type AppointmentStatus =
  | 'completed'
  | 'cancelled'
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | string

export interface Appointment {
  id: number
  patient_id?: number
  doctor_id?: number
  service_id: number
  date?: string
  time?: string
  source?: string
  status: AppointmentStatus
  note?: string | null
  contact_name?: string | null
  contact_phone?: string | null
  service?: Service
  patient?: User
  doctor?: Doctor
}

export interface Doctor {
  id: number
  first_name: string
  last_name: string
  specialization?: string | null
  bio?: string | null
  image_url?: string | null
  is_active: boolean
  is_available?: boolean
}

export interface Examination {
  id: number
  appointment_id?: number
  patient_id?: number
  doctor_id?: number
  diagnosis?: string | null
  left_eye_sphere?: string | number | null
  left_eye_cylinder?: string | number | null
  left_eye_axis?: string | number | null
  right_eye_sphere?: string | number | null
  right_eye_cylinder?: string | number | null
  right_eye_axis?: string | number | null
  pupillary_distance?: string | number | null
  recommendations?: string | null
  recommended_frame_type?: string | null
  appointment?: Appointment
  patient?: User
  doctor?: Doctor
}

export interface AuditLog {
  id: number
  user_id?: number | null
  action: string
  entity_type: string
  entity_id?: number | string | null
  description?: string | null
  created_at?: string
  user?: User | null
}
export interface AdminStats {
  appointments_today: number
  appointments_pending: number
  online_this_month: number
  frames_total: number
}