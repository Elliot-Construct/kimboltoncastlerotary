# Kimbolton Castle Rotary Club — Website development plan

**Status:** Proposed implementation baseline · 13 December 2026  
**Repository:** [Elliot-Construct/kimboltoncastlerotary](https://github.com/Elliot-Construct/kimboltoncastlerotary)  
**Execution backlog:** [TODO.md](TODO.md)  
**Delivery:** Independent website, followed by controlled migration from the Country Fayre website.

This document defines what to build and why. TODO.md defines the implementation sequence, dependencies, acceptance gates and evidence required to complete it. It is a plan, not evidence that the website, integrations, hosting or permissions have been implemented or approved.

## 1. Purpose and success criteria

Create a welcoming, contemporary public home for Kimbolton Castle Rotary Club, its charitable activities and its wider Rotary connections. Replace the existing redirect from the club domain to the Country Fayre Rotary page, without disrupting the Fayre, its tickets or its search visibility.

The site should enable people to:
- Understand the club, Rotary's purpose and how it serves the community.
- Discover local, youth, environmental and international projects and verified charitable outcomes.
- Attend a meeting, express interest in membership, volunteer or contact the club.
- Find current public events, club news and relevant news from District 1070, Rotary Great Britain & Ireland (GB&I) and Rotary International.
- Understand the distinction between the club, the Kimbolton Castle Rotary Club Charitable Trust (registered charity no. 1202957; verify current register details before publication), and the Country Fayre event.
- Find the Country Fayre without duplicating its visitor information, booking or ticketing functions.

Success is measured by completed and tested visitor journeys, successful editorial publishing, reliable news ingestion, maintained legacy links, accessibility, performance and agreed club ownership. Agree qualitative and numerical engagement targets with the committee after establishing a baseline; do not invent impact or recruitment statistics.

## 2. Scope, priorities and governance

| Priority | Scope |
| --- | --- |
| P0 — launch | Standalone branded site, local content, projects, public news and calendar, membership/volunteer/contact enquiries, charitable trust and reports, Country Fayre links, CMS, three wider Rotary source integrations, outbound club RSS and iCalendar, accessibility, SEO, security, monitored deployment and migration. |
| P1 — after launch | Donations through approved charity payment provider, Gift Aid where applicable, funding/sponsorship enquiries, youth application workflows, newsletter, richer galleries and feed curation. |
| P2 — optional | Private member area, protected minutes, members-only calendars, volunteer coordination, AI-assisted drafting or classification with human oversight. |

Club committee owns public club content and recruitment. Trustees approve legal identity, charitable claims, reports, donations and finance. A designated communications lead owns publication and feed curation. Technical maintainers own the application, security, backups, availability and release process. Safeguarding/privacy leads approve policies, permissions, personal-data workflows and youth materials. Name actual owners and escalation contacts during discovery. Do not place credentials, personal contact lists, private minutes, applicant data or unlicensed photos in this public repository.

### Decision gates
- G0 Discovery: approve scope, owners, domain, identity and data-handling assumptions.
- G1 Design: approve accessible desktop/mobile designs and content architecture.
- G2 Foundation: functioning isolated staging, CI, CMS and backups.
- G3 Feature complete: all P0 journeys, content, feeds and calendar demonstrated.
- G4 Release readiness: approved content, tested security/accessibility/performance, rollback rehearsed, committee and technical sign-off.
- G5 Launch: change the redirect only after G4; verify both websites and monitor.
- G6 Handover: owners trained, operational checks and recovery documented.

If a gate fails, record the blocker and evidence, remediate, and repeat the gate. Do not quietly downgrade P0 functionality or publish unapproved placeholders.

## 3. Brand and creative direction

**Design concept:** modern British heritage meets community action. Proposed editorial headline: *Rooted in Kimbolton. Reaching beyond.* Rotary's official identity and the club's approved language take precedence. Use the official personalised club logo from Rotary Brand Center; do not redraw, recolour or fabricate the Rotary wheel. Show the club's people doing real work, rather than stock imagery or anonymous corporate photographs. Use castle/local imagery where relevant and permission is established.

Design should feel like a modern charitable foundation and digital magazine, with character, strong hierarchy and modest, purposeful motion. Avoid neon/glassmorphism, generic SaaS dashboards, custom cursors, scroll hijacking, excessive shadows and decorative animation that competes with content.

### Proposed design tokens (validate against current official brand guidance)
| Token | Candidate |
| --- | --- |
| Rotary Royal Blue | #17458F |
| Rotary Azure | #0067C8 |
| Rotary Gold | #F7A81B |
| Charcoal | #54565A |
| White | #FFFFFF |
| Heritage ivory (supplemental) | #F7F5EF |
| Deep navy (supplemental) | #102A52 |
| Body/UI | Open Sans, accessible system fallback |
| Editorial accents | Georgia or approved serif fallback |

Use CSS semantic tokens for foreground/background, link, surface, borders, focus, status, spacing, type scale, radii, shadows, animation and breakpoints. Test contrast, including gold accents; never rely on colour alone. Start with a 4/8px spacing system, 12-column desktop grid, responsive content widths and readable article measures (approximately 65–75 characters). Define light mode as the launch baseline. Preserve native browser zoom and user preferences.

### Design methodologies
- **Swiss/International Typographic Style:** purposeful grids, whitespace, hierarchy and alignment; applies to articles, reports and information.
- **Editorial and heritage design:** full-width photography, serif accent headings, restrained rules and strong narratives.
- **Bento layouts:** responsive asymmetric grids for areas of work, selected projects and featured stories. Maintain meaningful DOM order on mobile.
- **Scrollytelling:** club history and fundraising-to-impact journeys; content remains readable without JS, motion or scroll effects.
- **Digital magazine:** clear headlines, source labels, dates, categories and featured articles for the unified news hub.
- **Atomic Design:** tokens → primitives → components → sections → templates; avoid duplicated one-off patterns.
- **User-centred and mobile-first design:** validate tasks with prospective members, older users, volunteers and editors; use Gestalt principles and Nielsen usability heuristics.
- **Progressive enhancement and WCAG 2.2 AA:** essential navigation, content and actions work without motion or client-side enhancement; audit screen reader and keyboard use.

### Frontend libraries and component selection
| Layer | Proposed choice |
| --- | --- |
| App foundation | Next.js App Router, React, TypeScript |
| Styling | Tailwind CSS, CSS custom properties |
| Primitives | shadcn/ui configured for Radix UI, Lucide icons |
| Motion | Motion (motion.dev), CSS transitions, NumberFlow selectively |
| Creative components | Selected Aceternity UI and Magic UI implementations, not their full template collections |
| Galleries | Embla Carousel, only where useful; accessible static fallback |
| CMS | Payload CMS + PostgreSQL, subject to compatibility and operational spike |

Review latest stable mutually compatible versions, dependency security and component licences before pinning a lockfile. Confirm shadcn's Radix option at implementation; do not mix primitive systems unnecessarily. Prefer one implementation per interaction. Selective component candidates:
- Aceternity Hero Parallax (restrained), Bento Grid, Timeline, Tracing Beam, Focus Cards and Expandable Cards for projects/history; no hover-only content.
- Magic UI Blur Fade, Animated Beam, Animated List and Dotted Map; Globe only if it contributes meaningful information. The wider-Rotary network illustration may connect District, GB&I and International to Kimbolton but must not imply a technical hierarchy or live feed status that is not true.
- NumberFlow **or** Number Ticker for verified, dated impact statistics; static accessible number always present.
- All motion honour prefers-reduced-motion; no unavoidable autoplay. Use CSS for simple transitions; lazy load genuinely heavy optional components.

References: [Rotary Brand Center](https://brandcenter.rotary.org/), [Tailwind](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/), [Radix](https://www.radix-ui.com/), [Motion](https://motion.dev/), [Aceternity UI](https://ui.aceternity.com/), [Magic UI](https://magicui.design/), [NumberFlow](https://number-flow.barvian.me/), [Lucide](https://lucide.dev/), [Embla](https://www.embla-carousel.com/), [WCAG 2.2](https://www.w3.org/TR/WCAG22/). These are candidate references; verify current documentation and licences during implementation.

## 4. Information architecture and page requirements

Proposed main navigation: Home · About Us · Our Work · What's On · News & Stories · Get Involved · Our Charitable Trust · Contact. Put Country Fayre in a prominent feature/link, not a competing ticketing navigation. Use a clear mobile menu, breadcrumbs where useful, contextual CTAs, footer links and searchable content.

| Route (proposed canonical paths) | Content / primary action |
| --- | --- |
| / | Purpose, featured work, verified impact, Fayre, public events, club-first news, wider Rotary, membership invitation |
| /about | Club introduction, values, history and reach |
| /about/rotary | What Rotary is, Service Above Self, district/GB&I/international links |
| /about/people | Approved officers and optional consented member profiles |
| /about/meetings | Verified schedule, venues, access and how to arrange a visit |
| /our-work | Project directory with filters |
| /our-work/community | Local service, grants and practical projects |
| /our-work/youth | RYLA, competitions and youth development |
| /our-work/environment | Conservation, End Plastic Soup and other verified work |
| /our-work/international | Overseas projects, humanitarian initiatives |
| /our-work/[category]/[slug] | Detailed project stories, dates, outcomes and related articles |
| /our-work/impact | Beneficiaries and verified dated figures |
| /country-fayre | Event purpose, organiser relationship and external official event link |
| /whats-on | Filterable public calendar, upcoming events and subscription |
| /whats-on/[slug] | Local event details, location/accessibility, booking link or contact |
| /news | Combined editorial hub: local, district, GB&I and international |
| /news/[slug] | First-party club article; external cards link to the original site |
| /get-involved | Membership, volunteering and support pathways |
| /get-involved/join | Inclusive membership FAQ, visitor enquiry |
| /get-involved/volunteer | Public opportunities and volunteering enquiry |
| /get-involved/support | Approved support routes; link to authorised donation method if one exists |
| /get-involved/request-support | Approved public enquiries from community organisations, or clear contact route pending formal application process |
| /charitable-trust | Legal identity, remit, trustees/registration as approved, governance |
| /charitable-trust/reports | Annual reports and accessible documents |
| /contact | General enquiries, verified contact routes |
| /privacy, /cookies, /accessibility, /safeguarding | Approved public notices and relevant contacts |
| /admin | Authenticated editorial administration (not indexed) |
| /rss.xml, /feeds/events.ics | Public local-only machine-readable syndication |
| /sitemap.xml, /robots.txt | Search discovery controls |

Use query parameters or accessible controls for news/event/category filtering; define canonical rules for filtered pages. Reserve static routes so they cannot conflict with dynamic slugs. Provide friendly 404, empty, loading and error states. Agree trailing-slash policy and route redirects once; use it consistently.

### Homepage sequence and responsive behaviour
1. Header: authorised logo, simple nav, visible Get Involved CTA, responsive keyboard-friendly menu.
2. Hero: approved photograph of people in action or relevant local heritage; meaningful H1, short value proposition and Join/Discover Our Work CTAs. Do not hide heading in an image.
3. Intro: what makes this local club distinctive.
4. Four areas of work: community, youth, environment and international, with accessible bento composition.
5. Charitable impact: dated, source-backed figures and transparent labels; omit unverified numbers.
6. Featured projects: photos, outcomes and routes to further information.
7. Country Fayre: distinct branded feature with direct official external link.
8. Upcoming public events and meeting invitation.
9. News & Stories: prioritise original club stories; curated or recent regional/national/global headlines below, each attributed.
10. Member/volunteer stories and inclusive invitation to attend a meeting.
11. Footer: legal identities, charity registration, contact, policies and approved wider Rotary links.

At small widths use stacked editorial flow, generous tap targets, and non-disruptive menu behaviour. No horizontal overflow, no essential hover-only or carousel-only content. Use image focal points, responsive sources, meaningful alt text, captions and lazy loading below the fold.

## 5. Content migration, evidence and editorial model

Reference repository: [Country Fayre](https://github.com/Elliot-Construct/countryfayre). Its checked-in [page registry](https://github.com/Elliot-Construct/countryfayre/blob/main/src/content/pages.json) contains a source snapshot with confirmed legacy slugs, and its [README](https://github.com/Elliot-Construct/countryfayre/blob/main/README.md) documents Next.js static export and content checks. Inspect the current live site as well; the registry is a starting point, not the final authoritative source. Do not automatically assume old dates, contacts, beneficiaries or charitable figures are current.

| Legacy Fayre path | Proposed disposition (after Rotary launch approval) |
| --- | --- |
| /kimbolton-castle-rotary-club/ | Retain a concise organiser introduction and prominent link to the club's new website |
| /ryla/ | Migrate to /our-work/youth/ryla; approved permanent redirect after new destination works |
| /end-plastic-soup/ | Migrate to /our-work/environment/end-plastic-soup; approved permanent redirect |
| /district-quiz-champions/ | Migrate to /news/district-quiz-champions; approved permanent redirect |
| /causes-supported/ | Keep Fayre-specific fundraising information; link to wider club impact |
| /about/, /tickets/ and event-specific routes | Retain and avoid regression |

Split the existing Rotary page into discrete records: club history/meetings; River Kym wildlife pond; crocus planting; End Plastic Soup; RYLA; young writer/artist/photographer/environmentalist activities; Grafham Water Sailability; Calvert Trust; Scouts/Guides/Rainbows; Zambia education and ShelterBox; district quiz, Alex Tudor charter night, other charter dinners and Burns Night; member introductions. These are candidate migration items from prior planning; verify original text, dates, images, naming and rights before publishing. Preserve provenance, original publication date and attribution. Check whether archived information should be updated, retained as archive, or excluded. Reconcile legal distinction between the trust and club, including the Fayre organiser wording and Bedford Castle Rotary Club's contributions. Use the approved wording from the Fayre where applicable, not generic assumptions.

Do not publish stock imagery as evidence of club activity. Build a private asset/provenance register (source, owner, licence/consent, allowed use, alt text, caption, date, crop/focal point). Remove unnecessary metadata and personal information from media. Special care for children's photos: follow safeguarding policy and approvals; publish no unnecessary identifying detail. Only publish approved contact channels and member profiles. Verify reports against official trustee records and make documents accessible.

### CMS content model
| Collection | Essential fields |
| --- | --- |
| Site settings / pages | Slug, title, navigation, sections, SEO, legal/contacts, status |
| News | Slug, title, summary, rich content, image, author/attribution, date, categories, project relationships, status, SEO |
| Projects | Slug, category, dates, status (planned/active/completed/archived), summary, outcomes, location, partners, media, supporting evidence |
| Events | Slug, title, start/end, IANA time zone, venue, public/private, categories, accessibility, cancellation status, organiser, booking URL |
| People | Approved public name, role, term, optional biography/photo, publication permission |
| Beneficiaries / impact | Name, description, year, verified amount and currency when appropriate, fund/source, evidence reference, approval |
| Reports | Year, title, accessible document, summary, approved publication date |
| Opportunities | Type, summary, eligibility, deadline, approved contact/action, status |
| Media | Alt text, caption, credit, rights/consent status, focal point, usage constraints |
| External sources/items | See feed specification in section 6 |
| Enquiries (only if needed) | Minimal fields, purpose, consent/notice record as applicable, access/retention, status; prefer approved delivery without unnecessary durable storage |

All content uses draft/review/publish, preview, unpublish and audit trail. Public endpoints expose published records only. Assign least-privilege roles: administrator, communications publisher, contributor, events coordinator, trustee and reviewer. Use individual accounts and MFA/SSO or a documented equivalent where supported. Restrict trustees' financial publishing and safeguard sensitive data. CMS upload constraints, image processing, sanitisation and preview access must be enforced server-side.

## 6. Wider Rotary integrations — mandatory launch workstream

Build the site as a connected news and public-events hub, with four source levels: local club (first-party), District 1070, Rotary GB&I, Rotary International. Verify district affiliation and the current official source URLs before enabling. Candidate sources below are discovery leads, **not verified working RSS/API endpoints**.

| Source | Candidate discovery URL | Desired content |
| --- | --- | --- |
| District 1070 | https://rotary-ribi.org/districts/homepage.php?DistrictNo=1070 | District news, public events |
| District publication | https://www.rotary1070news.org/ | Magazine issues/features |
| Rotary GB&I | https://www.rotarygbi.org/news/ | National news and public campaigns/events |
| GB&I magazine | https://magazine.rotarygbi.org/ | Digital magazine links |
| Rotary International | https://www.rotary.org/ and candidate https://www.rotary.org/rss.xml | International news/campaigns |
| Official social channels | Verify owner and approved official account URLs | Optional approved links or supported embeds, not launch-critical ingestion |

### Discovery and permission
For each source, inspect official RSS/Atom autodiscovery, documentation, public API and public calendar/ICS availability. Test real HTTP responses, content type, XML/JSON validity, item IDs/dates, pagination, updates/cancellations, rate limits, attribution and usage rights. Contact publishers where necessary. Maintain a source registry with actual validated endpoint, source owner, format, scope, permission/terms, allowed content and images, refresh interval, last check, status and fallback. Do not treat robots.txt as permission to republish; do not bypass logins, paywalls or rate limits. Prefer official RSS/Atom, iCalendar and supported APIs. HTML extraction is a last resort only if expressly permitted and maintainable; no full article republication. Do not assume that a candidate RSS path is valid or that any publisher offers an event feed.

### Ingestion architecture
- A scheduled worker runs independently of public page requests (hourly news and every six hours for public events as initial targets; respect publisher limits). Use Coolify-managed scheduler or separate worker container with locking and retries.
- Source-specific adapters yield a common schema: source ID/level, stable external ID, canonical original URL, title, permitted excerpt, author/credit, language, published/updated/fetched timestamps, categories, image URL and rights, visibility, expiry, moderation state; for events add UID, start/end/timezone, location, organiser, cancellation/update metadata.
- Normalise UTC timestamps for storage; display UK local dates with Europe/London and preserve source zone. Treat date-only events appropriately. Strip unsafe HTML, normalise and validate URL schemes, escape content, cap payload size and timeout, restrict outbound hosts and redirects, block access to internal networks and disable XML external entities. Imported data is untrusted.
- Upsert idempotently by source + external ID, canonical URL fallback and content hash; avoid duplicate stories across feeds, preserve attribution. Use conditional GET (ETag/Last-Modified) when offered; backoff and jitter on failures. Validate schema, limit item count and prevent overlapping jobs.
- Store metadata and licensed assets only; do not proxy or hotlink images without permission. Render safe cards with source, publication date, headline, permitted brief excerpt and original-source link. Link out; do not create duplicate indexable article pages for imported material.
- Moderation: approved sources and rules may automatically publish eligible headlines; editors can hide/pin/feature or require review. Unknown sources, rights ambiguity, questionable content and incomplete events go to review. Local originals remain primary. Optional AI categorisation only after a separate review; no fabricated facts, rewriting official announcements or automatic sensitive publishing.
- On failure, retain last known valid cache, log structured error without sensitive data, expose freshness to editors and avoid presenting stale/expired content as current. Alert after an agreed failure threshold (initially three consecutive failures or 24h stale for active news feeds). If upstream has no usable authorised feed, use manual curated link records with date and an owner-approved update cadence, not silent scraping or fabricated headlines.
- Public news hub supports All, Club, District, GB&I, International filters and topic tags; sort by actual publication date, highlight local news, handle missing thumbnail/date, accessible pagination and empty/error states.
- Public calendar supports source/category filters, upcoming/past views, time zone, accessible dates, external registration and cancelled events. Exclude private events at the ingestion, query, feed, search, sitemap and UI layers. Deduplicate and reconcile updates and cancellations; never publish an expired event as upcoming.
- Publish local-only RSS (/rss.xml) and public iCalendar (/feeds/events.ics), correct MIME types, stable IDs, canonical URLs, UID/DTSTAMP/SEQUENCE and valid escaping; no private CMS data. Optional project RSS/JSON Feed and Fayre announcements only if useful and approved. Ask district about their supported inbound submission mechanisms; do not promise automatic acceptance.

### Integration acceptance criteria
At G3, demonstrate each of District, GB&I and International with real authorised source(s), scheduled ingestion and monitoring, or a specifically approved documented manual-curation fallback for a source lacking permitted machine access. Test fresh item, duplicate, update, failure, recovery, malicious input, stale cache and cancelled/expired event; verify actual source attribution and outbound links. Demo content and mocked adapters do not satisfy the live-source gate.

## 7. Technical architecture and deployment

Use a separate Next.js application, independent GitHub repository, isolated runtime and content store, on the existing Coolify/Traefik and Cloudflare deployment pattern. Production domain candidate: kimboltoncastlerotaryclub.org (verify registrar, DNS, both apex/www and actual forwarding configuration). Proposed staging: kcrc.datawyse.ai; optional PR previews: {pr-number}.kcrc.datawyse.ai. These are proposed, not provisioned. Do not deploy to Vercel by default.

Use a server-capable Next.js deployment (standalone container or equivalent), not the Fayre's static-only export, because CMS, secure forms, preview/revalidation and ingestion require server functions. Prefer static generation/cached rendering of public pages with controlled revalidation on content changes. Keep news ingestion and administrative operations isolated from visitor traffic. Confirm Payload/Next.js compatibility and database migrations in a small spike; if incompatible or disproportionately complex, document and approve an alternative CMS before coding. Use managed/separate PostgreSQL database and credentials, persistent media storage with tested backup/restore (or approved S3-compatible storage), and non-public admin/database/worker networking as appropriate. Avoid sharing database or deployment secrets with the Fayre. Scope cache invalidation to this site.

Proposed code layout (adjust with framework conventions):
- src/app/(public), src/app/(cms) or CMS-generated routes, src/components/ui, sections, templates
- src/lib/{cms,feeds,validation,seo,forms,dates}, src/collections, src/jobs
- src/styles, public/brand, public/approved-media (only assets cleared for public Git)
- tests/{unit,integration,e2e,fixtures}, scripts, deploy, docs
- .env.example (names and non-secret defaults only), lockfile, Dockerfile, .dockerignore, CI workflows

Server-side form handling: minimal membership/visitor, volunteering and general contact forms with appropriate privacy notices, validation, CSRF/origin protections where applicable, spam protection/rate limits and accessible challenges. Use approved mail delivery, restricted routing, clear confirmation, error/retry behaviour and avoid leaking form contents into logs or analytics. Configure Turnstile if approved, with accessible alternatives. No automatic opt-in to newsletters; no youth application or donation payment storage at launch. Establish data controller, retention/deletion and processor arrangements before receiving personal information.

Cloudflare: verify DNS zone access and existing records; TLS Full (strict) with valid origin certificate where proxied, redirects/canonical host, rate limiting and security rules, sensible caching only for public pages/static files; bypass admin, form, preview and authenticated routes. Do not create conflicting redirect rules or cache personalised responses. Preserve MX, SPF, DKIM, DMARC, verification and unrelated records. Staging and previews access controlled and noindexed; no production personal data or secrets. CI uses least-privilege permissions; protect main with required checks and reviewed PRs where available. Health/readiness endpoints, resource limits, persistent volumes, logs, error reporting, uptime and feed/worker monitoring. Confirm capacity before sharing hosting with the Fayre.

## 8. Search, accessibility, performance, security and testing

- SEO: distinct site name/domain, metadata for each indexable page, Open Graph, share images, canonicals, sitemap and robots, descriptive URLs, semantic HTML and valid JSON-LD (Organization, Article, Event, BreadcrumbList only where accurate). No invented local business ratings or dates. Verify Search Console ownership, submit sitemap, inspect indexing and track migration errors. Use redirects for moved content only after approval.
- Accessibility: WCAG 2.2 AA target, keyboard navigation, skip link, correct landmark/heading order, focus visible and not obscured, contrast, alt text, accessible error summaries/status, responsive reflow/zoom, no hover-only interactions, reduced motion, accessible calendar and forms, accessible PDFs or equivalent HTML. Automated tools supplement manual screen-reader and keyboard checks; do not claim compliance based on a score alone.
- Performance: optimise responsive images and fonts; defer heavy JS and animation; cache public pages and avoid fetching external feeds on request. Proposed targets at representative mobile viewport/network: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1 at p75 when field data is available; use repeatable lab tests before field data. Set explicit bundle/image budgets after measuring staging; record any accepted exceptions. Measure resource contention and ensure the Fayre remains unaffected; no arbitrary concurrency claim.
- Security: threat model CMS, forms, uploads, worker/SSRF, authentication, dependency supply chain and cache. Enforce TLS, CSP and security headers, server authorisation, rate limiting, input/output handling, file type/size restrictions, least privilege, secrets rotation, dependency scans and updates. Validate backups by restoration; document incident response. Use a secure staging environment for tests.
- Testing: lint, type checking, unit tests, integration tests with fixture sources, database migration checks, CMS permission and workflow tests, Playwright E2E for visitor and editor journeys, automated axe scans plus manual audits, mobile/desktop browser tests, visual snapshots, feed validation, broken links/redirects, email delivery, cache boundaries, degraded services, backup/restore and rollback exercise. Test both websites after cross-link changes.
- Privacy: map personal data, retention, lawful basis and processors; confirm UK GDPR/PECR requirements with responsible club officers, consent where needed, no unnecessary third-party tracking, no sensitive data in telemetry. Keep nonessential cookies disabled until approved consent mechanism is implemented if required.

## 9. Migration and release

1. Inventory live URLs, old forwarding rules, source content, media rights and DNS records; export DNS and keep restorable snapshot.
2. Build and verify staging on isolated infrastructure, noindex and restrict access. Seed approved content, validate wider Rotary feeds and editorial workflows.
3. Prepare a tested URL map and a separate Country Fayre pull request. Retain organiser/causes pages; point appropriate Rotary-only legacy routes at their new specific counterparts with permanent redirects only when the destination is stable. Leave event, ticket and safety pages unchanged. Update relevant navigation/footer links. Verify caches do not keep old redirects.
4. Obtain committee/trustee/technical approval; confirm email/registrar access and release/rollback owner. Take backups, verify origin, configure TLS and canonical host, prepare DNS/forwarding changes. Lower TTL where appropriate ahead of cutover; do not modify unrelated records.
5. Deploy approved revision, smoke-test using staging/origin before public DNS cutover. Change apex and www forwarding/DNS so one canonical host serves the new site and the other redirects once. Check HTTPS, no loops, routes, forms, public feeds, admin auth, indexability, and existing mail DNS. Update Country Fayre links and authorised redirects after the new destinations work.
6. Submit sitemap, monitor error rate, latency, resource usage, feed freshness, contact delivery and both domains. Document rollback triggers (TLS/redirect failure, material functional outage, mail regression, privacy/security fault or harmful contention); restore previous DNS/forwarding and Fayre links as needed, revert deployment and restore compatible data if required. Do not roll back unrelated DNS.
7. Hand over with editor/trustee training, operating runbook, source ownership, alert escalation, renewal records, patch schedule, tested recovery and recurring review of content accuracy.

## 10. Post-launch roadmap

Phase P1: approved hosted charity donations with finance reconciliation and Gift Aid checks; funding/sponsorship forms; RYLA applications with separate safeguarding and privacy design; consent-based newsletter and preference management; additional syndication and galleries. Each requires its own requirements, data review and acceptance tests.

Phase P2: assess whether protected member features duplicate existing Rotary systems. If needed, design separate authorisation boundary, invitation/access lifecycle, private documents/calendar, volunteer workflows and retention. AI-assisted drafts/classification are optional, grounded in approved content, human reviewed and never automatically publish personal or sensitive data.

## 11. Open decisions and dependencies

Unresolved until discovery: actual domain/registrar configuration and permissions; committee/trustee approvals and named roles; club branding and source photography rights; current meeting details, legal notices, officer roles, reports and impact evidence; feed URLs, terms and publisher permissions; approved form recipient/service and retention; actual hosting capacity, storage, scheduler, email delivery and backup location; compatible framework/CMS versions; exact canonical host, preview naming and release procedure. The repository currently had only its initial README when this plan was prepared. No website implementation, DNS changes, account creation or live feed tests are implied by this commit.

## 12. Definition of done

Every P0 checklist item has evidence or a documented owner-approved exception; each gate passes; all critical visitor/editor journeys work; source permissions and freshness/fallback are documented; approved content is live; both sites and existing email remain operational; accessibility/security/performance checks are recorded and blocking defects resolved; monitoring, backups, rollback and handover are operational. Deferred P1/P2 work remains explicitly separated.
