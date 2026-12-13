/** Date helpers — display in UK local time per PLAN §6. */

const formatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/London",
});

export function formatDate(iso: string): string {
  const date = new Date(`${iso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return formatter.format(date);
}

/**
 * Today's date, computed once at module load (build time for prerendered
 * pages). Cache Components blocks new Date() during render, and the
 * calendar split only needs day granularity.
 */
export const TODAY_ISO = new Date().toISOString().slice(0, 10);

export function todayIso(): string {
  return TODAY_ISO;
}