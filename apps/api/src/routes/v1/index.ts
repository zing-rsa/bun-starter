import { Hono } from 'hono'
import usersRouter from './users.routes'

const v1 = new Hono()
v1.route('/users', usersRouter)

export default v1
