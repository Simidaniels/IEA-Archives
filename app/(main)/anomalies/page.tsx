import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Anomalies",
  description: "Containment register of wormholes, dimensional fractures, temporal distortions, unknown signals and unidentified entities.",
};

export default function AnomaliesPage() {
  return (
    <CollectionView
      type="anomaly"
      sectionLabel="Anomalies"
      eyebrow="Containment register"
      title="Anomaly dossiers"
      description="Each anomaly is filed with an identifier, a category, a risk level and an investigation history. Risk levels are assigned by the agency, which has been wrong before."
      statement="Seven anomalies on file. One of them has no location, and one of them has no shape."
      tags={["wormhole", "fracture", "signal", "overlap", "entity"]}
    />
  );
}
