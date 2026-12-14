import type { FeedEntry, StoredEntry } from "./schema";
import { contentHashOf, identityKeyOf } from "./adapter";
import { FeedStoreError } from "./errors";

/**
 * Idempotent upsert store (ADR-0004).
 *
 * Identity is source+externalId; when a source gives no stable externalId
 * the content hash is the identity (content-hash fallback). Re-ingesting an
 * unchanged entry is a no-op; a changed entry bumps `revision` (ICS
 * SEQUENCE) and updates lastSeenAt.
 *
 * The interface is the seam W2-cms wires to Payload/Postgres; the
 * in-memory implementation keeps the worker and endpoints testable and
 * usable before the CMS collections land.
 */

export interface UpsertResult {
  identityKey: string;
  action: "inserted" | "updated" | "unchanged";
  revision: number;
}

export interface FeedStore {
  upsert(entry: FeedEntry, now?: Date): Promise<UpsertResult>;
  get(identityKey: string): Promise<StoredEntry | undefined>;
  listAll(): Promise<StoredEntry[]>;
  listBySource(source: string): Promise<StoredEntry[]>;
  /**
   * Record an editorial moderation decision (§13.4). Decisions survive
   * refreshes: a later upsert of the same identity never resets them.
   */
  moderate?(identityKey: string, state: ModerationState, now?: Date): Promise<void>;
}

export type ModerationState = "pending" | "approved" | "hidden";

export class InMemoryFeedStore implements FeedStore {
  private readonly entries = new Map<string, StoredEntry>();

  async upsert(entry: FeedEntry, now: Date = new Date()): Promise<UpsertResult> {
    const contentHash = contentHashOf(entry);
    const identityKey = identityKeyOf(entry, contentHash);
    const existing = this.entries.get(identityKey);
    const isoNow = now.toISOString();

    if (existing && existing.contentHash === contentHash) {
      return { identityKey, action: "unchanged", revision: existing.revision };
    }
    const revision = existing ? existing.revision + 1 : 0;
    const stored: StoredEntry = {
      entry,
      contentHash,
      revision,
      firstSeenAt: existing?.firstSeenAt ?? isoNow,
      lastSeenAt: isoNow,
      // Editorial decisions survive refreshes (§13.4): a changed entry
      // keeps its moderation state; new entries start pending (absent).
      ...(existing?.moderationState ? { moderationState: existing.moderationState } : {}),
    };
    this.entries.set(identityKey, stored);
    return {
      identityKey,
      action: existing ? "updated" : "inserted",
      revision,
    };
  }

  async get(identityKey: string): Promise<StoredEntry | undefined> {
    return this.entries.get(identityKey);
  }

  /** Record an editorial moderation decision; survives later refreshes. */
  async moderate(identityKey: string, state: ModerationState, _now?: Date): Promise<void> {
    const existing = this.entries.get(identityKey);
    if (!existing) return;
    this.entries.set(identityKey, {
      ...existing,
      ...(state === "pending"
        ? { moderationState: undefined }
        : { moderationState: state }),
    });
  }

  /**
   * Restore a stored entry verbatim (no upsert semantics). Used by the
   * Payload-backed store to rehydrate the read-through cache on cold start.
   */
  restore(stored: StoredEntry): void {
    const identityKey = identityKeyOf(stored.entry, stored.contentHash);
    this.entries.set(identityKey, stored);
  }

  async listAll(): Promise<StoredEntry[]> {
    return [...this.entries.values()];
  }

  async listBySource(source: string): Promise<StoredEntry[]> {
    return [...this.entries.values()].filter((s) => s.entry.source === source);
  }
}

/** Wrap arbitrary store failures in the typed error (no silent catches). */
export async function safeUpsert(
  store: FeedStore,
  entry: FeedEntry,
  now?: Date,
): Promise<UpsertResult> {
  try {
    return await store.upsert(entry, now);
  } catch (error) {
    throw new FeedStoreError(
      `Upsert failed for ${entry.source}: ${error instanceof Error ? error.message : String(error)}`,
      entry.source,
      error,
    );
  }
}