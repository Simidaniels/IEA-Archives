import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Relic Database",
  description:
    "Recovered artefacts, alien devices, dimensional relics and forbidden objects under seal in the Interdimensional Relic and Artefact Archive.",
};

export default function RelicsPage() {
  return (
    <CollectionView
      type="relic"
      sectionLabel="Relics"
      eyebrow="Relic and artefact archive"
      title="Relic database"
      description="Objects recovered from alien civilisations, lost expeditions and the edges of sealed realities. Unknown properties are recorded as unknown: the archive does not invent explanations for objects that have not offered any."
      statement="Relic records describe fictional artefacts. Provenance fields are part of the fiction and are labelled as recovered, attributed or unknown throughout."
      tags={["artefacts", "recovered technology", "dimensional", "forbidden", "sealed"]}
    />
  );
}
