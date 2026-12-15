"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RecordVisual } from "./record-visual";
import { cn } from "@/lib/utils";

export interface HangarVessel {
  id: string;
  slug: string;
  name: string;
  shipClass: string;
  operationalStatus: string;
  currentLocation: string;
  image?: string;
  imageAlt?: string;
  hullIntegrity: number;
  readiness: string;
  assignedMissions: string[];
}

export interface HangarDivision {
  id: string;
  label: string;
  facility: string;
  blurb: string;
  vessels: HangarVessel[];
}

export function HangarView({ divisions }: { divisions: HangarDivision[] }) {
  const [activeId, setActiveId] = useState(divisions[0]?.id ?? "");
  const [selectedId, setSelectedId] = useState("");

  const division = divisions.find((d) => d.id === activeId) ?? divisions[0];
  const selected = division?.vessels.find((v) => v.id === selectedId) ?? division?.vessels[0];

  if (!division || !selected) return null;

  const bayLabel = (index: number) => `${division.id.toUpperCase().slice(0, 3)}-${String(index + 1).padStart(2, "0")}`;

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Hangar division">
        {divisions.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            role="tab"
            aria-selected={candidate.id === division.id}
            onClick={() => {
              setActiveId(candidate.id);
              setSelectedId("");
            }}
            className={cn(
              "border px-3 py-2 font-display text-[0.62rem] tracking-[0.16em] uppercase transition-colors",
              candidate.id === division.id
                ? "border-cyan bg-cyan/10 text-cyan"
                : "border-line text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            {candidate.label}
          </button>
        ))}
      </div>

      <p className="mt-4 max-w-3xl text-sm leading-[1.9] text-muted">
        <span className="text-ink">{division.facility}.</span> {division.blurb}
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <ul className="grid gap-3 sm:grid-cols-2">
          {division.vessels.map((vessel, index) => (
            <li key={vessel.id}>
              <button
                type="button"
                aria-pressed={selected.id === vessel.id}
                onClick={() => setSelectedId(vessel.id)}
                className={cn(
                  "group block w-full border text-left transition-colors",
                  selected.id === vessel.id
                    ? "border-cyan bg-cyan/5"
                    : "border-line bg-abyss/60 hover:border-line-strong",
                )}
              >
                <span className="relative block aspect-[16/9] overflow-hidden">
                  <RecordVisual
                    id={vessel.id}
                    name={vessel.name}
                    image={vessel.image}
                    imageAlt={vessel.imageAlt}
                    kind="vessel"
                    subtype={vessel.shipClass}
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="opacity-80 transition duration-500 group-hover:scale-[1.03]"
                  />
                </span>
                <span className="block p-3">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
                      BAY {bayLabel(index)}
                    </span>
                    <span className="font-display text-[0.52rem] tracking-[0.16em] uppercase text-dim">
                      {vessel.readiness}
                    </span>
                  </span>
                  <span className="mt-1 block font-display text-sm tracking-[0.04em] uppercase text-ink">
                    {vessel.name}
                  </span>
                  <span className="mt-0.5 block text-[0.65rem] uppercase tracking-[0.14em] text-dim">
                    {vessel.id} · {vessel.shipClass}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="h-fit border border-line bg-abyss/60 p-5 lg:sticky lg:top-24">
          <p className="flex items-center justify-between font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
            <span>
              BAY {bayLabel(division.vessels.indexOf(selected))} · {division.facility}
            </span>
          </p>
          <h2 className="mt-2 font-display text-xl text-ink">{selected.name}</h2>
          <p className="mt-1 text-xs text-dim">
            {selected.id} · {selected.shipClass} · {selected.currentLocation}
          </p>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-baseline justify-between text-[0.62rem] uppercase tracking-[0.16em]">
                <span className="text-dim">Hull integrity (simulated diagnostic)</span>
                <span className="text-cyan">{selected.hullIntegrity}%</span>
              </div>
              <div className="mt-1 h-1.5 bg-line" aria-hidden="true">
                <div className="h-full bg-cyan" style={{ width: `${selected.hullIntegrity}%` }} />
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-px border border-line bg-line text-xs">
              <div className="bg-void/70 p-3">
                <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Launch readiness</dt>
                <dd className="mt-1 text-ink">{selected.readiness}</dd>
              </div>
              <div className="bg-void/70 p-3">
                <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Assigned missions</dt>
                <dd className="mt-1 leading-relaxed text-ink/90">
                  {selected.assignedMissions.length > 0 ? selected.assignedMissions.join(" · ") : "None assigned"}
                </dd>
              </div>
            </dl>
            <p className="text-xs leading-relaxed text-muted">
              <span className="text-dim">Status: </span>
              {selected.operationalStatus}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/fleet/${selected.slug}`}
              className="inline-flex items-center gap-1.5 border border-line-strong px-3 py-2 font-display text-[0.58rem] tracking-[0.18em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
            >
              Registry record
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
            <Link
              href="/engineering"
              className="inline-flex items-center gap-1.5 border border-line px-3 py-2 font-display text-[0.58rem] tracking-[0.18em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan"
            >
              Engineering lab
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
