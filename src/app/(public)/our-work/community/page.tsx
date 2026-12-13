import type { Metadata } from "next";
import { AreaOfWorkPage } from "@/components/sections/area-of-work";

export const metadata: Metadata = {
  title: "Community",
  description:
    "Local service, grants and practical projects: River Kym wildlife pond, crocus planting, Calvert Trust, Sailability and more.",
};

export default function CommunityPage() {
  return (
    <AreaOfWorkPage
      slug="community"
      intro="Local service, grants and practical projects that make Kimbolton and its neighbours better places to live."
    />
  );
}