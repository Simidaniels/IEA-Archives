import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";
import { MissionControl } from "@/components/missions/mission-control";
import { missions } from "@/lib/data";

export const metadata: Metadata = {
  title: "Missions",
  description: "Exploration mission archive: objectives, assigned teams, threat levels and outcomes, including expeditions that never returned.",
};

export default function MissionsPage() {
  return (
    <CollectionView
      type="mission"
      sectionLabel="Missions"
      eyebrow="Operations archive"
      title="Mission records"
      description="Field operations filed by mission identifier. Statuses range from planning to classified, and one mission is still listed as contact lost."
      statement="A completed mission means the survey plan was completed. It does not mean the survey is understood."
      tags={["operations", "expeditions", "teams", "outcomes"]}
      visual={<MissionControl missions={missions} />}
    />
  );
}
