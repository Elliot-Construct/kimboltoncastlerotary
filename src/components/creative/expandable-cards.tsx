import type { ReactNode } from "react";

/**
 * Expandable Cards foundation (Aceternity UI expandable-cards, adapted).
 * Built on native details/summary: keyboard and screen-reader support for free.
 * The open/close transition is suppressed under prefers-reduced-motion via CSS.
 */
export function ExpandableCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details
      data-creative="expandable-card"
      className="group rounded-lg border border-border bg-card p-6 text-card-foreground open:shadow-md"
    >
      <summary className="cursor-pointer list-none font-[var(--font-editorial)] text-lg marker:content-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]">
        {title}
      </summary>
      <div className="mt-3 text-sm text-muted-foreground">{children}</div>
    </details>
  );
}