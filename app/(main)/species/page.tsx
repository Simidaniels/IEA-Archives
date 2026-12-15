import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";
import { VisualGallery } from "@/components/ui/specimen-visual";
import { species } from "@/lib/data";

export const metadata: Metadata = {
  title: "Species Encyclopedia",
  description:
    "The biological encyclopedia of the multiverse: thirteen catalogued species with anatomy, language, culture and contact status.",
};

export default function SpeciesPage() {
  return (
    <CollectionView
      type="species"
      sectionLabel="Species"
      eyebrow="Biological encyclopedia"
      title="Species encyclopedia"
      description="Thirteen species are catalogued, from crystalline memory-keepers to a signal that insists it is a person. Civilizations are political bodies; species are not, and the archive keeps the distinction even when the politics does not."
      statement="Every specimen plate on this page is an original procedural schematic, not a photograph. Morphology is described as observed, not as consented to."
      tags={["biology", "morphology", "language", "contact", "specimen plates"]}
      visual={
        <VisualGallery
          label="Specimen plate index"
          items={species.map((entry) => ({
            id: entry.id,
            name: entry.name,
            kind: "species" as const,
            subtype: entry.category,
          }))}
        />
      }
    />
  );
}
