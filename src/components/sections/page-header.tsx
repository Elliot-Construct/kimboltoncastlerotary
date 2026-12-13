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
        <h1 className="font-heading text-3xl font-bold text-deep-navy sm:text-4xl">
          {title}
        </h1>
        {lede ? (
          <p className="mt-3 max-w-prose text-lg text-charcoal">{lede}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
}