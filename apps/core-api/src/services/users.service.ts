import type { UserResponse } from '@bun-starter/types'
import * as repo from '../repositories/users.repository'

export async function list(): Promise<UserResponse[]> {
  const rows = await repo.list()
  return rows.map(({ id, name, email }) => ({ id, name, email }))
}
