import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";
import { VisualGallery } from "@/components/ui/specimen-visual";
import { stations } from "@/lib/data";

export const metadata: Metadata = {
  title: "Station Registry",
  description:
    "Six stations and orbital facilities: the Elysium trade ring, anomaly research clusters, a military bastion, a shipyard and two signals posts.",
};

export default function StationsPage() {
  return (
    <CollectionView
      type="station"
      sectionLabel="Stations"
      eyebrow="Orbital infrastructure"
      title="Station registry"
      description="Six facilities keep the archive supplied, defended and listening. Their records include builder, purpose, population, security regime and the status the last inspection actually found rather than the status the operator reported."
      statement="Station schematics are procedural plates keyed to facility class. Occupancy figures are local estimates."
      tags={["stations", "orbital", "habitat", "shipyard", "signals"]}
      visual={
        <VisualGallery
          label="Facility schematic index"
          items={stations.map((entry) => ({
            id: entry.id,
            name: entry.name,
            kind: "station" as const,
            subtype: entry.stationClass,
          }))}
        />
      }
    />
  );
}
