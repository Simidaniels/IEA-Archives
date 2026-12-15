import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Civilizations",
  description: "Contact register of alien civilizations known to the I.E.A., their cultures, technology and contact status.",
};

export default function CivilizationsPage() {
  return (
    <CollectionView
      type="civilization"
      sectionLabel="Civilizations"
      eyebrow="Contact register"
      title="Civilization archive"
      description="Five species are recorded. One holds a treaty. One has gone silent. One exists only as a signal with an opinion about who is listening."
      statement="Contact status is the agency's assessment, not the species' consent to be assessed."
      tags={["contact", "treaty", "species", "first light"]}
    />
  );
}
