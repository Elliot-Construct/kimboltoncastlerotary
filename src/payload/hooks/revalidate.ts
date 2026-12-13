import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";

/**
 * Cache invalidation scoped to this site only (PLAN §7: "Scope cache
 * invalidation to this site"). Public pages tag their cached renders with
 * SITE_REVALIDATE_TAG; any publish/unpublish/delete of published content
 * purges that tag.
 */
export const SITE_REVALIDATE_TAG = "kcrc-site";

export function revalidateSite(): void {
  revalidateTag(SITE_REVALIDATE_TAG, "max");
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