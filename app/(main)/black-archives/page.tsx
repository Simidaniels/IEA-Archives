import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Black Archives",
  description:
    "Six sealed I.E.A. files, including Carrier Zero, the Ninth Line, the Second Hymn and the Orpheus Record. Sealed excerpts open on demand.",
};

export default function BlackArchivesPage() {
  return (
    <CollectionView
      type="blackarchive"
      sectionLabel="Black Archives"
      eyebrow="Sealed records"
      title="Black archives"
      description="Files the Directorate holds rather than publishes. Each record states its access level, author, the reason for clearance and a sealed excerpt. The excerpt is a reading experience, not a real security control."
      statement="The Black Archive is fiction. Sealed excerpts are revealed in the browser and are not protected content."
      tags={["sealed", "classified", "directorate", "black archive", "eyes only"]}
    />
  );
}
