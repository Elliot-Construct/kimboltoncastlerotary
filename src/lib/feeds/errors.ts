/**
 * Typed feed-ingestion errors (ECC error-handling: typed errors over strings,
 * no silent catches). Every failure a worker or endpoint can surface has a
 * stable machine code.
 */

export class FeedError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly sourceId?: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class FeedFetchError extends FeedError {
  constructor(
    message: string,
    sourceId: string,
    public readonly status?: number,
    details?: unknown,
  ) {
    super(message, "FEED_FETCH_ERROR", sourceId, details);
  }
}

export class FeedTimeoutError extends FeedError {
  constructor(message: string, sourceId: string) {
    super(message, "FEED_TIMEOUT", sourceId);
  }
}

export class FeedSizeLimitError extends FeedError {
  constructor(message: string, sourceId: string, public readonly limitBytes: number) {
    super(message, "FEED_SIZE_LIMIT", sourceId);
  }
}

export class FeedParseError extends FeedError {
  constructor(message: string, sourceId?: string, details?: unknown) {
    super(message, "FEED_PARSE_ERROR", sourceId, details);
  }
}

export class FeedNotModifiedError extends FeedError {
  constructor(sourceId: string) {
    super(`Feed not modified (conditional GET): ${sourceId}`, "FEED_NOT_MODIFIED", sourceId);
  }
}

export class FeedStoreError extends FeedError {
  constructor(message: string, sourceId: string, details?: unknown) {
    super(message, "FEED_STORE_ERROR", sourceId, details);
  }
}

export function isRetriableFeedError(error: unknown): boolean {
  if (error instanceof FeedError) {
    return (
      error instanceof FeedFetchError ||
      error instanceof FeedTimeoutError ||
      error instanceof FeedSizeLimitError
    );
  }
  return false;
}