import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Archives",
  description: "Searchable archive of historical discoveries, research reports, expedition records, declassified files and incident reports.",
};

export default function ArchivesPage() {
  return (
    <CollectionView
      type="archive"
      sectionLabel="Archives"
      eyebrow="Records vault"
      title="Document archive"
      description="Ten documents are currently open to recruit clearance. Redaction counts are published deliberately: a document with thirty-one redactions is telling you something by its silence."
      statement="The archive is not required to make its records agree with one another."
      tags={["reports", "charter", "treaty", "declassified", "directive"]}
    />
  );
}
