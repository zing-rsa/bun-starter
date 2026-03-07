import { useEffect, useState } from 'react'
import { hc } from 'hono/client'
import type { AppType } from '@repo/api'
import type { UserResponse } from '@repo/types'
import { env } from '../env'

// Type-safe Hono RPC client — AppType is imported as a type only and is
// erased at compile time. Vite never bundles the API source.
const client = hc<AppType>(env.VITE_API_BASE_URL)

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    client.api.v1.users
      .$get()
      .then((res) => res.json())
      .then((data) => setUsers(data as UserResponse[]))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Loading...</p>
  if (error) return <p>Error: {error}</p>

  return (
    <div>
      <h1>Users</h1>
      {users.length === 0 ? (
        <p>No users yet.</p>
      ) : (
        <ul>
          {users.map((u) => (
            <li key={u.id}>
              {u.name} — {u.email}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
