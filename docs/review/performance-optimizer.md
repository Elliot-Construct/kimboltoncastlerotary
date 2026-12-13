# Performance Review — kimboltoncastlerotary (W3)

- **Repo:** `C:\Users\Elliot\DataWyse\workspace\kimboltoncastlerotary` @ `4e0c2ed` (main), read-only review
- **Reviewer:** performance-optimizer skill (ECC), 2026-12-13
- **Scope:** bundle weight (motion/aceternity picks), image strategy, font loading, cache boundaries (`cacheComponents`), feed fetch on request vs worker, N+1 in payload queries, revalidate scoping
- **REFLEX:** advisory call attempted via `mcp__reflex__ask`; gateway returned 503 twice (`REFLEX_MODEL_UNAVAILABLE`, then `REFLEX_VRAM_FLUSH_FAILED`). No probabilities available; findings below stand on code evidence alone.

## Verdict

The app is lean where it counts (no aceternity, no heavy runtime deps actually imported, self-hosted fonts, bounded feed fetches, worker-side ingestion with no request-time upstream fetch), but the caching layer is declared and never used: `cacheComponents: true` with zero `use cache` directives, a revalidate hook that purges a tag nothing sets, and a feed worker that nothing schedules. Those three are the headline issues.

## Findings (top 20, by severity)

### 1. HIGH — `cacheComponents` enabled but never used
**File:** `next.config.ts:6` (`cacheComponents: true`); zero matches for `use cache` / `cacheLife` / `cacheTag` across `src/`.
**Impact:** every public route renders per request; ADR-0003 ("Public pages statically generated/cached with controlled revalidation on publish") is not realised. The only caching directives in the app are the two `connection()` calls on feed routes.
**Fix:** wrap page/section renders in `use cache` with `cacheLife(...)` (e.g. `cacheLife('hours')` for content pages, `cacheLife('min')` for lists) and `cacheTag(SITE_REVALIDATE_TAG)` so the existing publish hook has something to purge.

### 2. HIGH — publish-time revalidation is a no-op
**File:** `src/payload/hooks/revalidate.ts:13` — `revalidateTag(SITE_REVALIDATE_TAG, "max")`; no `cacheTag(SITE_REVALIDATE_TAG)` exists anywhere in `src/`.
**Impact:** `publishRevalidate`/`deleteRevalidate` fire on every published change but purge a tag no render ever carries; cached renders (once finding 1 is fixed) would go stale until TTL.
**Fix:** pair with finding 1 — tag the cached renders; alternatively switch to `revalidatePath` per route if component caching is not adopted.

### 3. HIGH — feed worker is never scheduled
**File:** `src/jobs/feed-sync.ts:39` (`runFeeds`) has no callers: no cron route, no scheduler service in `docker-compose.yml`/`docker-compose.w2.yml`, no script in `scripts/`.
**Impact:** ADR-0004's hourly/6-hourly sync never runs in production; `/rss.xml` and `/feeds/events.ics` render from an always-empty store.
**Fix:** add a cron-triggered route or external timer invoking `runFeeds()`; the `InMemoryLockStore` guard already makes overlapping runs safe.

### 4. HIGH — feed store is in-process memory
**File:** `src/jobs/feed-sync.ts:18-28` (`sharedStore ??= new InMemoryFeedStore()`); `src/lib/feeds/store.ts:34` (`InMemoryFeedStore`).
**Impact:** ingested entries are lost on restart and not shared across instances; the W2-cms seam ("swap the in-memory store for a Payload-backed implementation") is unwired, so findings 3 and 4 compound: feeds are empty and volatile.
**Fix:** implement `FeedStore` over the Payload/Postgres collections (ImportedItems exists for this) behind the same interface.

### 5. MEDIUM — worker upserts are sequential per entry
**File:** `src/lib/feeds/worker.ts:98-103` — `for (const entry of entries) { await safeUpsert(...) }`.
**Impact:** fine for the in-memory store; once the store is Postgres-backed this is N sequential round-trips per feed (district calendar alone has ~268 events).
**Fix:** batch upsert (single multi-row statement) or bounded-concurrency `Promise.all` per adapter.

### 6. MEDIUM — 138 KB SVG logo served at 48×48
**File:** `public/brand/kimbolton-castle-rotary-logo.svg` (138,787 bytes); rendered via `next/image` at `src/components/sections/site-header.tsx:36-42` (`width={48} height={48} priority`).
**Impact:** `next/image` does not rasterise SVGs, so every page ships the full 138 KB for a 40 px mark.
**Fix:** run svgo (or re-export optimized); if the artwork is complex, ship a small raster/PNG fallback at 2× and keep SVG for print scales.

### 7. MEDIUM — Geist_Mono loaded but unused
**File:** `src/app/layout.tsx:11-14` (`Geist_Mono`); `src/app/globals.css:18` maps `--font-mono`, but no component applies `font-mono`.
**Impact:** one wasted font file per visitor.
**Fix:** drop `Geist_Mono` until a mono use exists, or apply it where intended.

### 8. MEDIUM — `motion` declared but never imported
**File:** `package.json:23` (`"motion": "^15.0.2"`); zero `motion`/`motion/react` imports in `src/` (homepage comment at `src/app/(public)/page.tsx:22-23` says "motion-free").
**Impact:** dead dependency; ADR-0001 flagged "bundle discipline needed for Motion/Aceternity picks" — neither pick has landed, but the install weight remains.
**Fix:** remove `motion` from dependencies until an animation is actually added; when added, import per-component (`motion/react`) and keep it out of the initial bundle via `dynamic()`.

### 9. MEDIUM — `tw-animate-css` imported, no animation utilities used
**File:** `src/app/globals.css:2` (`@import "tw-animate-css"`); no `animate-*` classes in any `.tsx`.
**Impact:** dead CSS in the critical stylesheet.
**Fix:** remove the import until animations are introduced.

### 10. MEDIUM — no `images` config for the CMS media that is coming
**File:** `next.config.ts` (no `images` block); `src/payload/collections/Media.ts` exists but no page renders media yet.
**Impact:** when Media-backed images land there will be no `formats`/`remotePatterns`/`minimumCacheTTL` guidance; external feed imagery would 400 through the optimizer.
**Fix:** add an `images` block (AVIF/WebP, allow-listed remote patterns) before the first media render ships.

### 11. LOW — feed routes are fully dynamic by design; only CDN cache is 5 min
**File:** `src/app/rss.xml/route.ts:28`, `src/app/feeds/events.ics/route.ts:40` (`await connection()`), both return `Cache-Control: public, max-age=300`.
**Impact:** acceptable (store changes with ingestion), but every request re-renders; no server-side regeneration throttle.
**Fix:** optional — wrap the render in `use cache` + `cacheLife('min')` keyed on store revision instead of raw per-request rendering.

### 12. LOW — rss.xml sorts the whole store per request before slicing
**File:** `src/app/rss.xml/route.ts:35-41` (filter → sort → `slice(0, 50)`).
**Impact:** O(n log n) per request over all stored entries; negligible at current volume, grows with ingestion.
**Fix:** push ordering/limit into the store query once it is DB-backed.

### 13. LOW — `shadcn` CLI in runtime dependencies
**File:** `package.json:29`.
**Impact:** install/deploy weight only; no bundle effect.
**Fix:** move to `devDependencies`.

### 14. LOW — no `poweredByHeader: false`, no compression/format tuning
**File:** `next.config.ts`.
**Impact:** minor header/response hygiene.
**Fix:** add `poweredByHeader: false`; consider `compress` defaults as-is.

### 15. LOW — rate limiter is per-process
**File:** `src/lib/forms/rate-limit.ts:10` (module-level `Map`).
**Impact:** per-replica counters; documented as sufficient for current single-process deployment.
**Fix:** revisit if the app scales beyond one instance (Postgres or Redis counter).

### 16. LOW — feed lock is single-process
**File:** `src/lib/feeds/worker.ts:24` (`InMemoryLockStore`, comment acknowledges the swap).
**Impact:** two instances could sync concurrently once deployed multi-replica.
**Fix:** Postgres advisory-lock implementation per the comment before scaling out.

### 17. INFO — no N+1 in payload queries (current state)
**Evidence:** public pages render from static `src/lib/content/data.ts`; no `payload.find` loops anywhere in `src/app`/`src/components`; GraphQL route is stock (`src/app/(payload)/api/graphql/route.ts`).
**Fix/Watch:** when pages move to CMS queries, select only needed fields and use `depth`/joins instead of per-item lookups.

### 18. INFO — font loading otherwise sound
**Evidence:** `src/app/layout.tsx:5-14` — `next/font/google`, latin-only subsets, explicit fallbacks, default `display: swap`; self-hosted at build, no render-blocking Google Fonts link.

### 19. INFO — deployment image is lean
**Evidence:** `Dockerfile` — multi-stage, `output: "standalone"` (`next.config.ts:8`), non-root user, healthcheck; `.dockerignore` present.

### 20. INFO — homepage per-render filtering is trivial
**Evidence:** `src/app/(public)/page.tsx:26-31` — in-memory filters/slices over seed data; no memoisation needed until data is DB-backed and large.

## Counts

| Severity | Count |
|----------|-------|
| High     | 4     |
| Medium   | 6     |
| Low      | 7     |
| Info     | 3     |
| **Total**| **20**|

## Worst three

1. **#1 `cacheComponents` enabled but unused** — the app pays for dynamic rendering on every page while ADR-0003 promises cached/static public pages.
2. **#2 revalidate tag purged but never set** — publish-time cache invalidation is wired but inert; fixing #1 without #2 leaves stale content.
3. **#3 feed worker never scheduled** — `/rss.xml` and `/feeds/events.ics` are permanently empty in production; combined with #4 (in-memory store) the whole feed pipeline is inert.