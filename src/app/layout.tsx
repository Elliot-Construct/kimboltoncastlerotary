import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: "Kimbolton Castle Rotary Club",
    template: "%s — Kimbolton Castle Rotary Club",
  },
  description:
    "Kimbolton Castle Rotary Club — Rotary in the East Midlands, District 1070. Rooted in Kimbolton. Reaching beyond.",
};

/**
 * Pass-through root: each route group owns its html/body shell — (public)
 * renders the site shell, (payload) renders Payload's RootLayout. Nesting two
 * html/body trees breaks hydration, so the root must not render them itself.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className={geistSans.variable}>{children}</div>;
}
