import { Hono } from 'hono'
import type { Env, BookingWithTable, CreateBookingInput } from '../types'

const app = new Hono<{ Bindings: Env }>()

function generateId(): string {
  return crypto.randomUUID()
}

function generateConfirmationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'RSV-'
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// POST /api/bookings — instant booking with auto table assignment
app.post('/', async (c) => {
  let body: CreateBookingInput
  try {
    body = await c.req.json<CreateBookingInput>()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  const {
    customer_name, customer_email, customer_phone,
    booking_date, time_slot, party_size, booking_type,
    duration_minutes = booking_type === 'work_desk' ? 60 : 90,
    dietary_notes, allergy_notes,
    needs_accessibility = false, accessibility_notes,
    special_requests,
    venue_id,
    table_id: requested_table_id,
  } = body as CreateBookingInput & { venue_id?: string; table_id?: string }

  // Validate required fields
  if (!customer_name?.trim())  return c.json({ error: 'Customer name is required' }, 400)
  if (!customer_email?.trim()) return c.json({ error: 'Customer email is required' }, 400)
  if (!validateEmail(customer_email)) return c.json({ error: 'Invalid email address' }, 400)
  if (!booking_date)           return c.json({ error: 'Booking date is required' }, 400)
  if (!time_slot)              return c.json({ error: 'Time slot is required' }, 400)
  if (!party_size || party_size < 1) return c.json({ error: 'Party size must be at least 1' }, 400)
  if (!booking_type)           return c.json({ error: 'Booking type is required' }, 400)

  let table: { id: string; number: string; price_per_hour?: number | null } | null = null

  if (requested_table_id) {
    // User picked a specific desk — verify it's free
    table = await c.env.DB.prepare(`
      SELECT t.id, t.number, t.price_per_hour FROM tables t
      WHERE t.id        = ?
        AND t.is_active = 1
        AND t.id NOT IN (
          SELECT b.table_id FROM bookings b
          WHERE b.booking_date = ? AND b.time_slot = ? AND b.status != 'cancelled'
        )
    `).bind(requested_table_id, booking_date, time_slot)
      .first<{ id: string; number: string; price_per_hour?: number | null }>()

    if (!table) return c.json({ error: 'The selected desk is no longer available. Please choose another.' }, 409)
  } else {
    // Auto-assign best available table
    const accessFilter = needs_accessibility ? 'AND t.is_accessible = 1' : ''
    const venueFilter  = venue_id            ? 'AND t.venue_id = ?'      : ''
    // param order: type, capacity, [venue_id], booking_date, time_slot
    const tableParams: (string | number)[] = [booking_type, party_size]
    if (venue_id) tableParams.push(venue_id)
    tableParams.push(booking_date, time_slot)

    table = await c.env.DB.prepare(`
      SELECT t.id, t.number, t.price_per_hour FROM tables t
      WHERE t.type        = ?
        AND t.is_active   = 1
        AND t.capacity   >= ?
        ${accessFilter}
        ${venueFilter}
        AND t.id NOT IN (
          SELECT b.table_id FROM bookings b
          WHERE b.booking_date = ?
            AND b.time_slot    = ?
            AND b.status      != 'cancelled'
        )
      ORDER BY t.is_accessible DESC, t.capacity ASC
      LIMIT 1
    `).bind(...tableParams)
      .first<{ id: string; number: string; price_per_hour?: number | null }>()

    if (!table) {
      const msg = needs_accessibility
        ? 'No accessible tables available for the selected date and time. Try a different slot.'
        : 'No tables available for the selected date and time. Please try a different slot.'
      return c.json({ error: msg }, 409)
    }
  }

  const id   = generateId()
  let confirmation_code = generateConfirmationCode()

  // Ensure confirmation code is unique (tiny collision chance)
  const codeExists = await c.env.DB.prepare(
    'SELECT id FROM bookings WHERE confirmation_code = ?'
  ).bind(confirmation_code).first()
  if (codeExists) confirmation_code = generateConfirmationCode()

  await c.env.DB.prepare(`
    INSERT INTO bookings (
      id, confirmation_code, table_id,
      customer_name, customer_email, customer_phone,
      booking_date, time_slot, duration_minutes, party_size, booking_type,
      dietary_notes, allergy_notes,
      needs_accessibility, accessibility_notes, special_requests,
      status
    ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'confirmed')
  `).bind(
    id, confirmation_code, table.id,
    customer_name.trim(), customer_email.trim().toLowerCase(), customer_phone?.trim() ?? null,
    booking_date, time_slot, duration_minutes, party_size, booking_type,
    dietary_notes?.trim() ?? null, allergy_notes?.trim() ?? null,
    needs_accessibility ? 1 : 0, accessibility_notes?.trim() ?? null,
    special_requests?.trim() ?? null,
  ).run()

  const booking = await c.env.DB.prepare(`
    SELECT b.*,
           t.number    AS table_number,
           t.type      AS table_type,
           t.capacity  AS table_capacity,
           t.location  AS table_location,
           t.amenities       AS table_amenities,
           t.price_per_hour  AS price_per_hour,
           v.name            AS venue_name,
           v.type            AS venue_type,
           v.image_emoji     AS venue_emoji,
           v.address         AS venue_address
    FROM bookings b
    JOIN tables  t ON b.table_id  = t.id
    LEFT JOIN venues v ON t.venue_id = v.id
    WHERE b.id = ?
  `).bind(id).first<BookingWithTable & { price_per_hour?: number | null; venue_name?: string; venue_type?: string; venue_emoji?: string; venue_address?: string }>()

  return c.json({ success: true, booking, confirmation_code }, 201)
})

// GET /api/bookings/confirm/:code — lookup by confirmation code
app.get('/confirm/:code', async (c) => {
  const code = c.req.param('code').toUpperCase()
  const booking = await c.env.DB.prepare(`
    SELECT b.*,
           t.number    AS table_number,
           t.type      AS table_type,
           t.capacity  AS table_capacity,
           t.location  AS table_location,
           t.amenities AS table_amenities,
           v.name      AS venue_name,
           v.type      AS venue_type,
           v.image_emoji AS venue_emoji,
           v.address   AS venue_address
    FROM bookings b
    JOIN tables  t ON b.table_id  = t.id
    LEFT JOIN venues v ON t.venue_id = v.id
    WHERE b.confirmation_code = ?
  `).bind(code).first<BookingWithTable>()

  if (!booking) return c.json({ error: 'Booking not found' }, 404)
  return c.json(booking)
})

// GET /api/bookings?email=... — list bookings by email
app.get('/', async (c) => {
  const email = c.req.query('email')?.toLowerCase()
  if (!email) return c.json({ error: 'email query parameter is required' }, 400)

  const result = await c.env.DB.prepare(`
    SELECT b.*,
           t.number   AS table_number,
           t.type     AS table_type,
           t.location AS table_location
    FROM bookings b
    JOIN tables t ON b.table_id = t.id
    WHERE b.customer_email = ?
    ORDER BY b.booking_date DESC, b.time_slot DESC
    LIMIT 50
  `).bind(email).all<BookingWithTable>()

  return c.json(result.results)
})

// DELETE /api/bookings/:code — cancel a booking
app.delete('/:code', async (c) => {
  const code = c.req.param('code').toUpperCase()

  const booking = await c.env.DB.prepare(
    'SELECT id, status, booking_date FROM bookings WHERE confirmation_code = ?'
  ).bind(code).first<{ id: string; status: string; booking_date: string }>()

  if (!booking)                      return c.json({ error: 'Booking not found' }, 404)
  if (booking.status === 'cancelled') return c.json({ error: 'Booking is already cancelled' }, 400)
  if (booking.status === 'completed') return c.json({ error: 'Cannot cancel a completed booking' }, 400)

  await c.env.DB.prepare(`
    UPDATE bookings
    SET status = 'cancelled', updated_at = datetime('now')
    WHERE confirmation_code = ?
  `).bind(code).run()

  return c.json({ success: true, message: `Booking ${code} has been cancelled.` })
})

export { app as bookingRoutes }
