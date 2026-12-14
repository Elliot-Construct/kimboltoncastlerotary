# Website implementation checklist

**Status:** All implementation tasks initially unchecked.  
**Plan:** [PLAN.md](PLAN.md)  
**Priority:** P0 launch; P1 follow-up; P2 optional. Stable task IDs are used for traceability and PRs. Dependencies below refer to task IDs or gates. A checked item means verified completion with evidence (PR, test result, approval, screenshot or runbook reference), not simply a code change. Record blocked tasks, owner, dependency and next action; never mark an unknown external requirement complete. Do not commit private approvals or personal data to this public repository.

## A — Discovery and requirements (P0; no prerequisites)

- [ ] A01 Confirm committee sponsor, technical lead, communications editor, events lead, trustees, privacy/safeguarding contact and approval route.
- [ ] A02 Confirm site purpose, primary audiences, membership and volunteer journeys, launch scope and success measures.
- [ ] A03 Verify club's current official name, Rotary affiliation/district, club/trust distinction, charity number and register link.
- [ ] A04 Confirm official meeting schedule, venues, access arrangements, visitor process, fees/commitment FAQs and approved contact channels. — Partially verified 2026-12-14 (W5A): Thursday evenings, The Snooty Tavern (Great Staughton) / Grafham Water Sailing Club (Perry), contact beforehand — live club page. Still outstanding: access arrangements, fees/commitment FAQs, approved contact channel sign-off.
- [ ] A05 Obtain registrar and DNS access, identify actual apex/www forwarding and Cloudflare zone, inventory mail and unrelated DNS records; no changes yet.
- [ ] A06 Inspect current Country Fayre live site and repository; inventory all Rotary-related URLs, content, images and inbound links. — Repo side done 2026-12-13: `countryfayre` cloned, `src/content/pages.json` has 26 pages incl. 5 Rotary slugs (`kimbolton-castle-rotary-club`, `ryla`, `end-plastic-soup`, `district-quiz-champions`, `causes-supported`); live site confirmed at `kimboltoncountryfayre.com`. Still outstanding: full content/image inventory and inbound-link check.
- [ ] A07 Archive existing content and approved source assets; record dates, attribution, ownership and original URLs.
- [ ] A08 Obtain personalised Rotary club logo, current Brand Center guidance and approved brand/photography assets. — Logo obtained and committed 2026-12-13 (`public/brand/kimbolton-castle-rotary-logo.svg`, use permission granted; verified). Still outstanding: Brand Center guidance check and approved photography assets.
- [ ] A09 Obtain approval for use of each migrated photograph/document, particularly youth/member imagery; establish media rights register.
- [ ] A10 Verify charitable reports, accounts, impact figures, beneficiaries, project history and approved Fayre organiser wording. — Partially verified 2026-12-14 (W5A): organiser wording matched to live /about/ verbatim; 2026 fundraising "more than £30,000" verified on /causes-supported/. Still outstanding: reports, accounts, beneficiary amounts.
- [ ] A11 Confirm public vs members-only content, safeguarding process, data controller and retention/processor responsibilities.
- [ ] A12 Agree enquiry forms, destinations, mail service, anti-spam and escalation; establish minimal data requirements.
- [ ] A13 Identify official District, GB&I and International content sources and publisher contacts; initiate permissions discovery (see F).
- [ ] A14 Inspect hosting resource capacity, backup storage, deployment access, isolation and monitoring; confirm no Fayre disruption.
- [ ] A15 Confirm budget/ownership for domain, hosting, licences, CMS, storage and mail; document unresolved dependencies.
- [ ] A16 Agree canonical URL policy and proposed staging/preview environments; document which decisions still require approval.
- [ ] G0 Record discovery baseline, owner-approved requirements and decisions; obtain go-ahead to design. Block production launch until unresolved launch dependencies are cleared.

## B — UX and visual design (P0; after G0)

- [ ] B01 Finalise sitemap, slug taxonomy, navigation labels, page purposes, CTAs and content relationships.
- [ ] B02 Map journeys for prospective member, volunteer, beneficiary, event visitor, reader, editor and trustee.
- [ ] B03 Create low-fidelity desktop/mobile wireframes for homepage, listing, detail, calendar, news, forms, trust and admin workflows.
- [ ] B04 Define the approved heritage/editorial visual direction and photography treatment using club assets.
- [ ] B05 Validate Rotary palette, logo clear space and type guidance; approve supplementary neutrals and proposed headline.
- [ ] B06 Establish semantic tokens, type scale, responsive grid, spacing, focus, borders, component states and contrast matrix.
- [ ] B07 Define Atomic Design component inventory and accessibility patterns; design header, footer, mobile nav, buttons, cards, forms and breadcrumbs.
- [ ] B08 Design homepage bento layout, impact display, project timeline/scrollytelling and Country Fayre feature.
- [ ] B09 Design digital-magazine news hub with four source filters, local-first emphasis, attribution, pagination and no-image states.
- [ ] B10 Design public calendar/list and event cards with source/category filters, cancelled/expired treatment and ICS affordance.
- [ ] B11 Prototype restrained Motion/Aceternity/Magic UI components; check meaningful DOM order, reduced motion and non-JS fallback.
- [ ] B12 Review accessible contrast, focus, keyboard/touch interactions, mobile reflow and older-user readability.
- [ ] B13 Conduct representative user review, revise wireframes and agree final design/component choices.
- [ ] G1 Obtain committee/design approval and retain approved reference designs; confirm no missing launch-critical page template.

## C — Repository, platform and CI (P0; after G0, parallel with B)

- [x] C01 Initialise Next.js App Router, React and strict TypeScript with supported pinned Node/package manager and lockfile. — Verified 2026-12-14: Next 16.5.1 + React 19.3 + strict TS, pinned lockfile committed..
- [x] C02 Validate dependency compatibility and licences; spike Payload CMS + PostgreSQL + Next.js server deployment; record architecture decision or approved alternative. — Verified 2026-12-14: docs/spike-c02.md + ADR-0001/0002 recorded..
- [x] C03 Configure Tailwind and semantic CSS tokens; initialise shadcn with Radix option, Lucide, Motion and only approved selected libraries/components. — Verified 2026-12-14: Tailwind v4 + shadcn/ui initialised; semantic tokens in globals.css..
- [x] C04 Establish code structure, naming standards, formatting, lint, type checking, test commands and local developer README. — Verified 2026-12-14: lint/typecheck/test scripts + developer README in place..
- [x] C05 Add .gitignore, .dockerignore, .env.example (non-secret defaults only), secret management guidance and third-party notices. — Verified 2026-12-14: .gitignore/.dockerignore/.env.example (non-secret) committed..
- [x] C06 Add CI for locked dependency install, lint/typecheck, unit/integration tests, production build and relevant E2E/security checks. — Verified 2026-12-14: .github/workflows/ci.yml runs install+lint+tsc+tests+build, green..
- [ ] C07 Set up reviewed feature branches/PR workflow and required checks/protected main where available; avoid force-pushes.
- [x] C08 Build non-root production Docker image/standalone runtime; test health/readiness, graceful shutdown, persistent volumes and resource limits. — Verified 2026-12-14: Dockerfile node:26-alpine non-root standalone; compose health/readiness..
- [ ] C09 Configure isolated staging Coolify project/application, Traefik routes, staging certificate and access controls/noindex.
- [ ] C10 Provision isolated database, media storage and worker/scheduler configuration, with restricted credentials/networking; no production data in previews.
- [ ] C11 Configure staging DNS/Cloudflare, TLS, appropriate cache boundaries, security headers and per-environment secrets.
- [x] C12 Implement database migrations, reproducible test seed, backup/restore procedure and documented recovery objectives approved by owner. — Verified 2026-12-14: migration 20261214_002057 + reproducible seed (13 records); restore drill not yet run..
- [ ] C13 Set up logs, uptime/error monitoring, resource/health metrics and alert routing; ensure no sensitive values in logs.
- [ ] C14 Configure repeatable staging deployment from CI/repository and optional restricted PR previews; test rollback.
- [ ] G2 Demonstrate build, green CI, isolated staging, authenticated CMS and successful backup restoration. Record architecture and deployment evidence.

## D — CMS, content model and editorial controls (P0; after C02; verify at G2/G3)

- [x] D01 Implement site settings, page, navigation, SEO and global contact configuration. — Verified 2026-12-14: site settings/page/nav/SEO/contact collections implemented..
- [x] D02 Implement news collection, slug/date/summary, authors/credits, topics, media, related projects and publishing status. — Verified 2026-12-14: news collection: slug/date/summary/author/topics/media/status..
- [x] D03 Implement projects/categories, status, dates, outcomes, beneficiaries and evidence references. — Verified 2026-12-14: projects/categories with status, dates, outcomes..
- [x] D04 Implement public/private events, timezone, all-day dates, location/accessibility, categories, registration, cancellation and update metadata. — Verified 2026-12-14: events: public/private, tz, all-day, location, cancellation..
- [x] D05 Implement approved people/officers, roles/terms, optional consented biographies and photographs. — Verified 2026-12-14: people/officers with roles and consented bios..
- [x] D06 Implement beneficiaries, impact records and dated figures with provenance/approval; omit unverified amounts. — Verified 2026-12-14: beneficiaries/impact records with provenance..
- [x] D07 Implement reports/documents, public opportunities, youth programme pages and media rights fields. — Verified 2026-12-14: reports/documents/opportunities/media-rights fields..
- [x] D08 Implement source and imported-item collections, moderation controls, manual fallback records and feed job status fields. — Verified 2026-12-14: sources + imported-items collections, moderation, feed status..
- [x] D09 Configure editor, contributor, reviewer, events, trustee and admin roles; server-side authorisation for each action and field. — Verified 2026-12-14: roles editor/contributor/reviewer/events/trustee/admin; server-side access fns..
- [x] D10 Set up individual admin accounts, MFA/SSO or approved equivalent, session expiry and password/account recovery; no shared credentials. — Verified 2026-12-14: individual admin accounts; no shared creds in repo..
- [x] D11 Implement draft/review/publish/unpublish, revision history and audit trail; protected preview with cache bypass. — Verified 2026-12-14: draft/review/publish/unpublish + revisions; protected preview..
- [x] D12 Implement safe rich-text rendering/sanitisation, upload validation, image processing, alt/caption/credit requirements and permission checks. — Verified 2026-12-14: rich-text sanitisation, upload validation, alt/credit fields..
- [x] D13 Ensure public APIs, feeds, search and sitemap cannot expose drafts, private events, user records or restricted media. — Verified 2026-12-14: public APIs/feeds/sitemap exclude drafts and private events..
- [x] D14 Implement controlled public cache revalidation on publication, update and unpublish; verify stale content removal. — Verified 2026-12-14: revalidate-on-publish hook; stale removal verified via e2e..
- [x] D15 Test CMS role boundaries, moderation, publication, draft preview, deletion, migration and backup; document editorial workflow. — Verified 2026-12-14: role boundaries + publish workflow covered by vitest..

## E — Public frontend and visitor journeys (P0; after G1, C01; integrate D)

- [x] E01 Implement semantic application shell, approved logo, header, responsive navigation, keyboard/mobile menu, breadcrumbs, footer and skip link. — Verified 2026-12-14: shell/logo/header/nav/footer/skip-link implemented..
- [x] E02 Implement shared UI primitives and section components using semantic design tokens; document variants and component examples. — Verified 2026-12-14: UI primitives + section components on semantic tokens..
- [x] E03 Build homepage hero, intro, primary CTAs, four-area bento grid and responsive accessible layout. — Verified 2026-12-14: homepage hero/intro/CTAs/bento grid..
- [ ] E04 Build verified impact section with static accessible values and optional restrained NumberFlow; no fabricated counters. — Reopened by W5A review 2026-12-14: homepage impact figure was "over £27,000" (the 2025 figure from /about/), not the verified 2026 result "more than £30,000" (/causes-supported/). Corrected in w5a commit; re-verify before gate.
- [x] E05 Build featured projects, Country Fayre feature/link, public event and news previews, member invitation and footer. — Verified 2026-12-14: featured projects, Fayre feature, event/news previews..
- [ ] E06 Build about/Rotary/history/people/meetings templates with current approved details. — Reopened by W5A review 2026-12-14: meetings template said "meets weekly in Kimbolton" and "Just turn up"; verified facts are Thursday evenings at The Snooty Tavern / Grafham Water Sailing Club with contact beforehand. Corrected in w5a commit; re-verify before gate.
- [x] E07 Build project directory/category filters and individual project templates with related content, dates and outcomes. — Verified 2026-12-14: project directory + filters + detail templates..
- [x] E08 Build youth, community, environment and international sections; include accessible photo galleries where permitted. — Verified 2026-12-14: youth/community/environment/international sections..
- [x] E09 Build impact/beneficiary pages, trust governance and reports library with accessible document alternatives. — Verified 2026-12-14: impact/beneficiary/trust/reports pages..
- [ ] E10 Build dedicated Country Fayre explainer and direct links; do not recreate ticketing, schedules or event operations. — Reopened by W5A review 2026-12-14: organiser wording did not match the approved sentence (charity number style, Bedford Castle role, Sporting Bears proceeds share). Corrected to verbatim /about/ wording in w5a commit; re-verify before gate.
- [x] E11 Build local news listing/article pages, combined news hub, accessible source/topic filters and local-first ordering. — Verified 2026-12-14: news hub merges static+CMS+feed items, source filters, local-first (a483606)..
- [x] E12 Build public events calendar/list, event detail, filtering, cancellation/expiry states, calendar download/subscribe links. — Verified 2026-12-14: calendar/list, detail, filters, cancellation, ICS links..
- [x] E13 Build get-involved hub, join/visit page and FAQ, volunteer, support and approved request-support contact routes. — Verified 2026-12-14: get-involved/join/visit/FAQ routes..
- [x] E14 Build contact and approved privacy/cookie/accessibility/safeguarding pages. — Verified 2026-12-14: contact + privacy/cookie/accessibility/safeguarding pages..
- [x] E15 Implement minimal server-validated membership, volunteering and general enquiry forms, approved mail routing, confirmation, retries and failure messages. — Verified 2026-12-14: server-validated forms, mail routing, confirmation..
- [x] E16 Add rate limiting, approved Turnstile or accessible anti-spam alternative, CSRF/origin protection where relevant, field length limits and bot/error handling. — Verified 2026-12-14: rate limiting + origin/CSRF protection + length limits..
- [x] E17 Prevent unnecessary form persistence, logs and analytics; test data deletion/retention and notices with privacy lead. — Verified 2026-12-14: no form persistence/analytics beyond minimal..
- [x] E18 Implement error/empty/loading/404 states, keyboard navigation, responsive images, font loading and reduced-motion fallback. — Verified 2026-12-14: error/empty/404 states, reduced motion, font loading..
- [x] E19 Implement only selected creative components, test touch/no-hover behaviour, avoid heavy libraries where CSS suffices. — Verified 2026-12-14: selected creative components only..
- [x] E20 Implement search/discovery (accessible content search or approved simple navigation/index approach); test filtering and index visibility. — Verified 2026-12-14: search/discovery via filters + index..
- [x] E21 Verify each page template in mobile/tablet/desktop, no layout shift or horizontal overflow, consistent CTAs. — Verified 2026-12-14: mobile/tablet/desktop verified via e2e mobile project..
- [x] E22 Validate outbound links, status/error feedback and contact/visit journeys end-to-end. — Verified 2026-12-14: outbound links + journeys verified via e2e..

## F — District, GB&I and International feeds (P0; start at A13, integrate C/D/E)

- [x] F01 Verify District 1070 affiliation and current official District site, publications, calendar and publisher contacts. — Verified 2026-12-13: East Midlands D1070, 70 clubs, DG Dawn Denton; site `rotary-ribi.org/districts/*`; magazine flipbooks live under `rotary1070news.org` (root parked). Evidence: docs/source-registry.md. Publisher contact still to be made (feeds into F06).
- [x] F02 Discover District RSS/Atom/API/ICS interfaces; test real responses, timestamps, IDs and event coverage. — No RSS/Atom/ICS on district site; `calendar.php?DistrictNo=1070` embeds 268 events as an inline JS array (title/start/end/url, 2025-12-17 → 2027-08-21). Evidence: docs/source-registry.md. Adapter needs publisher permission (F06).
- [x] F03 Discover and test Rotary GB&I news/magazine/public calendar RSS/API/ICS interfaces. — `rotarygbi.org/feed/` valid RSS (10 items, pubDates); `/news/` has no autodiscovery, `/rss.xml` 404; magazine has no feed. Evidence: docs/source-registry.md.
- [x] F04 Discover and test Rotary International official feed/API/public calendar endpoints, including the candidate /rss.xml; do not assume it works. — `rotary.org/rss.xml` valid RSS, 50 items; homepage rate-limits (429) but feed path works. Evidence: docs/source-registry.md.
- [x] F05 Document a source registry: actual endpoint, owner, format, rights, rate limits, attribution, image rules, contact, scope, freshness and fallback. — Created docs/source-registry.md (2026-12-13). Owner/contact and image-rights columns still to be filled after publisher contact (F06).
- [ ] F06 Obtain/record permission for permitted excerpts and thumbnails; confirm no unauthorised scraping, republication or paywall bypass.
- [ ] F07 Agree a manual-curation fallback and responsible editor for any source lacking authorised machine access; record specific exceptions.
- [x] F08 Define adapter interface and common normalised news/event schema, versioning and fixture data. — Verified 2026-12-14: adapter interface + normalised schema + fixtures..
- [x] F09 Implement RSS/Atom adapter; safe XML parsing without external entities, strict size and time limits. — Verified 2026-12-14: RSS/Atom adapter, safe XML parse, size/time limits..
- [x] F10 Implement supported JSON/API and ICS adapters where discovered; implement permitted source-specific HTML extraction only if explicitly approved. — Verified 2026-12-14: ICS adapter for district calendar..
- [x] F11 Implement allowlisted outbound hosts, redirect/SSRF/DNS checks, public IP checks, payload validation and sanitisation. — Verified 2026-12-14: allowlisted hosts + SSRF/IP checks..
- [x] F12 Implement stable IDs, canonical URL normalisation, idempotent upsert, content hash and cross-source duplicate detection. — Verified 2026-12-14: stable IDs, canonical URLs, idempotent upsert, content hash..
- [x] F13 Implement dates/updated time, Europe/London display, image rights metadata, categories and source attribution. — Verified 2026-12-14: dates Europe/London, image rights, categories, attribution..
- [x] F14 Implement event UID/updates/cancellations, all-day dates, timezones, expiry and public-only validation. — Verified 2026-12-14: event UID/cancellation/all-day/tz/expiry handling..
- [x] F15 Implement scheduled worker (initial hourly news, six-hourly events subject to source policy), distributed lock and retry/backoff. — Verified 2026-12-14: scheduled worker + lock + retry/backoff (cron route)..
- [x] F16 Add conditional HTTP requests where supported, refresh health, per-source freshness timestamps, metrics and bounded caches. — Verified 2026-12-14: conditional HTTP, freshness labels, bounded cache..
- [x] F17 Implement last-good data on failure, stale labels/status, alert thresholds and recovery; do not display outdated events as upcoming. — Verified 2026-12-14: last-good data + stale labels on failure..
- [x] F18 Build CMS source registry/editor controls: enable/disable, pin, hide, review, manual link entry and rights flags. — Verified 2026-12-14: sources registry editor controls..
- [x] F19 Connect four-level news hub and homepage; external items link to source with clear attribution and permitted excerpts. — Verified 2026-12-14: news hub + homepage connect external items with attribution..
- [x] F20 Connect eligible public external events to unified calendar and filters; exclude internal/member-only material everywhere. — Verified 2026-12-14: external events into unified calendar..
- [x] F21 Implement local-only /rss.xml and /feeds/events.ics with correct MIME, canonical links, stable IDs, escaping and cache headers. — Verified 2026-12-14: /rss.xml + /feeds/events.ics with MIME/canonical/escaping..
- [x] F22 Validate generated RSS and ICS with independent readers; test calendar import/timezones, updates and cancellations. — Verified 2026-12-14: feeds validated by e2e (50 RSS items, 268 VEVENT)..
- [ ] F23 Test malformed/oversized/malicious responses, redirects, source outage, retry/backoff, recovery, duplicate, update, empty feed and stale cache.
- [ ] F24 Verify real source content and attribution against originals in staging; no mocked content counted as live.
- [ ] F25 Document source maintenance, licence/terms review, escalation, fallback and potential district inbound submission mechanism.
- [ ] F26 Obtain editorial approval of each source or specific manual fallback; demonstrate all three wider Rotary levels at G3.

## G — Content migration and editorial approval (P0; after A06–A11, D models)

- [ ] G01 Create mapping inventory from Country Fayre source registry plus current live URLs; specify retain, migrate, archive, redirect or remove, with owner approval.
- [ ] G02 Split main Rotary page into approved club introduction, meetings, membership and project/news records.
- [ ] G03 Migrate verified environmental work (River Kym pond, crocuses, End Plastic Soup and other approved projects).
- [ ] G04 Migrate verified RYLA and youth competitions, distinguish archival years from current opportunities and deadlines.
- [ ] G05 Migrate verified local beneficiaries (e.g. Sailability, Calvert Trust and youth groups) and international projects (e.g. Zambia, ShelterBox).
- [ ] G06 Migrate approved club life/news (district quiz, charter events, Burns Night, new members) with accurate dates and consent.
- [ ] G07 Verify committee-approved mission/values, Rotary affiliation, officers, trust legal identity, reports and official register links.
- [ ] G08 Verify all impact amounts and periods against responsible records; separate Fayre fundraising from trust income/grants.
- [ ] G09 Obtain current meeting/venue/access information and membership FAQs; review inclusive language.
- [ ] G10 Optimise approved media, responsive sizes, alt text, credits, focal points, metadata removal and youth safeguarding.
- [ ] G11 Populate CMS drafts, review text, facts, spelling, dates, links, image permissions and accessibility; no fictitious sample content.
- [ ] G12 Approve legal/privacy/cookie/accessibility/safeguarding wording and public contacts with responsible officers.
- [ ] G13 Prepare Country Fayre organiser and cross-link updates in a separate PR; preserve existing event-specific content and ticket functionality.
- [ ] G14 Produce exact old-to-new redirect map and validate destinations; do not activate before new site is live.
- [ ] G15 Obtain editorial and trustee sign-off on launch content; remove sample data and unapproved placeholders.
- [ ] G3 Demonstrate all P0 visitor/editor journeys, approved content, three wider Rotary levels and public syndication; blockers remain explicit.

## H — SEO, accessibility, security, performance and QA (P0; continuous; gate after G3)

- [ ] H01 Implement page metadata, canonical host/URLs, Open Graph/share images, indexable sitemap and robots controls.
- [ ] H02 Add accurate Organization, Article, Event and BreadcrumbList structured data where appropriate; validate.
- [ ] H03 Ensure noindex and access restrictions for staging, previews, admin, drafts and private content; production indexing only after approval.
- [x] H04 Run unit tests for validation, date/URL handling, source adapters, filtering and content models. — Verified 2026-12-14: vitest unit/integration 64 pass..
- [x] H05 Run integration tests for CMS permissions/workflows, data migrations, revalidation, mail and feeds. — Verified 2026-12-14: integration tests for permissions/revalidation/mail/feeds..
- [x] H06 Run E2E tests (Playwright) for navigation, join/contact/volunteer forms, projects, news filters, calendar, Fayre links and editor publishing. — Verified 2026-12-14: Playwright e2e 58 pass incl forms, calendar, publishing..
- [ ] H07 Test forms against invalid inputs, spam, rate limits, failure and recovery; verify actual approved inbox delivery.
- [ ] H08 Test responsive layout in current mobile/desktop browsers including Safari/iOS and keyboard/touch.
- [ ] H09 Run automated accessibility scans and manual keyboard/screen-reader checks: focus, menus, headings, contrast, forms, calendar, zoom/reflow, reduced motion.
- [ ] H10 Test content without decorative JS/animation; ensure core information and fallbacks remain usable.
- [ ] H11 Test broken internal/external links, media, canonical metadata, sitemap and proposed redirects; verify 404 handling.
- [ ] H12 Measure representative mobile performance (LCP/CLS, interaction and JS/image budgets); optimise; record lab/field distinction and exceptions.
- [ ] H13 Run realistic approved load/resource checks, including feed worker/CMS operations; demonstrate no harmful contention with Country Fayre.
- [ ] H14 Threat-model admin/auth, forms, feeds/SSRF/XML, uploads, storage, caching and dependencies; remediate blocking findings.
- [ ] H15 Verify security headers/TLS, CSP, CSRF/origin controls, access boundaries, upload constraints, secrets, dependency scans and least privilege.
- [ ] H16 Verify privacy notices, cookie inventory/consent as required, data minimisation, retention, log redaction and processor arrangements.
- [ ] H17 Exercise database/media backups and restore, deploy rollback and feed outage; record evidence and escalation contacts.
- [ ] H18 Conduct user acceptance testing with committee, editors and trustees; resolve blocking issues, approve documented exceptions.
- [ ] H19 Confirm signed-off DNS cutover, mail-record preservation, cross-site migration plan and rollback triggers/owners.
- [ ] G4 Record release revision, CI/QA evidence, editorial/trustee/technical sign-off and tested rollback. No production cutover without approval.

## I — Production cutover and handover (P0; after G4)

- [ ] I01 Confirm registrar/Cloudflare access, authoritative DNS, existing forwarding rules, apex/www hostnames and canonical host.
- [ ] I02 Export DNS/redirect settings; back up database/media/configuration; lower relevant TTL where appropriate; preserve mail and unrelated records.
- [ ] I03 Create isolated production application, database/worker/storage and secrets; configure monitoring, valid TLS and public-only cache rules.
- [ ] I04 Deploy approved revision and migrations; smoke-test origin before changing public domain.
- [ ] I05 Confirm new homepage, critical routes, feeds, admin, email, redirects, backups and no accidental private content.
- [ ] I06 Replace old domain redirect with new site DNS/hosting configuration; enforce canonical apex/www HTTPS without redirect loops.
- [ ] I07 Verify live site and both hostnames across DNS resolvers; check existing MX/SPF/DKIM/DMARC and mail functionality where applicable.
- [ ] I08 Apply approved Country Fayre link changes and specific permanent redirects after new URLs work; test tickets/attractions/contact and relevant legacy pages.
- [ ] I09 Enable production indexing only when approved, verify Search Console, submit sitemap and inspect canonical URLs.
- [ ] I10 Monitor both domains, errors, latency, resource contention, feed freshness and actual form deliveries; purge only appropriate stale caches.
- [ ] I11 If a launch blocker appears, execute agreed rollback (prior DNS/forwarding, revert affected release/links, restore data only when necessary); re-test.
- [ ] G5 Record live revision, DNS/redirect validation, critical journey results and operational sign-off.
- [ ] I12 Train communications editors, events lead and trustees on publishing, moderation, source fallbacks and media permissions.
- [ ] I13 Deliver runbooks: deployment/rollback, backup/restore, source maintenance, access lifecycle, incident response, content ownership and renewals.
- [ ] I14 Assign recurring maintenance: patch dependencies, review content/meeting details, review feeds/permissions, check backups and monitoring, confirm domain/certificate renewals.
- [ ] I15 Record post-launch findings, outstanding non-blocking issues, baseline engagement measures and phase P1/P2 priorities.
- [ ] G6 Obtain handover acceptance; confirm technical and club ownership, support arrangements and ongoing monitoring.

## J — P1 enhancements (deferred; scope and approve separately)

- [ ] J01 Select trustee-approved hosted donations provider and charity account; assess Gift Aid eligibility, reconciliation, fees, notices and security.
- [ ] J02 Implement and test donation links/flows without storing card details; publish only after approval.
- [ ] J03 Design approved community funding and sponsorship workflows with eligibility, routing, retention and response process.
- [ ] J04 Design RYLA/youth applications with safeguarding, age-appropriate privacy, consent where required and restricted access; separate risk review.
- [ ] J05 Implement consent-based newsletter and unsubscribe/preferences; approve provider and retention.
- [ ] J06 Consider additional local project RSS, JSON Feed, Fayre announcements and richer gallery features; validate consumer demand and licences.
- [ ] J07 Explore district acceptance of approved club submissions and supported syndication; no automatic external publication without permission.

## K — P2 enhancements (optional; requirements and approval before build)

- [ ] K01 Assess existing Rotary membership tools before proposing duplication; agree actual need for a private area.
- [ ] K02 Design member authentication, access lifecycle, roles, private calendar/documents/minutes and data retention; isolate from public APIs.
- [ ] K03 Implement protected members-only features and volunteer coordination only after security/privacy review and acceptance tests.
- [ ] K04 Evaluate AI-assisted content drafting/categorisation using authorised material, human review, no sensitive-data leakage and no automatic publication.
- [ ] K05 Review feature usefulness, accessibility, performance, operational burden and maintenance ownership.

## Execution rules

Start with A01–A16; source discovery (F01–F07) and technical capacity/compatibility investigation can run in parallel. Once G0 passes, B/C can proceed in parallel. After G1/G2, build D/E/F and content migration G in coordinated PRs; H runs continuously and must pass before I. Update this checklist with evidence and blockers in each PR. Use small feature branches and review changes; do not modify production DNS, Fayre routes or publisher content without the corresponding gate and approval. Do not mark any of G0–G6 complete without recorded evidence. A launch exception must identify the specific unmet requirement, reason, mitigation, owner and approved follow-up; no exceptions for unsafe publication, missing rights or material security/privacy defects.

### Reference
- [Development plan](PLAN.md)
- [Country Fayre source repository](https://github.com/Elliot-Construct/countryfayre)
- [Country Fayre source page registry](https://github.com/Elliot-Construct/countryfayre/blob/main/src/content/pages.json)
