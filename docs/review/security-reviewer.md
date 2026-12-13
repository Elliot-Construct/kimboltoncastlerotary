# Security Review — Kimbolton Castle Rotary (W3)

Repo: `kimboltoncastlerotary` @ `4e0c2ed` (main). Scope: forms, feeds, CMS auth,
headers/CSP, secrets, admin routes. Reviewer: security-reviewer (ECC).
Date: 2026-12-13.

Severity scale: CRITICAL / HIGH / MEDIUM / LOW / INFO.

---

## Findings (top 25, ranked)

### 1. CRITICAL — Payload JWT secret falls back to a known dev value
- **File:** `src/payload/payload.config.ts:53`
- `secret: process.env.PAYLOAD_SECRET ?? "dev-only-payload-secret"`. If the env var
  is unset in production, admin/refresh JWTs are signed with a secret that is
  public in the repo (and in `.env.example:3`). An attacker can forge an admin
  token and take over the CMS.
- **Fix:** require the secret in production: throw if `PAYLOAD_SECRET` is unset
  when `NODE_ENV === "production"`; never fall back. Rotate the secret on deploy.

### 2. HIGH — Users collection readable by anyone (user enumeration)
- **File:** `src/payload/collections/Users.ts:17`
- `read: () => true` on the auth collection exposes every user's email, name and
  roles to anonymous REST/GraphQL clients (`/api/users`).
- **Fix:** `read: ({ req }) => Boolean(req.user)` (or admin-only), plus a
  self-read rule if the admin UI needs it.

### 3. HIGH — SMTP header injection via form `name` (CRLF in Subject)
- **Files:** `src/lib/forms/actions.ts:88`, `src/lib/forms/mail.ts:122`
- Subject is built as `` `[${FORM_TITLES[formKey]}] ${String(data.name ?? " enquiry")}` ``
  and written raw into the message headers. Zod `.trim()` only trims ends; a name
  containing `\r\n` injects extra headers (e.g. `Bcc:`), enabling spam/relay abuse
  through the club's sender address.
- **Fix:** strip CR/LF from all header values before writing (`value.replace(/[\r\n]+/g, " ")`)
  in `mail.ts`, and reject control characters in the zod schemas.

### 4. HIGH — Anonymous, unbounded, unthrottled create on Enquiries
- **File:** `src/payload/collections/Enquiries.ts:18,32`
- `create: () => true` on the Payload REST/GraphQL API with no rate limit and no
  length cap on `message` (textarea). Anyone can flood the collection (storage DoS)
  or stuff large payloads. The server-action forms are rate-limited; the API path
  is not.
- **Fix:** add `maxLength` to fields, and rate-limit `/api/enquiries` (middleware
  or Payload hook), or drop public API create and write via a server action only.

### 5. HIGH — No security headers / CSP anywhere
- **File:** `next.config.ts` (no `headers()`), no `middleware.ts` in repo.
- No `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Strict-Transport-Security`, or `Permissions-Policy` on any
  route, including the Payload admin.
- **Fix:** add a `headers()` block in `next.config.ts` (or middleware) with at
  least CSP (nonce/report-only start), `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: DENY` (admin), `Referrer-Policy: strict-origin-when-cross-origin`,
  HSTS once on TLS.

### 6. MEDIUM — Rate limiter keyed on spoofable X-Forwarded-For
- **File:** `src/lib/forms/actions.ts:33-37`
- `clientIp` trusts the first XFF entry, which any client can set. Rotating the
  header bypasses the 5-per-10-min limit entirely.
- **Fix:** trust only the last hop appended by your proxy, or key on
  socket IP + form key; document the proxy contract.

### 7. MEDIUM — Rate-limit Map grows without bound
- **File:** `src/lib/forms/rate-limit.ts:10`
- `hits` is never pruned of stale keys; unique spoofed IPs/keys accumulate
  forever (memory DoS over time).
- **Fix:** periodic sweep of expired keys, or cap map size / use an LRU.

### 8. MEDIUM — Mail delivery fails open when SMTP_HOST unset
- **File:** `src/lib/forms/mail.ts:96-102`
- With `SMTP_HOST` unset the enquiry is logged and `{ ok: true }` returned — in
  production a misconfigured env silently discards every enquiry while the user
  sees "sent".
- **Fix:** treat unset host as a delivery failure in production (or fail the
  action), keep log-only behaviour behind an explicit dev flag.

### 9. MEDIUM — SMTP without TLS or auth
- **File:** `src/lib/forms/mail.ts:31-33,111`
- Plain `net.connect`, no STARTTLS, no credentials. Fine for Mailpit; in prod a
  remote relay would carry the message (and PII) in cleartext, and most relays
  require auth.
- **Fix:** support `SMTP_USER/SMTP_PASS` + `SMTP_SECURE`/STARTTLS, or use a
  provider SDK; at minimum document the relay-must-be-trusted assumption.

### 10. MEDIUM — Spikes collection has no access control
- **File:** `src/payload/collections/Spikes.ts:7-23`
- No `access` block: Payload defaults to public operations, so anonymous clients
  can read/create/update/delete spike records via the API.
- **Fix:** add `access: { read: admin-only, ... }` or remove the collection
  before production.

### 11. MEDIUM — Hardcoded admin credentials in bootstrap script
- **File:** `scripts/create-admin.ts:20-21`
- `admin@example.com` / `Passw0rd!` with `roles: ["administrator"]`. If this
  script is ever run against a production DB, a known-credential admin exists.
- **Fix:** read email/password from env/args, refuse to run when
  `NODE_ENV=production` without an explicit flag, force password change.

### 12. MEDIUM — DATABASE_URL fallback embeds dev credentials
- **File:** `src/payload/payload.config.ts:46-47` (also `scripts/seed.ts:48-49`)
- Fallback `postgres://postgres:***@localhost:15432/kcr_dev`. Harmless locally,
  but masks a missing env in prod and documents the credential pattern.
- **Fix:** require `DATABASE_URL` in production; keep fallback dev-only.

### 13. MEDIUM — Dependency vulnerabilities (npm audit: 4 high, 6 moderate)
- **Files:** `package-lock.json` — `dompurify <=3.4.18` (GHSA-qm7q-q8h9-jg8q,
  GHSA-hrxw-jjj6-2g2j) via `monaco-editor`; `happy-dom <=21.0.3` (GHSA-834v-8h66-3h79,
  GHSA-c8p4-j97h-3vg8) via `@lexical/headless` → `@payloadcms/richtext-lexical`.
- **Fix:** `npm audit fix` for dompurify; for happy-dom await/upstream a
  richtext-lexical release (fix is breaking per audit) and track it.

### 14. LOW — Feed size cap enforced only after full buffering
- **File:** `src/lib/feeds/http.ts:92-109`
- Comment claims "stream and abort", but `response.arrayBuffer()` buffers the
  entire body before the cap check; a hostile/large upstream can exhaust memory
  up to its full size.
- **Fix:** read the body via `response.body` reader and abort once `maxBytes`
  is exceeded.

### 15. LOW — No scheme/host allowlist on feed fetch URLs
- **File:** `src/lib/feeds/http.ts:43-67`
- `fetchFeed` fetches whatever URL it is given with `redirect: "follow"`; today
  URLs are hardcoded constants (`src/jobs/feed-sync.ts:38-46`), but the Sources
  collection (`endpointUrl`, `src/payload/collections/Sources.ts:28`) invites
  user-supplied endpoints — then this becomes SSRF (internal hosts, file-ish
  schemes, redirect chains).
- **Fix:** validate `https:` + hostname allowlist inside `fetchFeed` before the
  W2 wiring lands; cap redirects.

### 16. LOW — Entity decoder throws on invalid code points
- **File:** `src/lib/feeds/xml.ts:22-28`
- `String.fromCodePoint(parseInt(...))` throws RangeError for lone surrogates /
  out-of-range numeric entities (e.g. `&#xD800;`), turning one bad item into a
  whole-feed parse failure.
- **Fix:** wrap in try/catch and fall back to the raw match.

### 17. LOW — Uncaught URL construction in RSS adapter
- **File:** `src/lib/feeds/rss-adapter.ts:42`
- `new URL(item.guid ?? "", baseUrl)` throws when guid is empty and `baseUrl`
  is undefined; the throw escapes `fetch()` as a generic Error (not a typed
  FeedError), bypassing retry/alert classification.
- **Fix:** guard with `if (item.guid && baseUrl)` or wrap in try/catch.

### 18. LOW — Anonymous read filter targets a field that may not exist
- **File:** `src/payload/access.ts:52-56`
- `contentAccess` anonymous read returns `{ status: { equals: "published" } }`;
  applied to collections without a `status` field (Sources, ImportedItems via
  default roles) this yields an empty/erroring query rather than a deliberate
  policy.
- **Fix:** make the published-only filter conditional on the collection having
  `status`, or pass an explicit anonymous-access policy per collection.

### 19. LOW — Dev stack publishes Postgres and Mailpit on host ports
- **File:** `docker-compose.yml:19-20,35-37`
- `15432:5432` and `8025/1025` bound on all interfaces. Dev-only today, but if
  this compose is reused on a server, the DB and the mail inbox are exposed.
- **Fix:** bind to `127.0.0.1` by default; document prod separation.

### 20. LOW — Honeypot field name is predictable
- **File:** `src/components/sections/enquiry-form.tsx:137`,
  `src/lib/forms/schemas.ts:28`
- The trap input is named `website` and hidden by CSS; simple bots that skip
  off-screen fields defeat it. The zod `max(0)` check is correct, though.
- **Fix:** rename per-form (e.g. `fax_number`) or add a time-trip honeypot;
  keep the server-side check as the real guard.

### 21. LOW — Origin guard compares against client-controlled Host
- **File:** `src/lib/forms/origin.ts:8-14`
- `new URL(origin).host === host` where `host` comes from the request Host
  header. Acceptable for POST-only server actions (Next.js also checks Origin),
  but a proxy that forwards arbitrary Host weakens it.
- **Fix:** compare against a configured canonical origin (`NEXT_PUBLIC_SITE_URL`)
  instead of the Host header.

### 22. LOW — ICS line folding counts characters, not octets
- **File:** `src/app/feeds/events.ics/route.ts:27-37`
- `foldIcsLine` slices at 75 JS characters; RFC 5545 limits are 75 octets, so
  multi-byte titles can produce over-long lines (client compat, not security).
- **Fix:** fold on UTF-8 byte boundaries.

### 23. LOW — In-memory store/lock assume single process
- **Files:** `src/jobs/feed-sync.ts:26-33`, `src/lib/feeds/worker.ts:24-38`
- `InMemoryFeedStore`/`InMemoryLockStore` lose all ingested data on restart and
  do not coordinate across instances; the worker comment acknowledges the swap.
  Until then, a restart silently empties `/rss.xml` and `/feeds/events.ics`.
- **Fix:** land the Payload/Postgres-backed store (planned W2 seam) before
  scaling out; alert on empty store.

### 24. INFO — No secrets tracked in the repo (clean)
- `git ls-files` shows only `.env.example`; `.gitignore` excludes `.env*`.
  `.env.example` values are documented dev defaults, not real secrets.
  `payload-types.ts`/migrations contain schema only. No API keys found in `src`.

### 25. INFO — Admin route protection baseline is sound
- Payload admin at `/admin` requires authentication by default; GraphQL route
  (`src/app/(payload)/api/graphql/route.ts`) uses Payload's built-in handling;
  `/api/health` is intentionally public and dependency-free. Role model
  (`src/payload/access.ts:12-68`) implements least privilege per collection.

---

## Summary

- **Counts:** 1 CRITICAL, 4 HIGH, 8 MEDIUM, 9 LOW, 3 INFO (25 findings).
- **Worst three:**
  1. **#1** — `PAYLOAD_SECRET` dev fallback: forgeable admin JWTs if unset in prod.
  2. **#2** — Users collection `read: () => true`: anonymous enumeration of all
     editor accounts.
  3. **#3** — SMTP header injection via form `name`: CRLF in the Subject header
     lets submitters inject headers (Bcc/spam) through the club sender.
- **Quick wins:** require PAYLOAD_SECRET/DATABASE_URL in prod; strip CRLF in
  mail.ts; lock Users read; add security headers in next.config.ts.