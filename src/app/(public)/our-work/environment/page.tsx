import type { Metadata } from "next";
import { AreaOfWorkPage } from "@/components/sections/area-of-work";

export const metadata: Metadata = {
  title: "Environment",
  description:
    "Conservation and campaigns including End Plastic Soup, grounded in verified local work.",
};

export default function EnvironmentPage() {
  return (
    <AreaOfWorkPage
      slug="environment"
      intro="Conservation and campaigns such as End Plastic Soup, grounded in verified local work."
    />
  );
}