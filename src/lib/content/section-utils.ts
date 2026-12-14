/**
 * Empty-section handling helpers (W6 brief §14).
 *
 * Rule: never render a section heading over an unexplained empty area. A
 * section with no approved content must either hide itself, show a curated
 * fallback, or show a concise empty state — chosen by the page's purpose.
 */

/**
 * True when at least one item carries renderable content. Treats null,
 * undefined, empty strings and empty arrays as "no content"; counts every
 * other value (including 0 and false) as content.
 */
export function hasContent(...items: unknown[]): boolean {
  return items.some((item) => {
    if (item === null || item === undefined) return false;
    if (typeof item === "string") return item.trim().length > 0;
    if (Array.isArray(item)) return item.length > 0;
    return true;
  });
}