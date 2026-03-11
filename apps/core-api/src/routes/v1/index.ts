import { Hono } from 'hono'
import usersRouter from './users.route'

const v1 = new Hono().route('/users', usersRouter)

export default v1
