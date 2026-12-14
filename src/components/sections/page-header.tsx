import type { ReactNode } from "react";

/** Shared page title block: H1 + lede, consistent heading order per PLAN §8. */
export function PageHeader({
  title,
  lede,
  children,
}: {
  title: string;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-heading text-page-title font-bold text-deep-navy">
          {title}
        </h1>
        {lede ? (
          <p className="kcrc-prose-measure mt-3 text-body text-charcoal">{lede}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
}