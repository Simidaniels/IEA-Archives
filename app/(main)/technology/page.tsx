import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Technology Registry",
  description:
    "Thirteen technologies catalogued by the I.E.A., from threshold drives and void shields to Memory Crystals and a weapon the Senate voted to ban.",
};

export default function TechnologyPage() {
  return (
    <CollectionView
      type="technology"
      sectionLabel="Technology"
      eyebrow="Engineering registry"
      title="Technology registry"
      description="Threshold travel, bio-mechanical grafting, Memory Crystals and containment fields. Each record carries its operating principle, its limitations and the risks the agency has decided are acceptable for now."
      statement="Technology records describe fictional engineering. Nothing here is a real schematic or a working design."
      tags={["engineering", "threshold", "containment", "biotech", "restricted"]}
    />
  );
}
