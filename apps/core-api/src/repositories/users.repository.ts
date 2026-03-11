import { db } from '../db/client'
import { users } from '../db/schema/users'

export async function list() {
  return db.select().from(users)
}

export async function insert(data: { name: string; email: string }) {
  const [user] = await db.insert(users).values(data).returning()
  return user
}
