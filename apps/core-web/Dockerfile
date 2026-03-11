FROM oven/bun:1-alpine AS builder
WORKDIR /app

# Copy workspace manifests first for layer caching
COPY package.json bunfig.toml bun.lock* ./
COPY packages/types/package.json ./packages/types/
COPY apps/core-web/package.json ./apps/core-web/

RUN bun install

# Copy source
COPY tsconfig.base.json ./
COPY packages/types ./packages/types
COPY apps/core-web ./apps/core-web

WORKDIR /app/apps/core-web
RUN bun run build

FROM nginx:alpine
COPY --from=builder /app/apps/core-web/dist /usr/share/nginx/html
COPY apps/core-web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
