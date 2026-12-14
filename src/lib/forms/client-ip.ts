/**
 * Client-IP extraction for form rate limiting (W5G §14.5).
 *
 * Trust model: our proxy appends one X-Forwarded-For hop, so by default we
 * trust the LAST entry — the hop our proxy wrote — not the first, which any
 * client can spoof (W3 security #6 / code-review M15). TRUSTED_PROXY_HOPS
 * raises the number of trailing hops trusted when the app sits behind N
 * chained proxies; it is never trusted higher than the list length.
 *
 * Kept out of the "use server" actions module so it is unit-testable.
 */
export function trustedProxyHops(): number {
  const raw = Number(process.env.TRUSTED_PROXY_HOPS ?? 1);
  return Number.isInteger(raw) && raw > 0 ? raw : 1;
}

export function clientIp(h: Headers): string {
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
    if (hops.length > 0) {
      const trust = Math.min(trustedProxyHops(), hops.length);
      const ip = hops[hops.length - trust];
      if (ip) return ip;
    }
  }
  return h.get("x-real-ip") ?? "unknown";
}