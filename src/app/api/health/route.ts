import { NextResponse } from "next/server";

/**
 * Liveness/readiness probe. Always 200 while the process serves requests;
 * kept dependency-free so it never fails for CMS/DB reasons.
 */
export async function GET() {
  return NextResponse.json({ status: "ok" }, { status: 200 });
}