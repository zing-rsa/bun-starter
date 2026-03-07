FROM oven/bun:1 AS builder
WORKDIR /app

# Copy workspace manifests and install deps
COPY package.json bunfig.toml ./
COPY packages/types/package.json packages/types/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN bun install

# Copy source
COPY packages/ packages/
COPY apps/api/ apps/api/
COPY apps/web/ apps/web/

RUN bun run --filter @repo/web build

FROM nginx:alpine
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
