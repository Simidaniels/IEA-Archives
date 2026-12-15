import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { HangarView, type HangarDivision } from "@/components/ui/hangar-view";
import { getRecord, vessels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Spacecraft Hangars",
  description:
    "Docked hulls, bay assignments, simulated diagnostics and launch readiness across the Fleet Yards' exploration, military, research and experimental divisions.",
};

const DIVISIONS: { id: string; label: string; facility: string; blurb: string; classes: string[] }[] = [
  {
    id: "exploration",
    label: "Exploration Division",
    facility: "Elysium Fleet Yards, Hangar Ring A",
    blurb:
      "Survey, exploration, reconnaissance and diplomatic hulls berth here between threshold assignments. Cargo and medical hulls share the ring on rotation.",
    classes: ["EXPLORATION", "SURVEY", "LONG-RANGE RECONNAISSANCE", "AUTONOMOUS", "CARGO", "DIPLOMATIC", "MEDICAL"],
  },
  {
    id: "military",
    label: "Military Division",
    facility: "Bastion Obsidian Yards, secure ring",
    blurb:
      "Military, interceptor and reconnaissance hulls under Fleet Command custody. Bay access is logged; sealed hulls are listed by bay number only.",
    classes: ["MILITARY", "INTERCEPTOR", "RECONNAISSANCE"],
  },
  {
    id: "research",
    label: "Research Division",
    facility: "Halcyon Deep laboratory berths",
    blurb:
      "Scientific hulls berth alongside the laboratory stations they serve. Their bays double as instrument bays; expect cabling.",
    classes: ["SCIENTIFIC RESEARCH"],
  },
  {
    id: "experimental",
    label: "Experimental Division",
    facility: "Agency spire restricted dock",
    blurb:
      "Testbeds and recovered hulls that do not fit the standard divisions. When in doubt, the spire dock assumes custody and the paperwork follows.",
    classes: ["EXPERIMENTAL", "INTERDIMENSIONAL CARRIER"],
  },
];

function hash(id: string): number {
  let value = 0;
  for (const character of id) value = (value * 31 + character.charCodeAt(0)) >>> 0;
  return value;
}

function readiness(operationalStatus: string): string {
  if (operationalStatus.includes("SEALED")) return "SEALED — DO NOT LAUNCH";
  if (operationalStatus.includes("CLASSIFIED")) return "RESTRICTED";
  if (/pending|review/i.test(operationalStatus)) return "MAINTENANCE";
  if (operationalStatus.includes("ACTIVE")) return "LAUNCH READY";
  return "STANDBY";
}

export default function HangarsPage() {
  const divisions: HangarDivision[] = DIVISIONS.map((definition) => ({
    id: definition.id,
    label: definition.label,
    facility: definition.facility,
    blurb: definition.blurb,
    vessels: vessels
      .filter((vessel) => definition.classes.includes(vessel.shipClass))
      .map((vessel) => ({
        id: vessel.id,
        slug: vessel.slug,
        name: vessel.name,
        shipClass: vessel.shipClass,
        operationalStatus: vessel.operationalStatus,
        currentLocation: vessel.currentLocation,
        image: vessel.image,
        imageAlt: vessel.imageAlt,
        hullIntegrity: 62 + (hash(vessel.id) % 38),
        readiness: readiness(vessel.operationalStatus),
        assignedMissions: vessel.relations
          .filter((relation) => relation.type === "mission")
          .map((relation) => getRecord(relation.id)?.record.name ?? relation.id),
      })),
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Hangars"
        eyebrow="Spacecraft engineering division"
        title="Spacecraft hangars"
        description="The Fleet Yards' four divisions berth every catalogued hull. Bay assignments, simulated hull diagnostics and launch readiness are read from the registry status of each vessel; sealed hulls are listed by bay and designation only."
        classification="RESTRICTED"
        meta={`${String(vessels.length).padStart(2, "0")} hulls berthed · 04 divisions`}
      />
      <div className="mt-8">
        <HangarView divisions={divisions} />
      </div>
      <p className="mt-8 max-w-3xl border-l border-line pl-4 text-xs leading-relaxed text-muted">
        Hull integrity figures are simulated diagnostic readouts generated for inspection presentation from
        registry status; they are fictional specifications within the archive, labelled as such on each bay
        card. Bay numbers are assigned by division order.
      </p>
    </div>
  );
}
