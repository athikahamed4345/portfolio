import { Hono } from 'hono'
import type { Env, Table } from '../types'

const app = new Hono<{ Bindings: Env }>()

// GET /api/tables/available?date=&time_slot=&type=&party_size=&accessible=
app.get('/available', async (c) => {
  const { date, time_slot, type, party_size, accessible, venue_id } = c.req.query()

  if (!date || !time_slot || !type) {
    return c.json({ error: 'date, time_slot, and type are required' }, 400)
  }
  if (type !== 'dining' && type !== 'work_desk') {
    return c.json({ error: 'type must be dining or work_desk' }, 400)
  }

  const size    = parseInt(party_size ?? '1', 10)
  const accOnly = accessible === 'true'

  const accessFilter = accOnly    ? 'AND t.is_accessible = 1' : ''
  const venueFilter  = venue_id   ? 'AND t.venue_id = ?'      : ''
  // param order: type, size, [venue_id], date, time_slot
  const params: (string | number)[] = [type, size]
  if (venue_id) params.push(venue_id)
  params.push(date, time_slot)

  const result = await c.env.DB.prepare(`
    SELECT t.*, t.price_per_hour FROM tables t
    WHERE t.type      = ?
      AND t.is_active = 1
      AND t.capacity >= ?
      ${accessFilter}
      ${venueFilter}
      AND t.id NOT IN (
        SELECT b.table_id FROM bookings b
        WHERE b.booking_date = ?
          AND b.time_slot    = ?
          AND b.status      != 'cancelled'
      )
    ORDER BY t.price_per_hour ASC NULLS LAST, t.is_accessible DESC, t.capacity ASC
  `).bind(...params).all<Table>()

  return c.json({ available: result.results.length, tables: result.results })
})

// GET /api/tables?type=dining|work_desk
app.get('/', async (c) => {
  const type = c.req.query('type')
  let query  = 'SELECT * FROM tables WHERE is_active = 1'
  const params: string[] = []

  if (type) {
    query += ' AND type = ?'
    params.push(type)
  }
  query += ' ORDER BY type, number'

  const result = params.length
    ? await c.env.DB.prepare(query).bind(...params).all<Table>()
    : await c.env.DB.prepare(query).all<Table>()

  return c.json(result.results)
})

// GET /api/tables/:id
app.get('/:id', async (c) => {
  const id    = c.req.param('id')
  const table = await c.env.DB.prepare(
    'SELECT * FROM tables WHERE id = ? AND is_active = 1'
  ).bind(id).first<Table>()

  if (!table) return c.json({ error: 'Table not found' }, 404)
  return c.json(table)
})

export { app as tableRoutes }
