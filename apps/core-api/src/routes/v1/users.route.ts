import { Hono } from 'hono'
import * as service from '../../services/users.service'

const router = new Hono().get('/', async (c) => {
  const users = await service.list()
  return c.json(users)
})

export default router
