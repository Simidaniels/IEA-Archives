import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Resource Registry",
  description:
    "Six strategic materials of the multiverse: neutronite, quantum ore, xenite, treated water, calibration data and Memory Crystal substrate.",
};

export default function ResourcesPage() {
  return (
    <CollectionView
      type="resource"
      sectionLabel="Resources"
      eyebrow="Strategic materials"
      title="Resource registry"
      description="Trade, war and diplomacy in the archive usually reduce to who controls a material. These six records cover origin, properties, uses, rarity and the restrictions attached to moving them across a threshold."
      statement="Material properties are fictional. Prices appear only in the market simulation and are not linked to any real commodity."
      tags={["materials", "trade", "rarity", "quota", "strategic"]}
    />
  );
}
