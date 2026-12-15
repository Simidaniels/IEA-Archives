import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Lost Worlds Archive",
  description:
    "Erased planets, abandoned worlds, lost civilisations and realities that became inaccessible — the planets and peoples the archive can no longer reach.",
};

export default function LostWorldsPage() {
  return (
    <CollectionView
      type="lostworld"
      sectionLabel="Lost Worlds"
      eyebrow="Lost worlds archive"
      title="Lost worlds"
      description="Worlds that disappeared, were erased, were forgotten by their own registries, or became unreachable behind a seam in reality. Records are incomplete where the evidence is incomplete, and contradictions are preserved rather than smoothed over."
      statement="A lost world is not necessarily a destroyed one. Several records here describe places that persist and cannot be reached, addressed, or agreed on."
      tags={["erased planets", "abandoned worlds", "lost civilisations", "inaccessible", "ruins"]}
    />
  );
}
