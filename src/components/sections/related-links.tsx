import Link from "next/link";

export interface RelatedLink {
  href: string;
  label: string;
  external?: boolean;
}

/**
 * Related-content block per the W5 brief §10: explicit text links (never
 * hover-only) to sibling pages, so every subpage carries a way onward.
 */
export function RelatedLinks({
  title,
  links,
}: {
  title: string;
  links: RelatedLink[];
}) {
  if (links.length === 0) return null;
  return (
    <section
      aria-labelledby="related-heading"
      className="kcrc-related mt-10 rounded-2xl border border-border/70 bg-card p-5 sm:p-7"
    >
      <h2
        id="related-heading"
        className="font-heading text-card-title font-semibold text-deep-navy"
      >
        {title}
      </h2>
      <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a
                href={link.href}
                rel="noopener noreferrer"
                target="_blank"
                className="block rounded-lg bg-secondary/45 px-4 py-3 font-semibold text-brand-royal transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {link.label} ↗
              </a>
            ) : (
              <Link
                href={link.href}
                className="block rounded-lg bg-secondary/45 px-4 py-3 font-semibold text-brand-royal transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}