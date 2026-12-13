# Silent-Failure Hunt — W3 Review

Repo: `kimboltoncastlerotary` @ main `4e0c2ed`. Scope: `src/`, `scripts/`, compose/Dockerfile.
Method: ECC `silent-failure-hunter` targets — empty catches, catch-and-return-null, unawaited
promises, fire-and-forget, missing UI error states, worker failures that don't alert, feeds
serving stale data without a label.

## Counts

| Severity | Count |
|----------|-------|
| High     | 4     |
| Medium   | 10    |
| Low      | 11    |
| **Total**| **25**|

## Findings (top 25, ranked)

### 1. High — Feed worker is never invoked; feeds silently serve empty forever
`src/jobs/feed-sync.ts:50` — `runFeeds()` is exported but has **no caller**: no cron route, no
scheduler, nothing in `src/app/api`. Grep confirms the only references are the definition and
tests. `/rss.xml` and `/feeds/events.ics` read from the in-memory store, which is therefore
always empty. The site serves empty feeds with `X-Freshness: failed` and no error anywhere.
**Fix:** add a scheduled trigger (cron route or external timer per PLAN §6/ADR-0004) that calls
`runFeeds()` and logs/records the returned `WorkerRunReport[]`.

### 2. High — Enquiry mail "succeeds" when SMTP is unconfigured; compose never sets SMTP_HOST
`src/lib/forms/mail.ts:96-102` — if `SMTP_HOST` is unset the message is only `console.info`'d
and `{ ok: true }` is returned. `docker-compose.yml` runs Mailpit but never passes `SMTP_HOST`
to the `app` service, so in the compose stack **every form submission is silently logged and
lost** while the user sees "Thank you — your message has been sent."
**Fix:** set `SMTP_HOST: mailpit` (dev) / real host (prod) in compose; in production treat
missing `SMTP_HOST` as a config error (fail loudly at boot) rather than a log-and-ok fallback.

### 3. High — SMTP conversation after connect is unguarded; rejection escapes as a raw throw
`src/lib/forms/mail.ts:111-131` — only `openSession` is wrapped in try/catch. The
`session.expect(...)` calls can reject (SMTP 4xx/5xx at lines 61-65, socket timeout at line 49),
so `sendEnquiryMail` rejects instead of returning `MailResult`. In
`src/lib/forms/actions.ts:85` that rejection propagates out of the server action; the form's
`useActionState` state stays `"idle"` and `EnquiryForm` renders **no error at all** — the user
gets no feedback. The socket is also never closed on this path (leak).
**Fix:** wrap lines 111-131 in try/catch returning `{ ok: false, error }`, and `session.close()`
in a `finally`.

### 4. High — Item builders swallow parse errors; a fully-broken feed reports "not-modified"
`src/lib/feeds/adapter.ts:79-81` and `:111-113` — `makeNewsItem`/`makeEvent` catch any error
(unparseable timestamp etc.) and return `undefined` with no log or counter. Callers
(`rss-adapter.ts:52`, `district-calendar-adapter.ts:169`) just skip undefined entries. If every
item in a feed fails to parse, `fetch()` returns `[]`, and `worker.ts:108` labels that
`"not-modified"` and calls `cache.recordSuccess` — a broken feed looks healthy and resets the
failure counter.
**Fix:** count dropped items and log at warn level; treat "fetch returned 0 items after a
200 with a non-empty body" as suspicious (or at least report `entries: 0, dropped: N`).

### 5. Medium — Parse errors are non-retriable, so one transient bad page kills a run
`src/lib/feeds/errors.ts:61-69` — `isRetriableFeedError` excludes `FeedParseError`. A
transient upstream HTML error page (or a mid-deploy format change) parses as
`FeedParseError` and fails on attempt 1 with no retry, while network blips get 3 attempts.
**Fix:** retry parse errors at least once, or distinguish "malformed" from "transient" and
retry the latter.

### 6. Medium — Alerting is console-only (log-and-forget)
`src/lib/feeds/worker.ts:53-55` — the default `AlertFn` is `console.error`. The alert policy
(3 consecutive failures / 24h-stale cache, lines 120-130) exists but nothing external is
notified; with no scheduler (finding 1) alerts would never even be produced.
**Fix:** wire `alert` to a real channel (email/webhook/log drain) in production config.

### 7. Medium — /rss.xml freshness header reflects only one of three sources
`src/app/rss.xml/route.ts:69` — `X-Freshness` is computed from `rotary-international` alone,
but the channel aggregates all three sources. District calendar or GB&I can be stale/failed
while the header says `fresh`. No staleness label appears in the feed body either.
**Fix:** compute the worst label across sources (or per-item `<source>` freshness) and add a
visible staleness note when any source is `aging`/`stale`/`failed`.

### 8. Medium — /feeds/events.ics serves stale data with no freshness signal at all
`src/app/feeds/events.ics/route.ts:39-92` — no `X-Freshness` header, no staleness indication;
`Cache-Control: public, max-age=300`. If ingestion stops, the ICS silently serves whatever was
last stored, indefinitely.
**Fix:** add the freshness header (as rss.xml does) and a comment/`X-` header when stale.

### 9. Medium — revalidateTag is fire-and-forget in Payload hooks
`src/payload/hooks/revalidate.ts:12-14` — `revalidateTag(SITE_REVALIDATE_TAG, "max")` returns
a promise that is never awaited; `publishRevalidate`/`deleteRevalidate` return `doc`
immediately. Cache invalidation may not complete before the response, and a rejection is
swallowed by the hook lifecycle.
**Fix:** make the hooks async and `await revalidateSite()`.

### 10. Medium — "Today" is frozen at build time; calendar split goes stale
`src/lib/format.ts:21` — `TODAY_ISO` is computed once at module load. `whats-on/page.tsx:46`
and the homepage use `todayIso()` for the upcoming/past split, so on a long-running server the
boundary is stuck at build date: past events stay "upcoming" and vice versa, silently.
**Fix:** compute per request (`new Date()` inside the request-scoped component) or revalidate
the pages daily.

### 11. Medium — Missing pubDate falls back to ingestion time, corrupting feed order
`src/lib/feeds/rss-adapter.ts:48` — `publishedAt: item.pubDate ?? new Date().toISOString()`.
Undated items get "now" as their publication date and sort to the top of `/rss.xml`
(`rss.xml/route.ts:36-39`), pushing real news down.
**Fix:** drop undated items or sort them last; never fabricate a publication date.

### 12. Medium — PAYLOAD_SECRET silently falls back to a known dev value
`src/payload/payload.config.ts:53` — `process.env.PAYLOAD_SECRET ?? "dev-only-payload-secret"`.
In production with the env var missing, the app runs with a publicly known secret and no
warning.
**Fix:** require the secret when `NODE_ENV === "production"`; fail at boot otherwise.

### 13. Medium — DATABASE_URL silently falls back to a localhost dev DB
`src/payload/payload.config.ts:45-48` — same pattern: a missing `DATABASE_URL` connects to
`localhost:15432` instead of erroring, so a misconfigured deploy serves from the wrong (or no)
database with no signal.
**Fix:** require `DATABASE_URL` in production.

### 14. Medium — District-calendar items without title/start are dropped silently
`src/lib/feeds/district-calendar-adapter.ts:157` — `continue` with no counter or log. A
upstream format change that empties titles drops the whole calendar invisibly (compounds
finding 4).
**Fix:** count and log dropped raw events per run.

### 15. Medium — RSS items without title/link are dropped silently
`src/lib/feeds/rss-adapter.ts:43` — same pattern: `continue`, no metric.
**Fix:** count dropped items; log when the drop ratio is high.

### 16. Low — Size cap is checked only after full buffering
`src/lib/feeds/http.ts:102-109` — `response.arrayBuffer()` buffers the entire body before the
byte check; a chunked response with no `content-length` (line 93 guard misses it) is fully
read into memory before the cap applies.
**Fix:** stream with a byte counter and abort mid-stream.

### 17. Low — Health probe always 200; Docker healthcheck can't see real failures
`src/app/api/health/route.ts:7-9` + `Dockerfile:30-31` — the probe is dependency-free by
design, so the container stays "healthy" with the DB down or feeds broken.
**Fix:** add a separate `/api/ready` that checks DB connectivity for the healthcheck.

### 18. Low — Rate-limiter map grows unboundedly and is per-process
`src/lib/forms/rate-limit.ts:10` — `hits` is never pruned of dead keys (memory creep under
spam) and each replica counts independently, so the 5/10min cap is 5×N across replicas.
**Fix:** periodic prune; shared store (or accept and document) for multi-replica.

### 19. Low — Straggler SMTP lines stall until socket timeout
`src/lib/forms/mail.ts:50-67` — data is only processed `while pending`; a response line that
arrives when `pending === null` sits in the buffer and is only re-examined when the *next*
expect() is set AND new data arrives. A lone straggler can hang the session until the 10s
socket timeout fires.
**Fix:** reprocess the buffer inside `expect()` before waiting.

### 20. Low — skipped-lock / failed reports are never observed
`src/lib/feeds/worker.ts:156-162` — when the lock isn't acquired, `runFeedSync` returns
`skipped-lock` reports; `runFeeds` (finding 1) discards them, and no caller logs anything.
Overlapping runs are invisible.
**Fix:** log/record reports at the call site once a scheduler exists.

### 21. Low — Malformed numeric entity throws a raw RangeError, not a FeedError
`src/lib/feeds/xml.ts:24,27` — `String.fromCodePoint(parseInt(...))` throws on invalid code
points (e.g. `&#x0;`). The raw error escapes `parseRssItems` untyped, so
`isRetriableFeedError` is false and the message is opaque.
**Fix:** wrap in try/catch → `FeedParseError`, or clamp/ignore invalid code points.

### 22. Low — Conditional-GET state is lost on every run
`src/lib/feeds/rss-adapter.ts:21` — ETag/Last-Modified live in the adapter closure, but
`buildAdapters()` (`feed-sync.ts:36`) constructs fresh adapters per `runFeeds()` call, so
every run is a full fetch; the 304 path never engages across runs.
**Fix:** hoist conditional state to module/job scope keyed by source.

### 23. Low — Form shows nothing when the server action throws
`src/components/sections/enquiry-form.tsx:40-79` — `useActionState` state stays `"idle"` on a
thrown action (finding 3), so neither the `role=alert` nor `role=status` region renders. The
user sees the button re-enable with no outcome.
**Fix:** render a fallback error region when the action rejects, or guarantee actions never
throw (finding 3 fix).

### 24. Low — No try/catch around mail delivery in the action
`src/lib/forms/actions.ts:85-90` — `sendEnquiryMail` is awaited bare; any rejection (finding 3)
escapes the action instead of becoming a `FormState` error.
**Fix:** try/catch → `{ status: "error", message: ... }`.

### 25. Low — `Enquiries.create` is public with no bot/size guard beyond honeypot
`src/payload/collections/Enquiries.ts:18` — `create: () => true`; the only spam defence is the
form honeypot + in-memory rate limit (finding 18). Direct API creates are unbounded.
**Fix:** add a Payload hook or field-level limits; note the rate limiter is per-process.

## Worst three

1. **Finding 1** — the feed worker never runs: the entire ingestion pipeline (and its alert
   policy) is dead code; public feeds serve empty with no error.
2. **Findings 2+3** — enquiry delivery: in the compose stack every submission is silently
   logged-and-lost ("success" shown to the user), and any mid-conversation SMTP failure throws
   out of the action leaving the form with no error state.
3. **Finding 4** — parse failures are swallowed at the item level and re-labelled
   "not-modified" + success by the worker, so a broken upstream feed looks healthy and resets
   the failure counter that drives alerting.