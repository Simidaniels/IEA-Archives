import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { EngineeringLab, type LabVessel } from "@/components/ui/engineering-lab";
import { getRecord, vessels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Spacecraft Engineering Laboratory",
  description:
    "Inspect Fleet Registry hulls system by system, compare catalogued specifications, and review engineering histories across manufacturer traditions.",
};

export default function EngineeringPage() {
  const labVessels: LabVessel[] = vessels.map((vessel) => ({
    id: vessel.id,
    slug: vessel.slug,
    name: vessel.name,
    shipClass: vessel.shipClass,
    designation: vessel.designation,
    classification: vessel.classification,
    status: vessel.status,
    summary: vessel.summary,
    manufacturer: vessel.manufacturer,
    manufacturerId: vessel.manufacturerId ?? null,
    originName: getRecord(vessel.originCivilizationId)?.record.name ?? vessel.originCivilizationId,
    crew: vessel.crew,
    dimensions: vessel.dimensions,
    propulsion: vessel.propulsion,
    defence: vessel.defence,
    armament: vessel.armament,
    capabilities: vessel.capabilities,
    missionHistory: vessel.missionHistory,
    currentLocation: vessel.currentLocation,
    operationalStatus: vessel.operationalStatus,
    image: vessel.image,
    imageAlt: vessel.imageAlt,
    engineering: vessel.engineering ?? null,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Engineering"
        eyebrow="Spacecraft engineering division"
        title="Engineering laboratory"
        description="Select a hull and inspect its systems against registry artwork. Propulsion, defensive fit, navigation and ship systems are drawn from the vessel records; extended engineering profiles are shown where catalogued, and gaps are labelled rather than filled."
        classification="RESTRICTED"
        meta={`${String(vessels.length).padStart(2, "0")} hulls under inspection`}
      />
      <div className="mt-8">
        <EngineeringLab vessels={labVessels} />
      </div>
    </div>
  );
}
