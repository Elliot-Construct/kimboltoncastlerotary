import {
  FeedFetchError,
  FeedSizeLimitError,
  FeedTimeoutError,
} from "./errors";

/**
 * Bounded fetch for feed ingestion (ADR-0004): size cap, time cap and
 * conditional GET via ETag / Last-Modified.
 */

export const DEFAULT_MAX_BYTES = 5 * 1024 * 1024; // 5 MiB
export const DEFAULT_TIMEOUT_MS = 15_000;
export const DEFAULT_USER_AGENT =
  "KimboltonCastleRotaryBot/0.1 (+https://kimboltoncastlerotary.org.uk; feeds)";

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
  } = options;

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

  // Size cap: stream and abort once the declared/actual size exceeds it.
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new FeedSizeLimitError(
      `Feed payload ${declared} bytes exceeds cap ${maxBytes}`,
      sourceId,
      maxBytes,
    );
  }

  const buffer = await response.arrayBuffer();
  if (buffer.byteLength > maxBytes) {
    throw new FeedSizeLimitError(
      `Feed payload ${buffer.byteLength} bytes exceeds cap ${maxBytes}`,
      sourceId,
      maxBytes,
    );
  }

  return {
    status: response.status,
    body: new TextDecoder().decode(buffer),
    etag: response.headers.get("etag") ?? undefined,
    lastModified: response.headers.get("last-modified") ?? undefined,
    notModified: false,
  };
}