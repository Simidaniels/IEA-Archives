import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";
import { ContinuumMap } from "@/components/ui/continuum-map";
import { galaxies } from "@/lib/data";

export const metadata: Metadata = {
  title: "Galaxies",
  description: "Deep-survey galaxy records across the multiverse, from Andromeda Prime to the Void Frontier.",
};

export default function GalaxiesPage() {
  return (
    <CollectionView
      type="galaxy"
      sectionLabel="Galaxies"
      eyebrow="Deep survey"
      title="Galaxy records"
      description="A galaxy is catalogued here only when a survey team can agree on its existence. Star systems, resident civilizations and anomalies are indexed per record."
      statement="Andromeda Prime is a fictional charter designation, not a travel destination."
      tags={["deep survey", "star systems", "regions", "anomalies"]}
      visual={<ContinuumMap galaxies={galaxies} />}
    />
  );
}
