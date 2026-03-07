import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import * as service from '../../services/users.service'

const createUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
})

const router = new Hono()
  .get('/', async (c) => {
    const users = await service.list()
    return c.json(users)
  })
  .post('/', zValidator('json', createUserSchema), async (c) => {
    const body = c.req.valid('json')
    const user = await service.create(body)
    return c.json(user, 201)
  })

export default router
