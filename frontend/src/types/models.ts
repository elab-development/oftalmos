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
  brand: string
  model: string
  material: string
  frame_type: string
  gender: 'male' | 'female' | 'unisex' | string
  price_from: string | number
  price_to: string | number
  description: string | null
  image_url: string | null
  is_active: boolean
}

export interface Doctor {
  id: number
  first_name: string
  last_name: string
  specialization: string | null
  bio: string | null
  image_url: string | null
  is_active: boolean
}

export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled'

export interface Appointment {
  id: number
  patient_id: number
  doctor_id: number
  service_id: number
  appointment_date: string
  appointment_time: string
  status: AppointmentStatus
  notes: string | null
  patient?: {
    id: number
    first_name: string
    last_name: string
    email: string
    phone?: string | null
  }
  doctor?: Doctor
  service?: Service
}

export interface Examination {
  id: number
  appointment_id: number
  patient_id: number
  doctor_id: number
  right_eye_sphere: string | null
  right_eye_cylinder: string | null
  right_eye_axis: number | null
  left_eye_sphere: string | null
  left_eye_cylinder: string | null
  left_eye_axis: number | null
  pupillary_distance: string | null
  diagnosis: string
  recommendations: string | null
  recommended_frame_type: string | null
  appointment?: Appointment
  doctor?: Doctor
  patient?: {
    id: number
    first_name: string
    last_name: string
    email: string
  }
}

export interface AuditLog {
  id: number
  user_id: number | null
  action: string
  entity_type: string
  entity_id: number | null
  description: string | null
  created_at: string
  user?: {
    id: number
    first_name: string
    last_name: string
    email: string
  } | null
}