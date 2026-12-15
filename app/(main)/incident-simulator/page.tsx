import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Siren } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { IncidentSimulator, type SimUniverse } from "@/components/simulator/incident-simulator";
import { universes } from "@/lib/data";

export const metadata: Metadata = {
  title: "Incident Simulator",
  description:
    "A local, fictional incident-response simulator. Choose a reality, incident type, severity and agency response to see a deterministic outcome.",
};

export default function IncidentSimulatorPage() {
  const simUniverses: SimUniverse[] = universes.map((universe) => ({
    id: universe.id,
    name: universe.name,
    threat: universe.threat,
    status: universe.status,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Incident Simulator"
        eyebrow="Response drill"
        title="Incident simulator"
        description="Declare an incident in a catalogued reality and test a response against fictional threat data. The model is deterministic and runs entirely in your browser: it is a narrative drill, not a prediction, forecast or emergency tool."
        classification="RESTRICTED"
        meta="Local model - no telemetry"
      >
        <div className="flex flex-wrap items-center gap-3 border border-line bg-void/50 px-4 py-3">
          <Siren aria-hidden="true" className="size-4 shrink-0 text-cyan" />
          <p className="text-xs leading-relaxed text-muted">
            Every outcome is generated from the selected inputs and a local seed. Nothing is
            transmitted, logged on a server or shared between visitors.
          </p>
          <Link
            href="/threat-monitor"
            className="group ml-auto inline-flex items-center gap-1.5 font-display text-[0.52rem] tracking-[0.16em] uppercase text-cyan/80 transition-colors hover:text-cyan"
          >
            Threat monitor
            <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </PageHeader>

      <div className="mt-10">
        <IncidentSimulator universes={simUniverses} />
      </div>
    </div>
  );
}
