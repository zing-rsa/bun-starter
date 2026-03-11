FROM oven/bun:1-alpine AS base
WORKDIR /app

# Copy workspace manifests first for layer caching
COPY package.json bunfig.toml bun.lock* ./
COPY packages/types/package.json ./packages/types/
COPY apps/core-api/package.json ./apps/core-api/

RUN bun install

# Copy source
COPY tsconfig.base.json ./
COPY packages/types ./packages/types
COPY apps/core-api ./apps/core-api

WORKDIR /app/apps/core-api
RUN chmod +x entrypoint.sh

EXPOSE 3000
ENTRYPOINT ["./entrypoint.sh"]
