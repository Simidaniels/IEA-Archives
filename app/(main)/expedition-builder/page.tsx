import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Route } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import {
  ExpeditionPlanner,
  type PlanCrew,
  type PlanDestination,
  type PlanVessel,
} from "@/components/expeditions/expedition-planner";
import { characters, universes, vessels } from "@/lib/data";

export const metadata: Metadata = {
  title: "Expedition Builder",
  description:
    "A local expedition planning simulation for the fictional I.E.A. archive. Assign a vessel, destination, crew and supplies, then file the plan in your browser.",
};

export default function ExpeditionBuilderPage() {
  const planVessels: PlanVessel[] = vessels.map((vessel) => ({
    id: vessel.id,
    name: vessel.name,
    shipClass: vessel.shipClass,
    status: vessel.operationalStatus,
    classification: vessel.classification,
  }));

  const planDestinations: PlanDestination[] = universes.map((universe) => ({
    id: universe.id,
    name: universe.name,
    threat: universe.threat,
    status: universe.status,
    sealed: Boolean(universe.requiresDiscoveries?.length),
  }));

  const planCrew: PlanCrew[] = characters.map((character) => ({
    id: character.id,
    name: character.name,
    position: character.position,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Expedition Builder"
        eyebrow="Planning simulation"
        title="Build an expedition"
        description="Assign a hull, choose a destination, select a crew and set a supply margin. The planner scores readiness against fictional threat and vessel data. Plans are stored in this browser only; nothing is dispatched, reserved or sent anywhere."
        classification="RESTRICTED"
        meta="Local simulation - no backend"
      >
        <div className="flex flex-wrap items-center gap-3 border border-line bg-void/50 px-4 py-3">
          <Route aria-hidden="true" className="size-4 shrink-0 text-cyan" />
          <p className="text-xs leading-relaxed text-muted">
            Sealed realities can be selected for archival planning, but the planner will mark them as
            unavailable and explain why. This mirrors the in-fiction Directorate order without
            pretending to enforce it.
          </p>
          <Link
            href="/multiverse-map"
            className="group ml-auto inline-flex items-center gap-1.5 font-display text-[0.52rem] tracking-[0.16em] uppercase text-cyan/80 transition-colors hover:text-cyan"
          >
            Open map
            <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </PageHeader>

      <div className="mt-10">
        <ExpeditionPlanner vessels={planVessels} destinations={planDestinations} crew={planCrew} />
      </div>
    </div>
  );
}
