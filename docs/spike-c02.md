# C02 spike — Payload 3.96 + PostgreSQL 16 inside Next 16.5

**Date:** 2026-12-13 · **Verdict: PASS** · **Owner:** W1 minion

## What was tested

- Payload 3.96.0 (`payload`, `@payloadcms/next`, `@payloadcms/db-postgres`) + `graphql` 16.15.0
  mounted in the Next 16.5.1 App Router app at `/admin` (route group `src/app/(payload)`,
  GraphQL at `/api/graphql`), against `postgres:16-alpine` from docker-compose.
- Minimal config: `Users` (auth) + `Spikes` collections, postgres adapter via `DATABASE_URL`,
  `push` gated on `PAYLOAD_DB_PUSH=true`.
- Admin user created via Local API (`scripts/create-admin.ts`), then `/admin` verified.

## Evidence

- `docker compose up -d --build`: app, db, mailpit all healthy; app HEALTHCHECK on
  `/api/health` green.
- `curl http://localhost:3000/` → 200; `/api/health` → 200 `{"status":"ok"}`.
- `curl http://localhost:3000/admin` → 200 (RSC redirect shell to `/admin/login`).
- `curl http://localhost:3000/admin/login` → 200, `<title>Login - Payload</title>`,
  login view props (`prefillEmail`, `prefillPassword`) present in the RSC flight payload.
- `npm run build` green with `/admin/[[...segments]]` as Partial Prerender route.

## Versions

| Package | Version |
| --- | --- |
| next | 16.5.1 |
| react / react-dom | 19.3.1 |
| payload | 3.96.0 |
| @payloadcms/next | 3.96.0 |
| @payloadcms/db-postgres | 3.96.0 |
| graphql | 16.15.0 |
| postgres image | postgres:16-alpine |
| node image | node:26-alpine |
| tailwindcss | 4.3.3 |
| vitest | 5.1.2 |

## Friction (all resolved, none blocking)

1. `@payloadcms/next` latest (3.91.0) peers on `payload@3.91.0`; pinned all Payload
   packages to 3.96.0 to match the ADR.
2. vitest 5 peerOptional `@types/node ^22 || >=24` conflicted with scaffold's `^20`;
   bumped `@types/node` to `^24`.
3. Next 16 Cache Components blocked prerender of `/admin` (runtime data); fixed with
   `export const instant = false` on the admin page.
4. `tsx` ran scripts as CJS: payload's `bin/loadEnv` interop broke and top-level await
   failed; fixed by setting `"type": "module"` in package.json.
5. Host port 5433 taken by `langfuse-postgres-1`; 5434 then shadowed by
   `com.docker.backend`; db published on host **15432** instead (deviation from plan).
6. Docker default address pools exhausted; compose network pinned to `10.250.0.0/24`.
7. drizzle `push` prompts interactively when stray tables exist in the database;
   resolved by dropping the stray table. Push is dev-only (`PAYLOAD_DB_PUSH`);
   production uses forward-only migrations per ADR-0002.

## Conclusion

Payload 3.96 + PostgreSQL 16 is compatible with Next 16.5 App Router at `/admin`.
ADR-0002 stands; no fallback to Drizzle+Postgres stub needed.