import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Kimbolton Castle Rotary Club",
    template: "%s — Kimbolton Castle Rotary Club",
  },
  description:
    "Kimbolton Castle Rotary Club — Rotary in the East Midlands, District 1070. Rooted in Kimbolton. Reaching beyond.",
};

/**
 * Pass-through root: each route group owns the html/body shell — (public)
 * renders the site shell, (payload) renders Payload's RootLayout. The root
 * must not render html/body or any wrapper element: a <div> here nests the
 * groups' <html> inside a div, which is invalid HTML and breaks Payload
 * admin hydration (React #418 + "html cannot be a child of div").
 * The Open Sans font variable is applied per group on their <html> element.
 */
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
