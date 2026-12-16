import type { Metadata } from "next";
import PublicLayout from "./(public)/layout";
import NotFound from "./(public)/not-found";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function GlobalNotFound() {
  return <PublicLayout><NotFound /></PublicLayout>;
}
