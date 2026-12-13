# ADR-0002: Payload 3 + PostgreSQL as the CMS

**Date**: 2026-12-13 · **Status**: accepted, spike-verified in W1 — C02 PASS 2026-12-13, Payload 3.96.0 + postgres:16-alpine on Next 16.5.1, /admin login renders (docs/spike-c02.md) · **Deciders**: Alfred

## Context
PLAN.md §5/§7 names Payload CMS + PostgreSQL as candidate, subject to a compatibility spike (C02), with an approved alternative allowed if disproportionate. Payload 3.96 peers on graphql ^16.8.1; host Docker is available for a local Postgres 16.

## Decision
Payload 3.96 with @payloadcms/db-postgres, mounted in the Next app at /admin, collections per PLAN §5. Dev database via docker-compose (postgres:16-alpine, healthchecked). Migrations forward-only per ECC database-migrations skill.

## Alternatives Considered
### File/JSON content store + custom admin
- **Pros**: zero DB ops. **Cons**: no roles, audit trail, revalidation hooks for free; we'd rebuild CMS semantics. **Why not**: PLAN demands draft/review/publish, roles, audit.
### Sanity/Contentful (hosted)
- **Pros**: managed. **Cons**: external dependency, cost, data residency questions for club records. **Why not**: self-hosted keeps everything on the existing Coolify/Traefik pattern.

## Consequences
Positive: batteries-included admin, auth, revisions. Negative: Payload/Next-16 compatibility must hold — W1 spike is the gate; if it fails, fallback is Drizzle + Postgres + a thin admin (recorded here, re-spike required).
