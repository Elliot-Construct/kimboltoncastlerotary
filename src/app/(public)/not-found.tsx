import Link from "next/link";
import { Button } from "@/components/ui/button";

/** Friendly 404 per PLAN §4 (empty/error states). */
export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start gap-6 px-4 py-24">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand-blue">
        404 — Page not found
      </p>
      <h1 className="font-heading text-page-title font-bold text-deep-navy">
        This page has wandered off
      </h1>
      <p className="max-w-prose text-charcoal">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Try the
        main navigation, or start from the homepage.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/">Back to homepage</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/news">News &amp; Stories</Link>
        </Button>
      </div>
    </div>
  );
}