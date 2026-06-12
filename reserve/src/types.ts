export type BookingType   = 'dining' | 'work_desk'
export type BookingStatus = 'confirmed' | 'cancelled' | 'completed' | 'no_show'

export interface Table {
  id: string
  number: string
  type: BookingType
  capacity: number
  is_accessible: number
  is_active: number
  description: string | null
  location: string | null
  amenities: string | null
}

export interface Booking {
  id: string
  confirmation_code: string
  table_id: string
  customer_name: string
  customer_email: string
  customer_phone: string | null
  booking_date: string
  time_slot: string
  duration_minutes: number
  party_size: number
  booking_type: BookingType
  dietary_notes: string | null
  allergy_notes: string | null
  needs_accessibility: number
  accessibility_notes: string | null
  special_requests: string | null
  status: BookingStatus
  created_at: string
  updated_at: string
}

export interface BookingWithTable extends Booking {
  table_number: string
  table_type: string
  table_capacity: number
  table_location: string | null
  table_amenities: string | null
}

export interface CreateBookingInput {
  customer_name: string
  customer_email: string
  customer_phone?: string
  booking_date: string
  time_slot: string
  duration_minutes?: number
  party_size: number
  booking_type: BookingType
  dietary_notes?: string
  allergy_notes?: string
  needs_accessibility?: boolean
  accessibility_notes?: string
  special_requests?: string
}

export interface Venue {
  id: string
  name: string
  type: 'restaurant' | 'cafe' | 'hotel' | 'workspace'
  description: string | null
  address: string | null
  cuisine: string | null
  opening_hours: string | null
  image_emoji: string
  is_active: number
  dining_tables?: number
  work_desks?: number
}

export type Env = {
  DB: D1Database
  ASSETS: Fetcher
}
