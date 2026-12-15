import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import {
  TravelSimulator,
  type TravelGateway,
  type TravelUniverse,
  type TravelVesselOption,
} from "@/components/ui/travel-simulator";
import { GATEWAY_DISCOVERIES, TRAVEL_FINDINGS } from "@/lib/travel";
import { discoveries } from "@/lib/data/discoveries";
import { galaxies, gateways, getRecord, recordHref, universes, vessels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Interdimensional Travel Simulator",
  description:
    "Operate an I.E.A. dimensional gateway: configure a jump between catalogued realities, review gateway diagnostics and vessel compatibility, and run the five-stage transit sequence.",
};

export default function TravelSimulatorPage() {
  const travelUniverses: TravelUniverse[] = universes.map((universe) => ({
    id: universe.id,
    slug: universe.slug,
    name: universe.name,
    summary: universe.summary,
    classification: universe.classification,
    status: universe.status,
    threat: universe.threat,
    coordinates: universe.coordinates,
  }));

  const galaxiesByUniverse: Record<string, { id: string; name: string; slug: string }[]> = {};
  for (const universe of universes) {
    galaxiesByUniverse[universe.id] = universe.galaxyIds
      .map((id) => galaxies.find((galaxy) => galaxy.id === id))
      .filter((galaxy) => Boolean(galaxy))
      .map((galaxy) => ({ id: galaxy!.id, name: galaxy!.name, slug: galaxy!.slug }));
  }

  const travelGateways: TravelGateway[] = gateways.map((gateway) => ({
    id: gateway.id,
    slug: gateway.slug,
    name: gateway.name,
    originUniverseId: gateway.originUniverseId,
    destinationUniverseId: gateway.destinationUniverseId,
    originName: getRecord(gateway.originUniverseId)?.record.name ?? gateway.originUniverseId,
    destinationName: getRecord(gateway.destinationUniverseId)?.record.name ?? gateway.destinationUniverseId,
    stability: gateway.stability,
    travelStatus: gateway.travelStatus,
    energyClass: gateway.energyClass,
    classification: gateway.classification,
    status: gateway.status,
    summary: gateway.summary,
    risks: gateway.risks,
  }));

  const vesselOptions: TravelVesselOption[] = vessels.map((vessel) => ({
    id: vessel.id,
    name: vessel.name,
    shipClass: vessel.shipClass,
    compatibility: vessel.engineering?.dimensionalCompatibility ?? null,
    limitations: vessel.engineering?.limitations ?? null,
  }));

  const discoveryIds = Object.values(GATEWAY_DISCOVERIES);
  const travelDiscoveries = discoveries
    .filter((discovery) => discoveryIds.includes(discovery.id))
    .map((discovery) => ({ id: discovery.id, name: discovery.name, clue: discovery.clue }));

  const findingRecords: Record<string, { name: string; href: string }> = {};
  for (const finding of TRAVEL_FINDINGS) {
    if (!finding.recordId || findingRecords[finding.recordId]) continue;
    const hit = getRecord(finding.recordId);
    if (hit) findingRecords[finding.recordId] = { name: hit.record.name, href: recordHref(hit.type, hit.record.slug) };
  }

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Travel Simulator"
        eyebrow="Interdimensional travel division"
        title="Interdimensional travel simulator"
        description="Operate a dimensional gateway from the registry outward: choose a departure universe and galaxy, review the destination, load gateway diagnostics, check vessel compatibility, and run the five-stage jump. Outcomes are deterministic per route — and some routes remember things."
        classification="RESTRICTED"
        meta={`${String(gateways.length).padStart(2, "0")} gateways · simulated transit only`}
      />
      <div className="mt-8">
        <TravelSimulator
          universes={travelUniverses}
          galaxiesByUniverse={galaxiesByUniverse}
          gateways={travelGateways}
          vessels={vesselOptions}
          discoveries={travelDiscoveries}
          findingRecords={findingRecords}
        />
      </div>
      <p className="mt-8 max-w-3xl border-l border-line pl-4 text-xs leading-relaxed text-muted">
        This is a fictional simulation built from the archive&apos;s own universe, galaxy, gateway and vessel
        records — no real travel service is involved. Gated discoveries unlocked here persist in your
        explorer record and open sealed Zero Point evidence.
      </p>
    </div>
  );
}
