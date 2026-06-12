import { Hono } from 'hono'
import type { Env } from '../types'

const app = new Hono<{ Bindings: Env }>()

const BASE_QUERY = `
  SELECT v.*,
    CAST(COUNT(CASE WHEN t.type = 'dining'    AND t.is_active = 1 THEN 1 END) AS INTEGER) AS dining_tables,
    CAST(COUNT(CASE WHEN t.type = 'work_desk' AND t.is_active = 1 THEN 1 END) AS INTEGER) AS work_desks,
    MIN(CASE WHEN t.type = 'work_desk' AND t.is_active = 1 THEN t.price_per_hour END)     AS min_desk_price,
    MAX(CASE WHEN t.type = 'work_desk' AND t.is_active = 1 THEN t.price_per_hour END)     AS max_desk_price
  FROM venues v
  LEFT JOIN tables t ON t.venue_id = v.id
  WHERE v.is_active = 1
`

// GET /api/venues/search?date=&time_slot=&party_size=&type=&location=
// Returns only venues that have at least one available table matching all criteria
app.get('/search', async (c) => {
  const { date, time_slot, party_size, type, location } = c.req.query()

  if (!date || !time_slot || !party_size || !type) {
    return c.json({ error: 'date, time_slot, party_size, and type are required' }, 400)
  }
  if (type !== 'dining' && type !== 'work_desk') {
    return c.json({ error: 'type must be dining or work_desk' }, 400)
  }

  const size = parseInt(party_size, 10)
  if (isNaN(size) || size < 1) {
    return c.json({ error: 'party_size must be a positive number' }, 400)
  }

  const locationFilter = location?.trim()
    ? `AND (v.name LIKE ? OR v.address LIKE ?)`
    : ''
  const locationParam  = location?.trim() ? `%${location.trim()}%` : null

  // param order must match SQL: type, size, [location, location], date, time_slot
  const params: (string | number)[] = [type, size]
  if (locationParam) params.push(locationParam, locationParam)
  params.push(date, time_slot)

  const result = await c.env.DB.prepare(`
    SELECT v.*,
      CAST(COUNT(t.id) AS INTEGER)  AS available_count,
      MIN(t.price_per_hour)         AS min_price_per_hour,
      MAX(t.price_per_hour)         AS max_price_per_hour
    FROM venues v
    JOIN tables t ON t.venue_id = v.id
    WHERE v.is_active  = 1
      AND t.type       = ?
      AND t.is_active  = 1
      AND t.capacity  >= ?
      ${locationFilter}
      AND t.id NOT IN (
        SELECT b.table_id FROM bookings b
        WHERE b.booking_date = ?
          AND b.time_slot    = ?
          AND b.status      != 'cancelled'
      )
    GROUP BY v.id
    HAVING COUNT(t.id) > 0
    ORDER BY available_count DESC, v.name ASC
  `).bind(...params).all()

  return c.json({
    results: result.results,
    count:   result.results.length,
    search:  { date, time_slot, party_size: size, type, location: location?.trim() || null },
  })
})

// GET /api/venues?type=restaurant|cafe|hotel|workspace
app.get('/', async (c) => {
  const type = c.req.query('type')
  let query  = BASE_QUERY
  const params: string[] = []

  if (type) { query += ' AND v.type = ?'; params.push(type) }
  query += ' GROUP BY v.id ORDER BY v.name'

  const result = params.length
    ? await c.env.DB.prepare(query).bind(...params).all()
    : await c.env.DB.prepare(query).all()

  return c.json(result.results)
})

// GET /api/venues/:id
app.get('/:id', async (c) => {
  const venue = await c.env.DB.prepare(
    BASE_QUERY + ' AND v.id = ? GROUP BY v.id'
  ).bind(c.req.param('id')).first()

  if (!venue) return c.json({ error: 'Venue not found' }, 404)
  return c.json(venue)
})

export { app as venueRoutes }
