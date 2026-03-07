# Bun/React Monorepo Boilerplate — Implementation Plan

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Bun |
| Backend | Hono |
| Frontend | React (Vite) |
| Database | PostgreSQL + Drizzle ORM |
| Shared types | Internal monorepo package |
| Containerization | Docker + Docker Compose |
| Package manager | Bun workspaces |

---

# Architecture Patterns

- Bun workspaces — apps/* for runnable services, packages/* for shared code.
- Shared types — @repo/types exports Zod schemas and inferred TS types. Both apps depend on it; types never drift.
- Hono RPC contract — Backend exports AppType. Frontend imports it as a type-only import and feeds it to hc<AppType>() for end-to-end type-safe fetching — no codegen required.
- Versioned API — Routes are mounted under /v1/. Adding /v2/ later requires no structural change.
- Drizzle schema as source of truth — Column types are inferred; no separate type definitions for DB rows.
- Three-layer backend architecture — strict separation of concerns:
  - Route — Hono-specific wiring. Middleware, validation, HTTP method, URL path. Reads validated input, calls the service, returns the response. No business logic.
  - Service — owns business logic and orchestration. Calls one or more repositories. No Hono types. The layer that grows when features get complex.
  - Repository — all DB access lives here. Accepts a DB instance so it can be constructed with a mock in tests.
- Crash-fast env validation — Each app has an env.ts that parses process.env / import.meta.env with Zod and exits on failure before any server starts.
- Docker Compose service order — db (with healthcheck) → api → web. The API runs drizzle-kit migrate as an entrypoint step before starting the server
- Multi environment ready(local, development, production)
- Use prettier, implement typescript best practices
- Generate a readme with startup instructions

## Folder Structure

```
/
├── docker-compose.yml
├── package.json                  # workspace root
├── bunfig.toml
├── .env.example
│
├── packages/
│   └── types/                    # shared request/response types
│       ├── package.json
│       └── src/
│           └── index.ts          # exports all shared types
│
├── apps/
│   ├── api/
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── index.ts          # Hono app entry, mounts versioned routers
│   │   │   ├── db/
│   │   │   │   ├── client.ts     # drizzle client singleton
│   │   │   │   ├── schema/
│   │   │   │   │   └── users.ts  # drizzle table definitions (domain models)
│   │   │   │   └── migrations/   # drizzle migration files
│   │   │   ├── routes/
│   │   │   │   └── v1/
│   │   │   │       ├── index.ts         # mounts v1 routes
│   │   │   │       └── users.routes.ts  # Hono router, request parsing, response shaping
│   │   │   ├── services/
│   │   │   │   └── users.service.ts     # business logic, operates on domain models
│   │   │   └── repositories/
│   │   │       └── users.repository.ts  # drizzle queries only
│   │   │   └── middleware/
│   │   │       └── error.ts      # global error handler
│   │   └── drizzle.config.ts
│   │
│   └── web/
│       ├── package.json
│       ├── Dockerfile
│       ├── index.html
│       ├── vite.config.ts
│       └── src/
│           ├── main.tsx
│           └── pages/
│               └── UsersPage.tsx # single example page
```

---

## Monorepo Setup

**`/package.json`**
```json
{
  "name": "monorepo",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "docker compose up -d db && bun run --filter '*' dev",
    "build": "bun run --filter '*' build"
  }
}
```

**`packages/types/package.json`**
```json
{
  "name": "@repo/types",
  "module": "src/index.ts",
  "exports": { ".": "./src/index.ts" }
}
```

---

## Shared Types (`packages/types/src/index.ts`)

Define **only request/response shapes** here. Never import Drizzle types.

```ts
// Request/response models — no DB concerns
export interface UserResponse {
  id: string;
  name: string;
  email: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
}
```

---

## Backend (`apps/api`)

### Entry point (`src/index.ts`)

```ts
import { Hono } from 'hono'
import { errorMiddleware } from './middleware/error'
import v1 from './routes/v1'

// ...

const app = new Hono()
app.use('*', errorMiddleware)
app.route('/api/v1', v1)

export default { port: 3000, fetch: app.fetch }
```

### Version router (`src/routes/v1/index.ts`)

```ts
import { Hono } from 'hono'
import usersRouter from './users.routes'

const v1 = new Hono()
v1.route('/users', usersRouter)

export default v1
```

### Repository (`src/repositories/users.repository.ts`)

Owns all Drizzle queries. Returns **domain/DB models** (inferred Drizzle types).

```ts
import { db } from '../db/client'
import { users } from '../db/schema/users'

export async function list() {
  return db.select().from(users)
}

export async function insert(data: { name: string; email: string }) {
  const [user] = await db.insert(users).values(data).returning()
  return user
}
```

### Service (`src/services/users.service.ts`)

Contains business logic. Maps domain models to response types.

```ts
import type { UserResponse, CreateUserRequest } from '@repo/types'
import * as repo from '../repositories/users.repository'

export async function list(): Promise<UserResponse[]> {
  const rows = await repo.list()
  return rows.map(({ id, name, email }) => ({ id, name, email }))
}

export async function create(data: CreateUserRequest): Promise<UserResponse> {
  const row = await repo.insert(data)
  return { id: row.id, name: row.name, email: row.email }
}
```

### Routes (`src/routes/v1/users.routes.ts`)

Handles HTTP concerns only: parsing, validation, response shaping.

```ts
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import * as service from '../../services/users.service'

const router = new Hono()

const createUserSchema = z.object({ name: z.string(), email: z.string().email() })

router.get('/', async (c) => {
  const users = await service.list()
  return c.json(users)
})

router.post('/', zValidator('json', createUserSchema), async (c) => {
  const body = c.req.valid('json')
  const user = await service.create(body)
  return c.json(user, 201)
})

export default router
```

### Database schema (`src/db/schema/users.ts`)

```ts
import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
```

Domain fields like `createdAt` live here but are **not exposed** in `UserResponse`.

### DB client (`src/db/client.ts`)

```ts
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
export const db = drizzle(pool)
```

---

## Frontend (`apps/web`)

Minimal Vite + React app. Consumes `@repo/types` for typed fetch calls.

**`src/pages/UsersPage.tsx`**
```tsx
import { useEffect, useState } from 'react'
import type { UserResponse } from '@repo/types'

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([])

  useEffect(() => {
    fetch('/api/v1/users').then(r => r.json()).then(setUsers)
  }, [])

  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name} — {u.email}</li>)}
    </ul>
  )
}
```

**`vite.config.ts`** — proxy API calls to the backend in dev:
```ts
export default {
  server: { proxy: { '/api': 'http://localhost:3000' } }
}
```

---

## Docker

**`docker-compose.yml`**
```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: app
    ports:
      - "5432:5432"

  api:
    build: ./apps/api
    environment:
      DATABASE_URL: postgres://app:app@db:5432/app
    ports:
      - "3000:3000"
    depends_on:
      - db

  web:
    build: ./apps/web
    ports:
      - "5173:80"
    depends_on:
      - api
```

**`apps/api/Dockerfile`**
```dockerfile
FROM oven/bun:1 AS base
WORKDIR /app
COPY package.json bunfig.toml ./
COPY packages/ packages/
COPY apps/api/ apps/api/
RUN bun install --frozen-lockfile
RUN bun run --filter api build
CMD ["bun", "run", "apps/api/src/index.ts"]
```

**`apps/web/Dockerfile`**
```dockerfile
FROM oven/bun:1 AS builder
WORKDIR /app
COPY package.json bunfig.toml ./
COPY packages/ packages/
COPY apps/web/ apps/web/
RUN bun install --frozen-lockfile
RUN bun run --filter web build

FROM nginx:alpine
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
```

---

## Key Architectural Rules

1. **Layer boundaries**: Routes call Services, Services call Repositories. No layer skips.
2. **Model separation**: Drizzle schema types (domain) never leave the service layer. Only `@repo/types` shapes cross the API boundary.
3. **Versioning**: Versioning is scoped to routes only. All routes live under `src/routes/v1/`. Adding v2 means a new `src/routes/v2/` directory mounted at `/api/v2`. Services and repositories are version-agnostic.
4. **Shared types**: `@repo/types` contains only plain TS interfaces — no runtime deps, no Drizzle, no Hono.
5. **Single source of truth for DB**: All queries go through repositories. Services contain no SQL.

## Key rules: 
1. The projects should run out the box
2. Each project should be independently "debugable"
