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
      className="mt-10 border-t border-border pt-6"
    >
      <h2
        id="related-heading"
        className="font-heading text-card-title font-semibold text-deep-navy"
      >
        {title}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a
                href={link.href}
                rel="noopener noreferrer"
                target="_blank"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {link.label} ↗
              </a>
            ) : (
              <Link
                href={link.href}
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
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