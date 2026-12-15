import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Factions",
  description: "Intergalactic factions of the multiverse: the Architects, Sovereign Collective, Voidborn, Ascendants and Outer Council.",
};

export default function FactionsPage() {
  return (
    <CollectionView
      type="faction"
      sectionLabel="Factions"
      eyebrow="Political register"
      title="Intergalactic factions"
      description="Organisations, civilisations and entities whose interests extend across realities. Emblems are procedural identity plates, not recovered insignia."
      statement="Five factions on file. Their alliances are conditional and their enmities are documented."
      tags={["architects", "collective", "voidborn", "ascendants", "outer council"]}
    />
  );
}
