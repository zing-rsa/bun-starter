# Bun Starter

A full-stack monorepo boilerplate using Bun, Hono, React (Vite), PostgreSQL, and Drizzle ORM.

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Bun |
| Backend | Hono |
| Frontend | React + Vite |
| Database | PostgreSQL + Drizzle ORM |
| Shared types | `@bun-starter/types` |
| Containerization | Docker + Docker Compose |
| Package manager | Bun workspaces |

## Project Structure

```
/
├── apps/
│   ├── core-api/   # Hono API (port 3000)
│   └── core-web/   # React SPA (port 5173)
└── packages/
    └── types/      # Shared request/response types
```

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) >= 1.0
- [Docker](https://www.docker.com) + Docker Compose

### Local Development

1. **Install dependencies**

   ```sh
   bun install
   ```

2. **Set up environment**

   ```sh
   cp apps/core-api/.env.example apps/core-api/.env
   cp apps/core-web/.env.example apps/core-web/.env
   ```

3. **Start everything** (starts Postgres, runs migrations, then starts API + Web)

   ```sh
   bun run dev
   ```

   - API: http://localhost:3000
   - Web: http://localhost:5173
   - Health check: http://localhost:3000/api/health

### Run with Docker Compose (production-like)

```sh
docker compose up --build
```

- Web: http://localhost:5173
- API: http://localhost:3000

### Database

```sh
# Generate migrations after schema changes
bun run --filter '@bun-starter/api' db:generate

# Run migrations manually
bun run --filter '@bun-starter/api' db:migrate

# Open Drizzle Studio
bun run --filter '@bun-starter/api' db:studio
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/v1/users` | List all users |
| POST | `/api/v1/users` | Create a user |

### Create a user

```sh
curl -X POST http://localhost:3000/api/v1/users \
  -H 'Content-Type: application/json' \
  -d '{"name": "Alice", "email": "alice@example.com"}'
```

## Architecture

- **Route** — HTTP wiring only. Validates input, calls service, returns response.
- **Service** — Business logic. Maps DB models to API response types.
- **Repository** — All database queries. No business logic.
- **`@bun-starter/types`** — Shared request/response interfaces. No DB or framework deps.

The frontend uses [Hono RPC](https://hono.dev/docs/guides/rpc) (`hc<AppType>`) for end-to-end type-safe API calls — no codegen required.
