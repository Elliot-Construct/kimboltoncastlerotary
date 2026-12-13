import type { Metadata } from "next";
import { AreaOfWorkPage } from "@/components/sections/area-of-work";

export const metadata: Metadata = {
  title: "International",
  description:
    "Overseas projects and humanitarian initiatives, from Zambia education to ShelterBox.",
};

export default function InternationalPage() {
  return (
    <AreaOfWorkPage
      slug="international"
      intro="Overseas projects and humanitarian initiatives, from education in Zambia to ShelterBox responses."
    />
  );
}