# W3 code review — general review of merged website

Reviewer: code-reviewer (ECC) · Date: 2026-12-13 · Scope: whole `src/` tree vs PLAN.md / BUILD-PLAN.md conventions (coding-standards: naming, immutability, DRY/YAGNI, error handling). Read-only; no code edited.

Severity scale: blocker / major / minor. Top 25 findings.

## Blockers

### B1 — Feed ingestion never runs; public feeds and hub are permanently empty
- `src/jobs/feed-sync.ts:50` — `runFeeds()` is exported but nothing calls it: no cron route, no scheduler wiring, no `instrumentation.ts`. BUILD-PLAN W2-feeds says "Triggered by the scheduler (cron route or external timer)".
- Consequence: `src/app/rss.xml/route.ts:29` and `src/app/feeds/events.ics/route.ts:41` read an in-memory store that is only ever populated by tests, so both endpoints serve empty documents in production. The news hub (`src/app/(public)/news/page.tsx:45`) and calendar (`src/app/(public)/whats-on/page.tsx:46`) read the static `NEWS`/`EVENTS` seeds, never the `ImportedItems` collection or the feed store, so the "connected news hub" and district-events calendar required by PLAN §6 are not wired end to end.
- Fix: add a scheduled trigger (cron route or Coolify timer) that calls `runFeeds()`, and read ingested items into the news hub / calendar (or document the manual-curation fallback per source).

### B2 — Revalidation hook is dead code; publishing never invalidates the public cache
- `src/payload/hooks/revalidate.ts:13` — `revalidateTag(SITE_REVALIDATE_TAG, "max")` fires on publish/unpublish/delete, but no public page ever tags its render with `kcrc-site` (no `use cache`, no `revalidateTag` anywhere in `src/app` or `src/components`).
- Failure mode: an editor publishes a news article; the hook runs, nothing is tagged, stale prerendered pages keep serving. The publish-workflow test (`src/payload/publish-workflow.test.ts:92`) passes because it mocks `next/cache`, masking the gap.
- Fix: tag the dynamic/public renders with `SITE_REVALIDATE_TAG` (e.g. `use cache` + `cacheTag`, or `revalidateTag` on the route segment), or drop the hook and use segment revalidation.

## Major

### M1 — Canonical domain inconsistent across the codebase
- `src/lib/content/site.ts:9` defaults `SITE_URL` to `https://kimboltoncastlerotaryclub.org`, but `src/app/rss.xml/route.ts:74,78` hardcode `kimboltoncastlerotary.org.uk`, `src/app/feeds/events.ics/route.ts:15` uses `ICS_DOMAIN = "kimboltoncastlerotary.org.uk"`, and `src/lib/feeds/http.ts:15` User-Agent cites `.org.uk`. PLAN §7 names `kimboltoncastlerotaryclub.org` as the candidate.
- Fix: derive all three from one `SITE_URL`/domain constant.

### M2 — Users collection readable by anonymous visitors
- `src/payload/collections/Users.ts:17` — `read: () => true` overrides Payload's admin-only default, so `GET /api/users` returns every user (email, name, roles) to anonymous clients. Least-privilege violation vs PLAN §5.
- Fix: `read: ({ req }) => Boolean(req.user)` (or administrator-only).

### M3 — /rss.xml freshness header reflects only one source
- `src/app/rss.xml/route.ts:69` — `cache.label("rotary-international", now)` hardcodes a single source while the feed aggregates all three. A healthy RI feed masks a dead GB&I/district feed.
- Fix: aggregate labels across sources (worst-of) or per-source.

### M4 — SMTP failures after connect are unhandled and leak the socket
- `src/lib/forms/mail.ts:111-131` — only `openSession` is wrapped in try/catch; the five `session.expect(...)` calls are not. A 4xx/5xx (e.g. mailbox rejected) rejects, `sendEnquiryMail` throws, `handleSubmit` (`src/lib/forms/actions.ts:85`) does not catch, so the server action throws instead of returning a friendly `FormState`. The socket is also never closed on that path.
- Fix: wrap the whole session in try/catch/finally, close the socket, return `{ ok: false, error }`.

### M5 — Email header injection via unsanitised subject
- `src/lib/forms/mail.ts:122` builds `Subject: ${opts.subject}` with no CRLF stripping; `src/lib/forms/actions.ts:88` interpolates the user-supplied `name`. A name containing `\r\n` injects headers.
- Fix: strip/encode CR and LF from subject (and From/To) before writing.

### M6 — Conditional-GET state is discarded every run
- `src/jobs/feed-sync.ts:36` — `buildAdapters()` constructs fresh adapters per call, so the per-adapter `conditional` ETag/Last-Modified closure (`src/lib/feeds/rss-adapter.ts:21`) resets each run; every sync refetches the full feed, defeating the conditional-GET design in PLAN §6.
- Fix: build adapters once and reuse, or persist conditional state in the store/cache.

### M7 — No sitemap.xml or robots.txt
- PLAN §4 lists `/sitemap.xml` and `/robots.txt` as P0 routes; neither `src/app/sitemap.ts` nor `src/app/robots.ts` exists.
- Fix: add both (sitemap from public routes; robots allowing public, disallowing `/admin`).

### M8 — Rate-limiter map grows without bound
- `src/lib/forms/rate-limit.ts:10` — `hits` is never pruned; every distinct `formKey:ip` key persists for the process lifetime. Slow memory leak under public traffic.
- Fix: evict expired keys periodically or cap map size.

### M9 — Worker hardcodes the 24h staleness threshold
- `src/lib/feeds/worker.ts:123` uses `24 * 60 * 60 * 1000` instead of the exported `STALE_MS` (`src/lib/feeds/cache.ts:12`). DRY violation; the two can drift.
- Fix: import `STALE_MS`.

### M10 — Malformed numeric XML entity throws a non-FeedError
- `src/lib/feeds/xml.ts:24,27` — `String.fromCodePoint(parseInt(...))` throws `RangeError` for out-of-range code points (e.g. `&#x110000;`, `&#0;`), escaping the typed-error contract and sinking the whole feed parse.
- Fix: guard the code point and fall back to the raw match.

### M11 — Store, cache and lock are per-process and per-call
- `src/jobs/feed-sync.ts:18-33` module singletons and `src/lib/feeds/worker.ts:146` default `InMemoryLockStore` mean feed state is lost on restart and the lock does not coordinate across processes/replicas. Acceptable as a seam, but must be replaced before launch (PLAN §7).
- Fix: track as a launch blocker in TODO.md or wire a Postgres-backed store/lock.

### M12 — External news items get indexable pages
- `src/app/(public)/news/[slug]/page.tsx:12` — `generateStaticParams` includes non-club items, and the route renders title/summary for them. PLAN §6: "do not create duplicate indexable article pages for imported material."
- Fix: `notFound()`/redirect for external items, or `robots: noindex` on those pages.

### M13 — Enquiries collection is unused; consent record never written
- `src/payload/collections/Enquiries.ts` defines purpose/consentRecord/retentionNote, but `src/lib/forms/actions.ts` only sends mail and never creates an Enquiry, so `consentRecord` is never populated and the collection is dead weight (YAGNI vs PLAN §5 "only if needed").
- Fix: persist enquiries (with consent record) or remove the collection.

### M14 — Anonymous read filter queries a non-existent column on some collections
- `src/payload/access.ts:54` returns `{ status: { equals: "published" } }` for anonymous reads, but `ImportedItems` and `Spikes` have no `status` field; an anonymous REST read would filter on a missing column.
- Fix: give those collections a status field or a custom anonymous read.

### M15 — Client IP is spoofable, bypassing the rate limit
- `src/lib/forms/actions.ts:34` trusts the first `x-forwarded-for` entry. An attacker sets the header to a fresh value per request and never hits the 5/10min cap.
- Fix: use the trusted proxy-appended value (last hop) or a configured trusted-proxy list.

## Minor

### m1 — Footer year hardcoded
- `src/components/sections/site-footer.tsx:5` — `FOOTER_YEAR = 2026` will go stale; documented Cache-Components workaround but should be revisited.

### m2 — Homepage "today" frozen at build time
- `src/lib/format.ts:21` — `TODAY_ISO` is computed at module load; the static homepage's `upcomingEvents(todayIso())` is frozen at build. Acceptable for day granularity but worth a comment/refresh strategy.

### m3 — Filter aria-current value
- `src/app/(public)/news/page.tsx:60` — `aria-current="true"` should be `"page"` per ARIA spec.

### m4 — Unused/odd styling deps
- `package.json:19-20` ships `clsx` and `tailwind-merge` but nothing imports them; `src/lib/utils.ts:1` re-exports `cn` from the obscure `cn` package while `src/components/ui/button.tsx:3` imports `cn` from `"cn"` directly. Inconsistent with the shadcn clsx+twMerge convention.

### m5 — Spike collection shipped to production
- `src/payload/payload.config.ts:30` still registers `Spikes` (C02 spike). Remove or gate behind an env flag.

### m6 — Weak dev defaults for secret and DB URL
- `src/payload/payload.config.ts:47,53` fall back to `postgres://postgres:***@localhost:15432/kcr_dev` and `dev-only-payload-secret`. Fine for dev, but a missing `PAYLOAD_SECRET` in prod should fail loudly rather than use the default.

### m7 — ICS correctness nits
- `src/app/feeds/events.ics/route.ts:71` — all-day `DTEND` should be the day after the end date (RFC 5545 exclusive). `route.ts:28` folds at 75 characters, not octets, so multi-byte text can exceed the limit.

### m8 — Test imports a transitive dependency
- `src/payload/publish-workflow.test.ts:3` imports `Client` from `pg`, which is only a transitive dep of `@payloadcms/db-postgres`. Add `pg` to devDependencies or import via the adapter.

## Review Summary

| Severity | Count |
|----------|-------|
| blocker  | 2     |
| major    | 15    |
| minor    | 8     |

Verdict: BLOCK — B1 (ingestion never runs) and B2 (revalidation dead) must be fixed before this can be called a working integrated site; M1–M15 should be triaged in W4.