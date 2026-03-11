import { db } from '../db/client'
import { user } from '../db/schema/auth'

export async function list() {
  return db.select().from(user)
}
