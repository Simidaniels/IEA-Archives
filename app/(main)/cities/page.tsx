import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";
import { VisualGallery } from "@/components/ui/specimen-visual";
import { cities } from "@/lib/data";

export const metadata: Metadata = {
  title: "Cities & Settlements",
  description:
    "Ten inhabited locations across the multiverse: crystal terraces, photonic ring cities, hive brood-cities, orbital markets and a city beneath a dying sun.",
};

export default function CitiesPage() {
  return (
    <CollectionView
      type="city"
      sectionLabel="Cities"
      eyebrow="Inhabited locations"
      title="Cities and settlements"
      description="The multiverse is not a set of empty backdrops. These ten settlements carry governments, economies, security regimes and the history of the conflicts that reached them. Population figures are agency estimates and should be read as claims."
      statement="City schematics are original procedural plates keyed to settlement type. They are diagrams, not surveillance imagery."
      tags={["settlements", "population", "government", "economy", "urban"]}
      visual={
        <VisualGallery
          label="Settlement schematic index"
          items={cities.map((entry) => ({
            id: entry.id,
            name: entry.name,
            kind: "city" as const,
            subtype: entry.locationType,
          }))}
        />
      }
    />
  );
}
