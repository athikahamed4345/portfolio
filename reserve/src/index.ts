import { Hono }    from 'hono'
import { cors }    from 'hono/cors'
import { bookingRoutes } from './routes/bookings'
import { tableRoutes }   from './routes/tables'
import { venueRoutes }   from './routes/venues'
import type { Env }      from './types'

const app = new Hono<{ Bindings: Env }>()

app.use('/api/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
}))

app.route('/api/venues',   venueRoutes)
app.route('/api/bookings', bookingRoutes)
app.route('/api/tables',   tableRoutes)

app.get('/api/health', (c) =>
  c.json({ status: 'ok', service: 'reserve', version: '1.0.0', ts: new Date().toISOString() })
)

// Fall through to static assets (public/)
app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
