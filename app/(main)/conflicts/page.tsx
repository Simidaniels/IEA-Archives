import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Conflict Archive",
  description:
    "Five conflicts that shaped the current order: the Gateway Wars, the Silent Front, the Schism, the Breakwater incident and the Thousand Markets Blockade.",
};

export default function ConflictsPage() {
  return (
    <CollectionView
      type="conflict"
      sectionLabel="Conflicts"
      eyebrow="Historical register"
      title="Conflict archive"
      description="Wars, blockades and one schism that the archive refuses to call a war. Each record lists participants, theatres, a dated timeline, the technology that decided it and the consequences still being paid."
      statement="Outcomes are recorded from the archive's position. The archive was a participant in two of these conflicts and a beneficiary in a third."
      tags={["war", "blockade", "schism", "history", "aftermath"]}
    />
  );
}
