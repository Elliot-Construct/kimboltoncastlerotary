import { revalidatePath, revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";

/**
 * Cache invalidation scoped to this site only (PLAN §7: "Scope cache
 * invalidation to this site").
 *
 * W3 blocker 2: the old hook purged SITE_REVALIDATE_TAG, but no public
 * render ever carried that tag, so publishing never invalidated anything.
 * The hook now revalidates every public surface by path (home, landings,
 * listings, article/detail trees, calendar, sitemap, RSS, ICS) and also
 * bumps the SITE_CONTENT_TAG for any fetch-level cache that opts in.
 *
 * W5E §12.6: unpublished content must disappear from ALL surfaces, so
 * publish, unpublish and delete all trigger the same full purge.
 */
export const SITE_CONTENT_TAG = "site-content";

/** Public surfaces that must be purged on any publish/unpublish/delete. */
export const REVALIDATE_PATHS: readonly string[] = [
  "/", // home + landing tree (layout purge covers every (public) route)
  "/news",
  "/our-work",
  "/whats-on",
  "/sitemap.xml",
  "/rss.xml",
  "/feeds/events.ics",
];

export function revalidateSite(): void {
  // revalidatePath/revalidateTag throw outside a Next render context
  // (standalone scripts, feed jobs). A purge failure must not break the
  // write that triggered it — log and continue.
  try {
    for (const path of REVALIDATE_PATHS) {
      revalidatePath(path, path === "/" ? "layout" : "page");
    }
    // Next 16 requires a cacheLife profile; expire:0 forces immediate purge.
    revalidateTag(SITE_CONTENT_TAG, { expire: 0 });
  } catch (error) {
    console.warn(
      "[revalidate] site purge skipped (non-Next context?):",
      error instanceof Error ? error.message : String(error),
    );
  }
}

/**
 * Revalidate when a document is (or was) published. Draft saves of
 * unpublished documents do not touch the public cache; unpublishing
 * (published → anything) purges as well so the doc disappears everywhere.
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