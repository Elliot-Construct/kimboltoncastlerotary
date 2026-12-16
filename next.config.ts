import path from "node:path";
import type { NextConfig } from "next";

/**
 * Security headers + CSP (W3 security #5, consolidated W5G §14.6).
 *
 * Moved out of src/middleware.ts into next.config so the headers apply at
 * the server layer for every route (including the Payload admin bundle,
 * which gets its own relaxed CSP below) and survive even when middleware
 * is bypassed. The admin UI needs inline scripts/styles, so it receives a
 * CSP that allows them; public routes get the strict policy.
 */
const isProduction = process.env.NODE_ENV === "production";

const PUBLIC_CSP = [
  "default-src 'self'",
  // Dev needs eval for the React/HMR runtime; production stays strict.
  `script-src 'self' 'unsafe-inline'${isProduction ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const ADMIN_CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const baseHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

if (process.env.PREVIEW_DEPLOYMENT === "1") {
  baseHeaders.push({ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" });
}

if (isProduction) {
  baseHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  });
}

const nextConfig: NextConfig = {
  /* config options here */
  // W6 brief §14: no framework development indicator in the visual review
  // environment. Errors/insights still surface via diagnostic badges.
  devIndicators: false,
  // cacheComponents/partialPrefetching removed in W5: public pages are now
  // CMS-backed and request-dynamic (connection() + revalidate = 0), which
  // cacheComponents rejects. Static prerender returns where content allows.
  output: "standalone",
  experimental: { globalNotFound: true },
  turbopack: {
    // Worktrees junction node_modules to the main checkout, so package
    // realpaths live outside this directory. Keep the turbopack root at
    // the shared workspace parent so resolution stays in-root.
    root: path.resolve(import.meta.dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // Payload admin: relaxed CSP for its inline bundle, still framed
        // only by self.
        source: "/admin/:path*",
        headers: [
          ...baseHeaders,
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: ADMIN_CSP },
        ],
      },
      {
        // API + feeds: never cache authenticated/dynamic responses.
        source: "/api/:path*",
        headers: [
          ...baseHeaders,
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        // Public routes: strict CSP, deny framing.
        source: "/((?!_next/|admin|api/).*)",
        headers: [
          ...baseHeaders,
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: PUBLIC_CSP },
        ],
      },
    ];
  },
};

export default nextConfig;