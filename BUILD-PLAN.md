# Build plan — Kimbolton Castle Rotary Club website

**Owner:** Alfred (planning) · **Execution:** minion subagents in gated waves · **Date:** 2026-12-13
**Grounding:** PLAN.md (scope/gates), TODO.md (task IDs), docs/source-registry.md (verified feeds), ECC skills loaded by planner.

## Stack decisions (see docs/adr/)

- Next.js 16.5 App Router, React 19, TypeScript strict, Tailwind v4, shadcn/ui (Radix), zod. Node >= 20.9 (host has 26).
- CMS: Payload 3.96 + PostgreSQL 16 (Docker for dev). Spike-verified in W1; fallback in ADR-0002.
- Server-capable standalone container (not static export): CMS, forms, ingestion need server functions.
- Feeds: verified endpoints only — rotary.org/rss.xml (RSS), rotarygbi.org/feed/ (RSS), district calendar.php inline JS array (adapter, permission pending), district magazine = manual curation.

## Waves and file ownership (no overlap; conflicts are integration bugs)

### W1 — Scaffold (1 minion; gates everything)
Owns: `package.json`, lockfile, `tsconfig.json`, `next.config.ts`, Tailwind/PostCSS, ESLint/Prettier, `vitest.config.ts`, `src/app/layout.tsx`, `src/styles/**`, `src/components/ui/**` (primitives only), `docker-compose.yml` (app+db+mailpit), `Dockerfile` (multi-stage, non-root), `.dockerignore`, `.env.example`, `.github/workflows/ci.yml`, `docs/adr/**`.
Gate: `npm run build` green; `npm run lint` clean; `docker compose up` serves `/` and `/api/health`; Payload admin mounts at `/admin` against the compose Postgres (spike result recorded in ADR-0002).

### W2 — Build (4 minions, parallel, disjoint)
- **W2-cms** owns `src/collections/**`, `src/payload/**`, `src/app/(cms)/**`, `src/migrations/**`: collections per PLAN §5 (News, Projects, Events, People, Impact, Reports, Opportunities, Media, Sources, ImportedItems, Enquiries), roles, draft/publish, revalidation hook.
- **W2-feeds** owns `src/lib/feeds/**`, `src/jobs/**`, `src/app/rss.xml/**`, `src/app/feeds/**`, `src/app/api/health/**`: adapters (RSS parse w/ XXE off, district inline-array parser), normalised schema, idempotent upsert, worker w/ lock+backoff, last-good cache, /rss.xml + /feeds/events.ics.
- **W2-frontend** owns `src/app/(public)/**`, `src/components/sections/**`: all P0 routes from PLAN §4, homepage sequence, news hub w/ 4-source filters, calendar, forms (server actions, zod, rate limit), legal pages, 404/empty states.
- **W2-content** owns `content/seed/**`, `scripts/seed.ts`: migrate the 5 Fayre Rotary slugs + club facts into seed records; provenance fields; no invented figures.
Gate per minion: its own unit tests green; `npm run build` still green at wave end.

### W3 — Review (5 minions, parallel, read-only)
code-reviewer, typescript-reviewer, security-reviewer, silent-failure-hunter, performance-optimizer. Each writes `docs/review/<skill>.md` with file:line findings. No code edits.

### W4 — Fix + E2E (2 minions)
- **fixer** applies W3 findings (owns everything W3 flagged).
- **e2e** owns `tests/e2e/**`, `playwright.config.ts`: journeys per PLAN §8 (nav, forms, news filters, calendar, admin publish, feeds), axe scans, mobile viewport. Runs against `npm run dev`.
Gate: full suite green; axe critical/serious = 0.

### W5 — Integrate (Alfred)
Run all gates, commit per wave (conventional commits), push, update TODO.md with evidence, record blockers.

## Conventions (ECC coding-standards + git-workflow)
Conventional commits; trunk-based short-lived branches per wave merged to main after gate; no secrets in repo (.env.example only); immutability defaults; zod at every boundary; typed errors per error-handling skill; no silent catches.

**Worktrees (W2+):** each parallel minion gets its own `git worktree add ../kcrc-w2-<name> -b w2/<name>` off main — never a shared working tree (shared index = integration bugs). `node_modules` is a PowerShell junction to the main checkout's node_modules where package.json/lock are identical (verified per worktree before junctioning). Each minion commits on its branch, runs its gates in its own worktree, and merges to main sequentially in wave order after gates pass (fast-forward check `git merge-base --is-ancestor` before each merge). W1 is solo, so it works the single tree on main. Docker: only one compose stack at a time; W2-cms uses `-p kcrc-cms` and host pg port 5434 to avoid clashing with W1's 5433.

## Acceptance (definition of done for this build)
- [ ] `npm run build`, `lint`, `test`, E2E all green on a clean clone + `docker compose up`.
- [ ] All P0 public routes render with seeded content; news hub shows all four levels; calendar shows district events.
- [ ] /rss.xml and /feeds/events.ics validate (correct MIME, items, UIDs).
- [ ] Admin at /admin authenticated; draft→publish→revalidate works.
- [ ] Forms validate, rate-limit, and deliver to mailpit in dev.
- [ ] axe: 0 critical/serious; mobile viewport clean.
- [ ] Docker image builds non-root; health endpoint green.
