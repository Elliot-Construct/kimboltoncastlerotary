# syntax=docker/dockerfile:1

# ---- deps ----
FROM node:26-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---- build ----
FROM node:26-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG PREVIEW_DEPLOYMENT=0
ENV NEXT_TELEMETRY_DISABLED=1 PREVIEW_DEPLOYMENT=$PREVIEW_DEPLOYMENT
# Build-time config collection (payload.config.ts) requires these.
ENV DATABASE_URL=postgres://build:build@localhost:5432/build PAYLOAD_SECRET=build-placeholder-only
RUN npm run build

# ---- production ----
FROM node:26-alpine AS production
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup
# Turbopack nests the standalone trace under a project-named directory.
COPY --from=build --chown=appuser:appgroup /app/.next/standalone ./kimboltoncastlerotary
COPY --from=build --chown=appuser:appgroup /app/.next/static ./kimboltoncastlerotary/app/.next/static
COPY --from=build --chown=appuser:appgroup /app/public ./kimboltoncastlerotary/app/public
WORKDIR /app/kimboltoncastlerotary/app
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]

# ---- feeds worker ----
# Long-lived scheduler process (scripts/schedule-feeds.ts): hourly news,
# six-hourly district events. Shares the compose network/DB with `app`.
FROM node:26-alpine AS worker
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json ./
COPY src ./src
COPY scripts ./scripts
RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup
USER appuser
CMD ["npx", "tsx", "scripts/schedule-feeds.ts"]