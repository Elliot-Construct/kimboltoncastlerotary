import { connection } from "next/server";
import { runFeeds } from "@/jobs/feed-sync";
import type { WorkerRunReport } from "@/lib/feeds/worker";

/**
 * Scheduled feed-ingestion trigger (W3 blocker 1 / ADR-0004).
 *
 * Guarded by the CRON_SECRET header: callers send `x-cron-secret: ***
 * (or `Authorization: Bearer <secret>`). Coolify/external timers hit this
 * route; scripts/schedule-feeds.ts is the in-compose alternative. The
 * worker lock makes overlapping runs safe.
 */


function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = req.headers.get("x-cron-secret");
  if (header === secret) return true;
  const auth = req.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

function logReports(reports: WorkerRunReport[]): void {
  for (const report of reports) {
    // Overlapping runs (skipped-lock) and failures are observed here, not
    // swallowed (W3 silent-failure #20).
    console.log(
      `[cron:feeds] ${report.source}: ${report.status}` +
        (report.entries !== undefined ? ` entries=${report.entries}` : "") +
        (report.error ? ` error=${report.error}` : ""),
    );
  }
}

export async function GET(req: Request): Promise<Response> {
  await connection();
  if (!process.env.CRON_SECRET) {
    return Response.json(
      { ok: false, error: "CRON_SECRET not configured" },
      { status: 503 },
    );
  }
  if (!authorized(req)) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  try {
    const reports = await runFeeds();
    logReports(reports);
    const ok = reports.every((report) => report.status !== "failed");
    return Response.json({ ok, reports }, { status: ok ? 200 : 207 });
  } catch (error) {
    console.error("[cron:feeds] run failed:", error);
    return Response.json(
      { ok: false, error: error instanceof Error ? error.message : "run failed" },
      { status: 500 },
    );
  }
}