import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Unknown Entities",
  description:
    "Six unidentified entities detected by the I.E.A., with behaviour, assessed capabilities, containment status and the anomalies they are linked to.",
};

export default function EntitiesPage() {
  return (
    <CollectionView
      type="entity"
      sectionLabel="Unknown Entities"
      eyebrow="Containment register"
      title="Unknown entities"
      description="Things the archive has detected but cannot classify. Each record describes observed behaviour, assesses capability without claiming certainty, and states what containment actually consists of. In three cases, it consists of watching."
      statement="No entity on this page is confirmed to be intelligent. The archive distinguishes detection from understanding."
      tags={["unknown", "entities", "containment", "behaviour", "threat"]}
    />
  );
}
