/**
 * Node-side feed scheduler (W3 blocker 1 / ADR-0004): runs the ingestion
 * worker on the PLAN §6 cadences — hourly for news sources, six-hourly for
 * the district calendar — inside one long-lived process (the compose
 * `feeds-worker` service). The worker lock makes overlap with the
 * /api/cron/feeds route safe.
 *
 * Run with: npx tsx scripts/schedule-feeds.ts
 */
import {
  EVENTS_INTERVAL_MS,
  NEWS_INTERVAL_MS,
  runFeeds,
  type FeedKind,
} from "../src/jobs/feed-sync";
import type { WorkerRunReport } from "../src/lib/feeds/worker";

function logReports(reports: WorkerRunReport[]): void {
  for (const report of reports) {
    console.log(
      `[schedule-feeds] ${report.source}: ${report.status}` +
        (report.entries !== undefined ? ` entries=${report.entries}` : "") +
        (report.error ? ` error=${report.error}` : ""),
    );
  }
}

async function run(kinds: FeedKind[]): Promise<void> {
  try {
    const reports = await runFeeds({ kinds });
    logReports(reports);
  } catch (error) {
    console.error(
      "[schedule-feeds] run failed:",
      error instanceof Error ? error.message : String(error),
    );
  }
}

// Initial run at boot, then the cadence intervals.
void run(["news", "events"]);
setInterval(() => void run(["news"]), NEWS_INTERVAL_MS);
setInterval(() => void run(["events"]), EVENTS_INTERVAL_MS);

console.log(
  `[schedule-feeds] started: news every ${NEWS_INTERVAL_MS / 60_000}min, ` +
    `events every ${EVENTS_INTERVAL_MS / 3_600_000}h`,
);