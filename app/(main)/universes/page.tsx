import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Universes",
  description: "The continuum index: five catalogued realities, their threat ratings, environments and linked galaxies.",
};

export default function UniversesPage() {
  return (
    <CollectionView
      type="universe"
      sectionLabel="Universes"
      eyebrow="Continuum index"
      title="Catalogued realities"
      description="Every known reality is filed by identifier, classification and threat rating. References connect each universe to the galaxies, civilizations and anomalies recorded inside it."
      statement="Five realities catalogued. One of them is bleeding into the baseline."
      tags={["continuum", "baseline", "quarantine", "overlap"]}
    />
  );
}
