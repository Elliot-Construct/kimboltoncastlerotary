import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Security headers + CSP for every public route (W3 security #5).
 *
 * The Payload admin (/admin) and Next internals are excluded: the admin
 * bundle needs inline scripts/styles and its own framing rules. CSP starts
 * conservative (self + inline for Next's runtime) without report-only
 * noise; tighten script-src once a nonce pipeline lands.
 */

const CSP = [
  "default-src 'self'",
  // Dev needs eval for the React/HMR runtime; production stays strict.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

export function middleware(_req: NextRequest): NextResponse {
  const res = NextResponse.next();
  res.headers.set("Content-Security-Policy", CSP);
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  if (process.env.NODE_ENV === "production") {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains",
    );
  }
  return res;
}

export const config = {
  // Everything except Next internals and the Payload admin.
  matcher: ["/((?!_next/|admin|api/health).*)"],
};