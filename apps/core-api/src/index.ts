import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { env } from './env'
import { errorMiddleware } from './middleware/error'
import v1 from './routes/v1'

const app = new Hono()

app.use('*', logger())
app.use('*', errorMiddleware)

const routes = app
  .get('/api/health', (c) => c.json({ status: 'ok' }))
  .route('/api/v1', v1)

export type AppType = typeof routes

export default {
  port: env.PORT,
  fetch: app.fetch,
}
