import { NextResponse } from "next/server";
import { resetRateLimits } from "@/lib/forms/rate-limit";

/** Dev-only: clear in-memory form rate-limit buckets between e2e tests. */
export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "not-found" }, { status: 404 });
  }
  resetRateLimits();
  return NextResponse.json({ ok: true });
}
