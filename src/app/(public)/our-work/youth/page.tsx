import type { Metadata } from "next";
import { AreaOfWorkPage } from "@/components/sections/area-of-work";

export const metadata: Metadata = {
  title: "Youth",
  description:
    "RYLA, young writer, artist, photographer and environmentalist competitions, and youth development in District 1070.",
};

export default function YouthPage() {
  return (
    <AreaOfWorkPage
      slug="youth"
      intro="RYLA, competitions and youth development that help young people in our district discover what they can do."
    />
  );
}