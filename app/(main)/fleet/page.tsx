import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";
import { VisualGallery } from "@/components/ui/specimen-visual";
import { vessels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Fleet Registry",
  description:
    "Eight I.E.A. and allied hulls, with schematics, captains, propulsion, defence, armament and mission history.",
};

export default function FleetPage() {
  return (
    <CollectionView
      type="vessel"
      sectionLabel="Fleet"
      eyebrow="Fleet command"
      title="Fleet registry"
      description="The agency does not have a navy. It has eight hulls, four of which are rated for threshold transit, and a standing argument about whether that is enough. Every hull here is an original design from the Fleet Yards."
      statement="Fleet schematics are original dorsal-view diagrams. Silhouettes are not derived from any existing franchise vessel."
      tags={["fleet", "hulls", "transit", "command", "schematics"]}
      visual={
        <VisualGallery
          label="Dorsal schematic index"
          items={vessels.map((entry) => ({
            id: entry.id,
            name: entry.name,
            kind: "vessel" as const,
            subtype: entry.shipClass,
          }))}
        />
      }
    />
  );
}
