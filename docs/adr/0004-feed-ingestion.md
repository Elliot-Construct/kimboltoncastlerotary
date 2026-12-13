# ADR-0004: Adapter-based feed ingestion with last-good cache

**Date**: 2026-12-13 · **Status**: accepted · **Deciders**: Alfred

## Context
docs/source-registry.md verifies: rotary.org/rss.xml (RSS, 50 items), rotarygbi.org/feed/ (RSS, 10 items), district calendar.php inline JS array (268 events, permission pending), district magazine = PDF flipbooks (manual curation). PLAN §6 demands adapters → common schema, idempotent upsert, conditional GET, last-good cache, staleness alerts, no private data in feeds.

## Decision
One adapter per source behind a common `FeedItem`/`FeedEvent` schema (zod-validated). RSS parsed with XXE disabled, size/time caps. District calendar parsed from the inline FullCalendar array (source-specific adapter, permission recorded in registry). Worker runs on schedule (hourly news / 6-hourly events) with distributed lock, exponential backoff + jitter, conditional GET, last-good cache with freshness labels and alert after 3 consecutive failures or 24h stale. Imported items are untrusted: sanitised, URL-scheme validated, host-allowlisted.

## Alternatives Considered
### Scrape HTML pages per source
- **Pros**: works everywhere. **Cons**: brittle, rights unclear. **Why not**: only where expressly permitted (district calendar), and even there a typed adapter, not generic scraping.
### Third-party aggregation service
- **Pros**: less code. **Cons**: external dependency + cost + rights chain. **Why not**: two native RSS feeds make it unnecessary.

## Consequences
Positive: deterministic, testable ingestion with fixtures. Negative: district adapter depends on page structure — fixture tests + permission row in registry mitigate; manual curation fallback already defined (F07).
