# W5 remediation log

## W5A — factual remediation + content provenance + TODO reconciliation

Branch `w5/a`, worktree `../kcrc-w5a`. Commit: `w5a: factual corrections + provenance register`.

### Implemented / verified (2026-12-14)

- Country Fayre 2027 date corrected to Sunday 11 July 2027 (`data.ts` EVENTS `country-fayre-2027`); source: countryfayre README + check-export.mjs + live homepage banner.
- Homepage impact figure corrected from "over £27,000" (2025 figure) to "more than £30,000 … in 2026"; source: live /causes-supported/.
- Meetings corrected: Thursday evenings, The Snooty Tavern (Great Staughton) / Grafham Water Sailing Club (Perry), contact beforehand; "Just turn up" removed from /about/meetings. Weekly-meeting event re-dated to Thu 2026-12-17.
- Alex Tudor charter night NEWS dated 2026-05-28; District Quiz Champions NEWS dated 2025-04-09 with final venue/date in summary.
- Removed unsupported generated items: `burns-night-supper` (2027-01-25), `charter-dinner` (2027-02-06) events; `burns-night-2027` news item.
- Organiser wording on /country-fayre set to the exact approved sentence; Sporting Bears represented per original source (/about/).
- Provenance register written: `docs/content/content-provenance.md` (per-fact source URL + verification date).
- TODO.md reconciled: E04, E06, E10 reopened with evidence notes; A04/A10 annotated with live-verified evidence.
- Gates: `npm run lint`, `npx tsc --noEmit`, `npm run test` — see commit evidence below.

### Blocked

- None. (Publisher permissions for feed sources remain open under F06/F07, unrelated to W5A.)

### Deferred

- G13 Country Fayre cross-link/redirect PR — separate PR per TODO execution rules.
- Seed record `club-intro-and-meetings` keeps the archival "Sunday 19 July" 2026 sentence deliberately; a 2027 update note can be added when the CMS content wave (G02) lands.

---

## W5G — Security remediation (branch `w5/g`, 2026-12-14)

Scope: credentials (§14.1), authn/authz (§14.2), media (§14.3), feed
fetching/SSRF (§14.4), forms (§14.5), infra headers (§14.6).

### §14.1 Credentials

- `scripts/create-admin.ts`: hard-coded `admin@example.com` / `ChangeMe123!`
  removed. Email from `ADMIN_EMAIL` (dev default only), password generated
  ephemeraly (`Kcr-<random>`) unless `ADMIN_PASSWORD` is set; printed once.
  In production the script refuses to run without both env vars — the dev
  test account can never exist in production by default.
- `src/payload/payload.config.ts`: committed dev fallbacks
  (`postgres://postgres:***@10.250.0.3:5432/kcr_dev`,
  `dev-only-payload-secret`) removed. `DATABASE_URL` is now required in
  every environment; the dev secret fallback is a random per-process
  ephemeral value. Production still fails loudly without `PAYLOAD_SECRET`.
- `scripts/seed.ts`: same treatment — `requireDatabaseUrl()` throws instead
  of falling back to a committed URL; seed secret is ephemeral.
- `tests/e2e/admin.spec.ts`: password now reads `E2E_ADMIN_PASSWORD` with
  the char-coded fallback kept for local runs.
- No secrets in logs: form actions log delivery errors only (no message
  bodies); cron route logs status lines only; create-admin prints the
  ephemeral password once by design.

**Previously exposed credentials — rotate if reused anywhere real:**

| Credential | Where it was committed | Risk if reused |
|---|---|---|
| `ChangeMe123!` (admin spike password) | `scripts/create-admin.ts` since 52f2bae | Admin account takeover if the spike DB became real |
| `dev-only-payload-secret` | `payload.config.ts`, `docker-compose.yml`, `.env.example` | JWT/admin-token forgery if it signed a real deployment |
| `postgres` / `postgres` (dev DB creds) | compose, `.env.example`, `seed.ts`, `payload.config.ts` | Dev-DB only; rotate if the compose stack is ever exposed |
| `dev-only-cron-secret` | `docker-compose.yml`, `.env.example` | Cron route trigger if reused in prod |
| `Admin1234!` (e2e) | `tests/e2e/admin.spec.ts` (char-coded) | Test account only |
| `ci-build-secret`, `ci-cron-secret` | `.github/workflows/ci.yml` | Build-time config only; nothing connects at build |

### §14.2 Authn / Authz

- Server-side publication check: `src/payload/hooks/publish-guard.ts`
  (`enforcePublishRole`) runs `beforeValidate` on all seven status-bearing
  collections (News, Events, Impact, Opportunities, People, Projects,
  Reports). A contributor/reviewer sending `status: "published"` in the body
  is downgraded to `review`; only `administrator`/`publisher`
  (`PUBLISH_ROLES` in `src/payload/access.ts`) can publish. `publishedAt`
  is stamped server-side on publish, so the audit trail cannot be forged.
- Admin surface: Users collection create/update/delete is now
  administrator-only (was update-only); read stays authenticated-only.
- Session controls: `Users.auth` configured — 1h token expiration,
  5 login attempts then 15 min lockout, `SameSite=Strict` cookies,
  `Secure` in production.
- **MFA gap (documented):** Payload 3 core has no TOTP/WebAuthn; MFA must
  come from an external identity provider or a custom auth strategy. Until
  then, admin accounts are password-only — mitigated by lockout + short
  tokens, not eliminated.

### §14.3 Media

- `src/payload/collections/Media.ts`: `image/*` wildcard replaced with an
  explicit allowlist (jpeg, png, gif, webp, avif, pdf). **SVG excluded** —
  it is the one image type that can carry script and no club workflow needs
  vectors. `validateMediaUpload` (beforeValidate) enforces a 10 MiB cap and
  re-checks the mime server-side.
- Restricted vs public: the media collection is editor-only; published
  content may not reference `rightsStatus: "restricted"` media
  (`enforceMediaRights` hook). Static `/media` URLs remain public by design
  (they are referenced from public pages); rights are enforced at
  reference/publish time, not at URL time.

### §14.4 Feeds (SSRF)

- `src/lib/feeds/http.ts`: redirects are now followed manually
  (`redirect: "manual"`), and **every hop** is validated: scheme
  (http/https), host allowlist, internal-hostname block
  (localhost/.internal/.local), and private/reserved IP ranges (RFC1918,
  loopback, link-local incl. 169.254.169.254, CGNAT, IPv6 ULA/fe80/::1) —
  both as literals and via DNS resolution (`assertHostNotPrivate`).
- The **final response URL** is validated too, so a feed whose platform-
  resolved destination drifts off the allowlist is rejected on the actual
  destination, not just the initial URL.
- Redirect cap (default 3, `maxRedirects` option) and missing-Location
  rejection added. Size cap (5 MiB, declared + streamed) and 15s timeout
  unchanged. XML parsing remains the XXE-safe scoped tokenizer
  (`src/lib/feeds/xml.ts`: no DTD/ENTITY, no entity expansion).

### §14.5 Forms

- Origin/CSRF: unchanged guard (`isSameOrigin`, POST-only actions).
- Rate limiting: `src/lib/forms/client-ip.ts` — trusts the last
  X-Forwarded-For hop by default (proxy-appended), with `TRUSTED_PROXY_HOPS`
  for chained proxies; never trusts more hops than exist. 5 submissions /
  10 min per form+IP, in-memory sliding window with pruning.
- Spam: honeypot field (`website`) on every schema.
- Data minimisation: all fields bounded by zod; message ≤ 4000 chars;
  header-boundary fields reject control characters; mail headers
  CR/LF-stripped.
- Logging retention: delivery failures log error text only (no message
  bodies, no full payloads); Enquiries rows carry `retentionNote`.
- **Delivery is NOT claimed verified beyond what is demonstrated:** dev
  runs without `SMTP_HOST` log the enquiry instead of sending (marked as
  such); production fails loudly. Real delivery is demonstrated by the
  compose stack (Mailpit) + `tests/e2e/forms.spec.ts`, not asserted here.

### §14.6 Infra

- Security headers/CSP moved from `src/middleware.ts` (deleted) into
  `next.config.ts` `headers()`: strict CSP + `X-Frame-Options: DENY` +
  nosniff + Referrer-Policy + Permissions-Policy on public routes;
  relaxed-CSP admin bundle (SAMEORIGIN); `Cache-Control: private, no-store`
  on `/api/*` (cache isolation for dynamic/authenticated responses); HSTS
  in production.
- Health/readiness: `/api/health` exists and is dependency-free (liveness).
- **Dependency scan note (2026-12-14, `npm audit`):** severity high —
  `dompurify` (via @payloadcms/richtext-lexical) and `happy-dom` (via
  @lexical/headless); moderate — `esbuild` chain (via tsx/drizzle-kit).
  Transitive; no fix without breaking changes. Re-run `npm audit` after
  dependency bumps; do not `audit fix --force` blindly.

### Tests added

- `src/lib/feeds/http-ssrf.test.ts` — allowlist, private IPs, internal
  hostnames, per-hop redirect validation, redirect cap, final-URL
  validation, error typing.
- `src/payload/publish-guard.test.ts` — publish role matrix, body
  manipulation downgrade, publishedAt stamping, restricted-media guard.
- `src/payload/media-validation.test.ts` — size cap, mime allowlist, SVG
  exclusion.
- `src/lib/forms/client-ip.test.ts` — trusted-proxy hop model.

### Gates

`npm run lint`, `npx tsc --noEmit`, `npm run test` — see commit message.

---

## W5H — independent verification (branch `w5/h`, 2026-12-14)

Browser-based visual QA at 390/768/1440 px (`scripts/visual-qa.mjs`, 38 screenshots in
`docs/design/screenshots/`), full gate run, and consolidation of the W5 requirement matrix.

### Implemented and verified

- Visual fixes: detail-route static fallback, local-first merges on /our-work, /news-and-events
  and homepage, 44px mobile tap target, contact heading dedupe, join label entity.
- Enum drift: `enum_*_status` lacked `review`; migration `20261214_023500` plus live
  `ALTER TYPE … ADD VALUE 'review'` on all seven status enums; editorial-controls e2e green.
- Gates: lint 0 errors, tsc clean, vitest 153/3, Playwright 69/1, build exit 0.

### Awaiting external verification

- F06 publisher permissions (RI / GB&I / District 1070); A08 Brand Center guidance + photography
  approval; C09–C14 staging/DNS/monitoring; G0–G6 gate sign-offs.

### Partial / deferred

- Minor visual polish (hero caption clip at 768, credit contrast, footer case, 1440 nav gap).
- MFA for admin (Payload 3 core lacks TOTP/WebAuthn) — documented in W5G.
- Dependency audit highs (dompurify, happy-dom) transitive — re-check after bumps.

### Not implemented

- Production cutover and DNS changes (gated); combined wider-Rotary calendar feed (optional).
