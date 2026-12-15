import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Personnel",
  description: "Agency personnel directory: directors, scientists, commanders, engineers and field operatives of the I.E.A.",
};

export default function PersonnelPage() {
  return (
    <CollectionView
      type="character"
      sectionLabel="Personnel"
      eyebrow="Agency directory"
      title="Personnel records"
      description="The people who hold the archive together, filed by department and clearance. Public records are brief. Classified records are longer, and some of them disagree with each other."
      statement="Seven senior personnel on file. At least three have records that do not reconcile."
      tags={["directorate", "field operations", "intelligence", "disputed records"]}
    />
  );
}
