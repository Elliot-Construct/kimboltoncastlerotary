import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  fallback: ["Courier New", "monospace"],
});

export const metadata: Metadata = {
  title: "Kimbolton Castle Rotary Club",
  description:
    "Kimbolton Castle Rotary Club — Rotary in the East Midlands, District 1070. Rooted in Kimbolton. Reaching beyond.",
};

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/news", label: "News" },
  { href: "/events", label: "Events" },
  { href: "/join", label: "Join" },
  { href: "/contact", label: "Contact" },
] as const;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/brand/kimbolton-castle-rotary-logo.svg"
                alt="Kimbolton Castle Rotary Club"
                width={48}
                height={48}
                priority
              />
              <span className="text-sm font-semibold text-deep-navy">
                Kimbolton Castle Rotary Club
              </span>
            </Link>
            <nav aria-label="Primary">
              <ul className="flex items-center gap-4 text-sm">
                {NAV_LINKS.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </header>
        <main id="main" className="flex-1">
          {children}
        </main>
        <footer className="border-t border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-charcoal">
            <p>
              Kimbolton Castle Rotary Club — Rotary in the East Midlands,
              District 1070.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}