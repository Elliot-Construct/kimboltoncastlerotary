# Wider Rotary source registry (F05)

**Status:** discovery evidence, 13 December 2026. All endpoints probed live from this machine; counts and dates are from the actual responses, not the plan's candidates. PLAN.md §6 marks these as discovery leads until the rows below are re-verified at implementation time.

| Source | Level | Endpoint (verified) | Format | Evidence (13 Dec 2026) | Permission | Fallback |
| --- | --- | --- | --- | --- | --- | --- |
| Rotary International | International | https://www.rotary.org/rss.xml | RSS 2.0 | 200 text/xml, valid, 50 items, CDATA titles. Homepage itself rate-limits (429) — probe the feed path, not the site root. | Not yet confirmed with publisher | None needed if feed stable |
| Rotary GB&I | GB&I | https://www.rotarygbi.org/feed/ | RSS 2.0 | 200 application/rss+xml, valid, 10 items, pubDates present. **Not in PLAN's candidate list** — `/news/` has no autodiscovery; `/rss.xml` 404s. | Not yet confirmed with publisher | None needed if feed stable |
| District 1070 events | District | https://rotary-ribi.org/districts/calendar.php?DistrictNo=1070 | Inline JS array (FullCalendar-style) | 200 HTML; 268 events embedded as `{title, start, end, url, color}`; range 2025-12-17 → 2027-08-21. No RSS/Atom/ICS anywhere on the district site; robots.txt allows crawling. | **Required** — HTML extraction is a last resort per PLAN §6; ask district publisher | Manual event curation |
| District 1070 news/magazine | District | https://www.rotary1070news.org/PDF_Flip/index.html (current edition), /PDF_Flip/bookshelf8.html (past), /PDF-FlipRIA/index.html (RIA) | PDF flipbooks | Root domain is parked (holding page) but all three subpaths return 200. robots.txt disallows `*.pdf`. No machine-readable layer. | Required for any extraction | **Manual curation** (F07): editor links editions, owner-approved cadence |
| Rotary Digital magazine | GB&I | https://magazine.rotarygbi.org/ | HTML magazine | 200 HTML, no feed, no autodiscovery. | n/a | Link-out only |

## Notes

- District affiliation verified (F01): Rotary in the East Midlands, District 1070 — 1,600+ Rotarians, 70 clubs, DG Dawn Denton; covers Leicestershire, Northamptonshire, Rutland, southern Lincolnshire, parts of Cambridgeshire.
- G3 demonstration path: International and GB&I via RSS adapters; District via source-specific calendar adapter (pending permission) or approved manual fallback; District news via manual curation unless the publisher offers a feed.
- One permission conversation covers both district rows (calendar adapter + magazine linking).
- Robots/etiquette: conditional GET (ETag/Last-Modified) where offered; hourly news / six-hourly events per PLAN §6, subject to publisher limits.

## Assets

| Asset | Location | Status |
| --- | --- | --- |
| Club logo (SVG) | `public/brand/kimbolton-castle-rotary-logo.svg` | Use permission granted 2026-12-13. Verified: official wheel, outlined text, no external refs. Colours: navy `#2F4481`, blue `#25488C`, gold `#F8A50A` — these win over PLAN §3 candidate tokens when setting design tokens (B05). |
