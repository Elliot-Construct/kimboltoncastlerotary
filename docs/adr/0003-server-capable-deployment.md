# ADR-0003: Server-capable standalone container, not static export

**Date**: 2026-12-13 · **Status**: accepted · **Deciders**: Alfred

## Context
PLAN.md §7: CMS, secure forms, preview/revalidation and ingestion require server functions; the Fayre's static-only export is explicitly not the model. Hosting shares Coolify/Traefik with the Fayre, so isolation and resource limits matter.

## Decision
Next.js standalone output in a multi-stage non-root Docker image (ECC docker-patterns), docker-compose for dev (app + postgres + mailpit), health/readiness endpoint, persistent media volume, worker isolated from request traffic. Public pages statically generated/cached with controlled revalidation on publish.

## Alternatives Considered
### Static export + edge functions
- **Pros**: cheap CDN serving. **Cons**: no server actions for forms, no revalidation hooks, worker scheduling awkward. **Why not**: fails P0 form and CMS requirements.
### Serverless (Vercel)
- **Pros**: zero ops. **Cons**: PLAN says do not deploy to Vercel by default; shares nothing with Fayre pattern. **Why not**: explicit plan constraint.

## Consequences
Positive: one deployable unit matching house pattern. Negative: image must carry Postgres client + media volume; resource contention with Fayre must be measured (H13).
