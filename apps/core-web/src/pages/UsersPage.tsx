import { useEffect, useState } from 'react'
import { hc } from 'hono/client'
import type { AppType } from '@bun-starter/api'
import type { UserResponse } from '@bun-starter/types'

const client = hc<AppType>(import.meta.env.VITE_API_URL!)

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    client.api.v1.users.$get().then(async (res) => {
      const data = await res.json()
      setUsers(data)
    })
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const res = await client.api.v1.users.$post({ json: { name, email } })
    if (res.ok) {
      const user = await res.json()
      setUsers((prev) => [...prev, user])
      setName('')
      setEmail('')
    } else {
      setError('Failed to create user')
    }
  }

  return (
    <div>
      <h1>Users</h1>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">Add User</button>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </form>

      <ul>
        {users.map((u) => (
          <li key={u.id}>
            {u.name} — {u.email}
          </li>
        ))}
      </ul>
    </div>
  )
}
