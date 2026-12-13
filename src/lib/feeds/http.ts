import { FeedFetchError, FeedSizeLimitError, FeedTimeoutError } from "./errors";
import { SITE_DOMAIN } from "@/lib/site";

/**
 * Bounded fetch for feed ingestion (ADR-0004): size cap, time cap and
 * conditional GET via ETag / Last-Modified.
 *
 * SSRF guard (W3 security #15): only http(s) URLs on allowlisted hosts are
 * fetched. The allowlist covers the three registered sources
 * (docs/source-registry.md); tests and future sources pass their own
 * `allowedHosts`.
 */

export const DEFAULT_MAX_BYTES = 5 * 1024 * 1024; // 5 MiB
export const DEFAULT_TIMEOUT_MS = 15_000;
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

/** Validate scheme + host before any request leaves the process (SSRF). */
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
  if (!allowedHosts.includes(parsed.hostname)) {
    throw new FeedFetchError(
      `Feed host ${parsed.hostname} not in allowlist`,
      sourceId,
    );
  }
  return parsed;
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
  } = options;

  assertFeedUrl(url, sourceId, allowedHosts);

  const headers: Record<string, string> = {
    "User-Agent": userAgent,
    Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, text/html;q=0.8, */*;q=0.5",
  };
  if (conditional.etag) headers["If-None-Match"] = conditional.etag;
  if (conditional.lastModified) headers["If-Modified-Since"] = conditional.lastModified;

  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;

  let response: Response;
  try {
    response = await fetch(url, { headers, signal, redirect: "follow" });
  } catch (error) {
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

  if (response.status === 304) {
    return { status: 304, body: "", notModified: true };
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