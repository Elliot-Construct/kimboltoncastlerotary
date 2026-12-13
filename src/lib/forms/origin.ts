/**
 * Origin check for server actions: the request must come from this site.
 * Server actions are POST-only, so a matching Origin (or Referer fallback)
 * against the Host header is the CSRF guard; there is no cookie session to
 * forge.
 */

export function isSameOrigin(originOrReferer: string | null, host: string | null): boolean {
  if (!originOrReferer || !host) return false;
  try {
    return new URL(originOrReferer).host === host;
  } catch {
    return false;
  }
}