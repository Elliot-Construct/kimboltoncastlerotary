import { revalidatePath } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";

/**
 * Cache invalidation scoped to this site only (PLAN §7: "Scope cache
 * invalidation to this site").
 *
 * W3 blocker 2: the old hook purged SITE_REVALIDATE_TAG, but no public
 * render ever carried that tag, so publishing never invalidated anything.
 * The hook now revalidates the public route tree by path, which Next
 * purges from the router cache synchronously on publish/unpublish/delete.
 */
export function revalidateSite(): void {
  revalidatePath("/", "layout");
}

/**
 * Revalidate when a document is (or was) published. Draft saves of
 * unpublished documents do not touch the public cache.
 */
export const publishRevalidate: CollectionAfterChangeHook = ({ doc, previousDoc }) => {
  const wasPublished = previousDoc?.status === "published";
  const isPublished = doc.status === "published";
  if (isPublished || wasPublished) {
    revalidateSite();
  }
  return doc;
};

export const deleteRevalidate: CollectionAfterDeleteHook = ({ doc }) => {
  if (doc.status === "published") {
    revalidateSite();
  }
  return doc;
};