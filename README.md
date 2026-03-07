# Bun Monorepo Starter

A full-stack monorepo boilerplate with end-to-end type safety.

| Layer | Technology |
|-------|-----------|
| Runtime | Bun |
| Backend | Hono |
| Frontend | React + Vite |
| Database | PostgreSQL + Drizzle ORM |
| Shared types | `@repo/types` (internal package) |
| Containerisation | Docker + Docker Compose |

## Prerequisites

- [Bun](https://bun.sh) >= 1.0
- [Docker](https://www.docker.com) + Docker Compose

## Project structure

```
/
├── docker-compose.yml
├── package.json          # workspace root
├── bunfig.toml
├── .env.example
├── tsconfig.base.json
│
├── packages/
│   └── types/            # @repo/types — plain TS interfaces shared by api + web
│
└── apps/
    ├── api/              # Hono API on port 3000
    └── web/              # React/Vite frontend on port 5173
```

## Quick start (local dev)

```bash
# 1. Install dependencies
bun install

# 2. Set up environment
cp .env.example .env      # values are correct for the docker-compose db

# 3. Start the database
docker compose up -d db

# 4. Push the schema to the database
cd apps/api && bun run db:push && cd ../..

# 5. Start all services in watch mode
bun run dev
```

The API is available at `http://localhost:3000` and the frontend at `http://localhost:5173`.
Vite proxies `/api` requests to the API so the frontend needs no CORS configuration.

## Running with Docker Compose

```bash
docker compose up --build
```

Services start in order: `db` (with healthcheck) → `api` (runs `drizzle-kit push` then starts) → `web`.

| Service | URL |
|---------|-----|
| Web | http://localhost:5173 |
| API | http://localhost:3000 |
| DB | localhost:5432 |

## API routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/v1/users` | List all users |
| POST | `/api/v1/users` | Create a user |

### Create a user

```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com"}'
```

## Database

Drizzle ORM is the single source of truth for the schema.

```bash
# Generate a migration from schema changes
cd apps/api && bun run db:generate

# Apply pending migrations
cd apps/api && bun run db:migrate

# Push schema directly (dev shortcut, no migration files)
cd apps/api && bun run db:push

# Open Drizzle Studio (DB GUI)
cd apps/api && bun run db:studio
```

> For production deployments, prefer `db:generate` + `db:migrate` over `db:push`.

## Architecture

### Layer boundaries (strictly enforced)

```
Route → Service → Repository → Database
```

- **Route** (`src/routes/v1/`): HTTP concerns only — parsing, validation, response shaping. No business logic.
- **Service** (`src/services/`): Business logic and orchestration. No Hono types.
- **Repository** (`src/repositories/`): All Drizzle queries. No business logic.

### Type flow

```
Drizzle schema (DB types)
  └─ Repository returns domain types
       └─ Service maps to @repo/types shapes
            └─ Route serialises to JSON
                 └─ Frontend receives typed response via hc<AppType>()
```

`@repo/types` contains only plain TypeScript interfaces — no Drizzle, no Hono, no runtime dependencies.

### Hono RPC

The backend exports `AppType` from `apps/api/src/index.ts`. The frontend imports it as a **type-only** import (erased at compile time) and uses `hc<AppType>()` for end-to-end type-safe API calls — no codegen required.

### Versioning

All routes live under `src/routes/v1/`. Adding v2 means a new `src/routes/v2/` directory mounted at `/api/v2`. Services and repositories are version-agnostic.

### Environment validation

Both apps validate their environment variables with Zod at startup and crash with a clear error message if any are missing.

## Adding a new resource

1. Add the Drizzle table to `apps/api/src/db/schema/<resource>.ts`
2. Add interfaces to `packages/types/src/index.ts`
3. Create `apps/api/src/repositories/<resource>.repository.ts`
4. Create `apps/api/src/services/<resource>.service.ts`
5. Create `apps/api/src/routes/v1/<resource>.routes.ts`
6. Mount the router in `apps/api/src/routes/v1/index.ts`
7. Run `bun run db:generate && bun run db:migrate` inside `apps/api`
