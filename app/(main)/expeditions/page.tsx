import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Expedition Records",
  description:
    "Six threshold expeditions, including the Ninth Line, the Broken Choir, Quiet Survey 12, the Orpheus Descent and the Last Ferry.",
};

export default function ExpeditionsPage() {
  return (
    <CollectionView
      type="expedition"
      sectionLabel="Expeditions"
      eyebrow="Missing and returned"
      title="Expedition records"
      description="Six expeditions entered a threshold and did not all come back with the same number of people who left. Each record carries the crew manifest, last known location, recovered evidence and the case file that is still open."
      statement="Expedition records are fictional. Where the manifest and the archive disagree, both versions are retained."
      tags={["expeditions", "manifests", "missing", "recovered", "sealed"]}
    />
  );
}
