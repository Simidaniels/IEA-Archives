import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Cosmic Events",
  description: "Notable cosmic events of the multiverse: incursions, signal recurrences, realignments and diplomatic exchanges.",
};

export default function EventsPage() {
  return (
    <CollectionView
      type="event"
      sectionLabel="Cosmic Events"
      eyebrow="Event register"
      title="Cosmic events"
      description="The multiverse is not static. These are the incidents, recurrences and exchanges that changed what the archive believes, filed with threat levels and related records."
      statement="Events are consistent with the established timeline. Where a date is uncertain, the record says so."
      tags={["incursion", "signal", "diplomacy", "escalation"]}
    />
  );
}
