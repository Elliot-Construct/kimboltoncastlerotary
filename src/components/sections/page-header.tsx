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
    <div className="kcrc-page-header">
      <div className="kcrc-container relative py-10 sm:py-14">
        <h1 className="font-editorial text-page-title font-bold text-deep-navy">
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