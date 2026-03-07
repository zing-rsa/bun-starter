import { env } from './env'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { errorMiddleware } from './middleware/error'
import v1 from './routes/v1'

const app = new Hono()

app.use('*', logger())
app.use('*', cors())
app.use('*', errorMiddleware)

app.route('/api/v1', v1)

app.get('/health', (c) => c.json({ status: 'ok' }))

// Export AppType for use with Hono RPC client (hc<AppType>()) in the frontend
export type AppType = typeof app

export default {
  port: env.PORT,
  fetch: app.fetch,
}
