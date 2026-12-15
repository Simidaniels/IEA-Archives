import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Research & Development",
  description:
    "Six I.E.A. research programmes, including Project Orpheus, the Memory Crystal synthesis line and threshold containment trials.",
};

export default function ResearchPage() {
  return (
    <CollectionView
      type="experiment"
      sectionLabel="Research & Development"
      eyebrow="Programme register"
      title="Research and development"
      description="The agency's applied-science programmes, filed with objective, team, results, failures and risk. Failures are retained deliberately: a programme that only publishes results is not a research record, it is a brochure."
      statement="All programmes are fictional. No experiment on this page describes a real device, method or result."
      tags={["research", "programmes", "prototypes", "failures", "risk"]}
    />
  );
}
