import { lookup } from "node:dns/promises";
import net from "node:net";
import { FeedFetchError, FeedSizeLimitError, FeedTimeoutError } from "./errors";
import { SITE_DOMAIN } from "@/lib/site";

/**
 * Bounded fetch for feed ingestion (ADR-0004): size cap, time cap and
 * conditional GET via ETag / Last-Modified.
 *
 * SSRF guard (W3 security #15, hardened W5G §14.4): only http(s) URLs on
 * allowlisted hosts are fetched, and EVERY redirect hop is validated the
 * same way as the initial URL — scheme, host allowlist, and private/internal
 * address restrictions (literal IPs and DNS-resolved addresses). The final
 * response URL is validated too, so a feed that redirects off-allowlist is
 * rejected on the actual destination, not just the initial URL.
 */

export const DEFAULT_MAX_BYTES = 5 * 1024 * 1024; // 5 MiB
export const DEFAULT_TIMEOUT_MS = 15_000;
export const DEFAULT_MAX_REDIRECTS = 3;
export const DEFAULT_USER_AGENT = `KimboltonCastleRotaryBot/0.1 (+https://${SITE_DOMAIN}; feeds)`;

/** Hosts the registered feed sources live on (docs/source-registry.md). */
export const FEED_ALLOWED_HOSTS: readonly string[] = [
  "www.rotary.org",
  "rotary.org",
  "www.rotarygbi.org",
  "rotarygbi.org",
  "rotary-ribi.org",
];

export interface ConditionalGetState {
  etag?: string;
  lastModified?: string;
}

export interface FeedHttpResponse {
  status: number;
  body: string;
  etag?: string;
  lastModified?: string;
  /** True when the server answered 304 — body is unchanged. */
  notModified: boolean;
  /** Final URL after redirects — the validated actual destination. */
  url: string;
}

export interface FeedHttpRequestOptions {
  maxBytes?: number;
  timeoutMs?: number;
  userAgent?: string;
  conditional?: ConditionalGetState;
  signal?: AbortSignal;
  /** SSRF allowlist; defaults to FEED_ALLOWED_HOSTS. */
  allowedHosts?: readonly string[];
  /** Max redirects followed (SSRF chains); default 3. */
  maxRedirects?: number;
}

/** True for IPv4/IPv6 literals in private, loopback, link-local or CGNAT ranges. */
export function isPrivateAddress(address: string): boolean {
  const family = net.isIP(address);
  if (family === 4) {
    const parts = address.split(".").map(Number);
    const [a, b] = parts;
    if (a === 10 || a === 127) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 169 && b === 254) return true; // link-local (incl. cloud metadata)
    if (a === 0) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
    return false;
  }
  if (family === 6) {
    const normalized = address.toLowerCase();
    if (normalized === "::1" || normalized === "::") return true;
    if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // ULA fc00::/7
    if (normalized.startsWith("fe80")) return true; // link-local
    return false;
  }
  return false;
}

/** Hostnames that are internal by convention even without a literal IP. */
const INTERNAL_HOSTNAMES = new Set(["localhost", "localhost.localdomain"]);

function isInternalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  if (INTERNAL_HOSTNAMES.has(host)) return true;
  if (host.endsWith(".localhost") || host.endsWith(".internal") || host.endsWith(".local")) {
    return true;
  }
  return false;
}

/**
 * Validate scheme + host before any request leaves the process (SSRF).
 * Also rejects internal hostnames and private/reserved literal IPs.
 */
export function assertFeedUrl(
  url: string,
  sourceId: string,
  allowedHosts: readonly string[] = FEED_ALLOWED_HOSTS,
): URL {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new FeedFetchError(`Feed URL is not absolute: ${url}`, sourceId);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new FeedFetchError(
      `Feed URL scheme ${parsed.protocol} not allowed (http/https only)`,
      sourceId,
    );
  }
  const hostname = parsed.hostname.replace(/^\[|\]$/g, "");
  // Private/internal checks first: a redirect to a literal private IP must be
  // reported as such even when the host is also off-allowlist (W5G §14.4).
  if (isInternalHostname(parsed.hostname)) {
    throw new FeedFetchError(
      `Feed host ${parsed.hostname} is internal — rejected`,
      sourceId,
    );
  }
  if (net.isIP(hostname) && isPrivateAddress(hostname)) {
    throw new FeedFetchError(
      `Feed host ${parsed.hostname} resolves to a private address — rejected`,
      sourceId,
    );
  }
  if (!allowedHosts.includes(parsed.hostname) && !allowedHosts.includes(hostname)) {
    throw new FeedFetchError(
      `Feed host ${parsed.hostname} not in allowlist`,
      sourceId,
    );
  }
  return parsed;
}

/**
 * Resolve a hostname and reject it when any resolved address is private or
 * reserved. Literal IPs skip DNS. Covers allowlisted hosts that later move
 * onto internal infrastructure (and DNS-rebinding-style surprises).
 */
async function assertHostNotPrivate(
  hostname: string,
  sourceId: string,
): Promise<void> {
  if (!net.isIP(hostname)) return;
  if (isPrivateAddress(hostname)) {
    throw new FeedFetchError(
      `Feed host ${hostname} is a private address — rejected`,
      sourceId,
    );
  }
  let addresses: { address: string }[];
  try {
    addresses = await lookup(hostname, { all: true });
  } catch {
    // Unresolvable host: let fetch surface the error; nothing private to guard.
    return;
  }
  for (const { address } of addresses) {
    if (isPrivateAddress(address)) {
      throw new FeedFetchError(
        `Feed host ${hostname} resolves to private address ${address} — rejected`,
        sourceId,
      );
    }
  }
}

/**
 * Fetch a feed URL with caps and conditional-GET headers.
 * Throws typed FeedError subclasses; never returns a silent failure.
 */
export async function fetchFeed(
  url: string,
  sourceId: string,
  options: FeedHttpRequestOptions = {},
): Promise<FeedHttpResponse> {
  const {
    maxBytes = DEFAULT_MAX_BYTES,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    userAgent = DEFAULT_USER_AGENT,
    conditional = {},
    allowedHosts = FEED_ALLOWED_HOSTS,
    maxRedirects = DEFAULT_MAX_REDIRECTS,
  } = options;

  assertFeedUrl(url, sourceId, allowedHosts);
  await assertHostNotPrivate(new URL(url).hostname, sourceId);

  const headers: Record<string, string> = {
    "User-Agent": userAgent,
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.5",
  };
  if (conditional.etag) headers["If-None-Match"] = conditional.etag;
  if (conditional.lastModified) headers["If-Modified-Since"] = conditional.lastModified;

  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;

  // Manual redirect handling: every hop is validated before it is followed
  // (W5G §14.4), and the final destination is validated after the fact.
  let currentUrl = url;
  let response: Response | undefined;
  try {
    let redirects = 0;
    for (;;) {
      const res = await fetch(currentUrl, { headers, signal, redirect: "manual" });
      const status = res.status;
      if (status >= 300 && status < 400 && status !== 304) {
        const location = res.headers.get("location");
        if (!location) {
          throw new FeedFetchError(
            `Feed redirect HTTP ${status} without Location header`,
            sourceId,
            status,
          );
        }
        redirects += 1;
        if (redirects > maxRedirects) {
          throw new FeedFetchError(
            `Feed exceeded ${maxRedirects} redirects`,
            sourceId,
            status,
          );
        }
        let nextUrl: URL;
        try {
          nextUrl = new URL(location, currentUrl);
        } catch {
          throw new FeedFetchError(
            `Feed redirect Location is not a valid URL: ${location}`,
            sourceId,
          );
        }
        assertFeedUrl(nextUrl.toString(), sourceId, allowedHosts);
        await assertHostNotPrivate(nextUrl.hostname, sourceId);
        currentUrl = nextUrl.toString();
        continue;
      }
      response = res;
      break;
    }
  } catch (error) {
    if (error instanceof FeedFetchError) throw error;
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new FeedTimeoutError(`Feed fetch timed out after ${timeoutMs}ms`, sourceId);
    }
    throw new FeedFetchError(
      `Feed fetch failed: ${error instanceof Error ? error.message : String(error)}`,
      sourceId,
      undefined,
      error,
    );
  }
  if (!response) {
    // Unreachable: the loop either breaks with a response or throws.
    throw new FeedFetchError("Feed fetch produced no response", sourceId);
  }

  // Validate the ACTUAL destination, not just the initial URL (W5G §14.4).
  const finalUrl = response.url || currentUrl;
  try {
    assertFeedUrl(finalUrl, sourceId, allowedHosts);
  } catch (error) {
    if (error instanceof FeedFetchError) throw error;
    throw error;
  }

  if (response.status === 304) {
    return { status: 304, body: "", notModified: true, url: finalUrl };
  }

  if (!response.ok) {
    throw new FeedFetchError(
      `Feed responded HTTP ${response.status}`,
      sourceId,
      response.status,
    );
  }

  // Size cap: check the declared size first (missing header is "unknown",
  // not 0 — W3 TS review M11), then stream the body and abort mid-stream
  // once the cap is exceeded (W3 security #14).
  const declaredHeader = response.headers.get("content-length");
  const declared = declaredHeader === null ? NaN : Number(declaredHeader);
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new FeedSizeLimitError(
      `Feed payload ${declared} bytes exceeds cap ${maxBytes}`,
      sourceId,
      maxBytes,
    );
  }

  const body = await readCapped(response, maxBytes, sourceId);

  return {
    status: response.status,
    body,
    etag: response.headers.get("etag") ?? undefined,
    lastModified: response.headers.get("last-modified") ?? undefined,
    notModified: false,
    url: finalUrl,
  };
}

/** Read the response body, aborting once maxBytes is exceeded. */
async function readCapped(
  response: Response,
  maxBytes: number,
  sourceId: string,
): Promise<string> {
  if (!response.body) {
    const text = await response.text();
    if (text.length > maxBytes) {
      throw new FeedSizeLimitError(
        `Feed payload ${text.length} bytes exceeds cap ${maxBytes}`,
        sourceId,
        maxBytes,
      );
    }
    return text;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new FeedSizeLimitError(
          `Feed payload exceeds cap ${maxBytes} bytes`,
          sourceId,
          maxBytes,
        );
      }
      chunks.push(value);
    }
  }
  const buffer = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    buffer.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(buffer);
}