import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowUpRight, Radar } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { ThreatBadge } from "@/components/ui/badges";
import { getRecord, threats } from "@/lib/data";
import type { Threat } from "@/lib/types";

export const metadata: Metadata = {
  title: "Threat Monitor",
  description: "Agency surveillance interface tracking dangerous entities, unstable realities, hostile-capable factions and dimensional fractures.",
};

const SEVERITY_ORDER: Threat[] = ["SEVERE", "HIGH", "MODERATE", "LOW", "MINIMAL", "UNKNOWN"];
const SEVERITY_BAR: Record<Threat, number> = { MINIMAL: 12, LOW: 26, MODERATE: 46, HIGH: 68, SEVERE: 90, UNKNOWN: 34 };

export default function ThreatMonitorPage() {
  const counts = SEVERITY_ORDER.map((severity) => ({ severity, count: threats.filter((threat) => threat.severity === severity).length })).filter((entry) => entry.count > 0);

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Threat Monitor"
        eyebrow="Surveillance interface"
        title="Threat monitor"
        description="Active and monitored threats across the archive. Severity is an agency assessment on a six-level scale, and it is a judgement, not a measurement."
        classification="CLASSIFIED"
        meta="Live register · Cycle 09"
      />

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-6">
        {counts.map(({ severity, count }) => (
          <div key={severity} className="bg-abyss/80 p-4">
            <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{severity}</p>
            <p className="mt-1 font-display text-2xl text-ink">{String(count).padStart(2, "0")}</p>
            <div className="mt-2 h-0.5 bg-line">
              <div className="h-full bg-cyan" style={{ width: `${SEVERITY_BAR[severity]}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 overflow-hidden border border-line">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-abyss/60 px-4 py-3">
          <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
            <Radar aria-hidden="true" className="size-3.5" /> Active register
          </p>
          <p className="flex items-center gap-2 font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
            <Activity aria-hidden="true" className="size-3 text-magenta" /> monitoring
          </p>
        </div>
        <ul className="divide-y divide-line">
          {threats.map((threat) => {
            const location = getRecord(threat.locationId)?.record;
            return (
              <li key={threat.id}>
                <Link href={`/threat-monitor/${threat.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-4 transition-colors hover:bg-cyan/5 sm:grid-cols-[6rem_1fr_auto_auto]">
                  <span className="font-display text-[0.58rem] tracking-[0.18em] uppercase text-cyan/80">{threat.id}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-sm text-ink transition-colors group-hover:text-cyan">{threat.name}</span>
                    <span className="mt-1 block truncate text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                      {location?.name ?? threat.locationId} · first detected {threat.firstDetected}
                    </span>
                  </span>
                  <span className="hidden sm:block">
                    <ThreatBadge threat={threat.severity} />
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="hidden w-24 md:block">
                      <span className="block h-0.5 w-full bg-line">
                        <span className="block h-full bg-gradient-to-r from-cyan to-magenta" style={{ width: `${SEVERITY_BAR[threat.severity]}%` }} />
                      </span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-4 text-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
