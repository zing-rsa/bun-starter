import type { UserResponse, CreateUserRequest } from '@bun-starter/types'
import * as repo from '../repositories/users.repository'

export async function list(): Promise<UserResponse[]> {
  const rows = await repo.list()
  return rows.map(({ id, name, email }) => ({ id, name, email }))
}

export async function create(data: CreateUserRequest): Promise<UserResponse> {
  const row = await repo.insert(data)
  return { id: row.id, name: row.name, email: row.email }
}
