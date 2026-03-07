FROM oven/bun:1 AS base
WORKDIR /app

# Copy workspace manifests and install deps
COPY package.json bunfig.toml ./
COPY packages/types/package.json packages/types/
COPY apps/api/package.json apps/api/
RUN bun install

# Copy source
COPY packages/ packages/
COPY apps/api/ apps/api/

WORKDIR /app/apps/api
EXPOSE 3000

ENTRYPOINT ["sh", "entrypoint.sh"]
