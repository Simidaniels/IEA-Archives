"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Telescope } from "lucide-react";
import { RecordVisual } from "@/components/ui/record-visual";
import { ThreatBadge } from "@/components/ui/badges";
import { cn } from "@/lib/utils";

export interface Observable {
  id: string;
  slug: string;
  name: string;
  region: string;
  threat: "MINIMAL" | "LOW" | "MODERATE" | "HIGH" | "SEVERE" | "UNKNOWN";
  summary: string;
  starSystems: string[];
  civilizations: string[];
  anomalies: string[];
  image?: string;
  imageAlt?: string;
}

/** Cinematic observation deck for catalogued galaxies. */
export function ObservatoryDeck({ galaxies }: { galaxies: Observable[] }) {
  const [selectedId, setSelectedId] = useState(galaxies[0]?.id ?? "");
  const selected = galaxies.find((galaxy) => galaxy.id === selectedId) ?? galaxies[0];
  if (!selected) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="hud-corners relative overflow-hidden border border-line bg-void">
        <div className="relative aspect-[16/10]">
          <RecordVisual id={selected.id} name={selected.name} image={selected.image} imageAlt={selected.imageAlt} sizes="(max-width: 1024px) 100vw, 60vw" className="opacity-80" variant="hero" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/60 to-transparent" />
          <div className="absolute left-4 top-4 flex items-center gap-2 font-display text-[0.5rem] tracking-[0.22em] uppercase text-cyan/90">
            <Telescope aria-hidden="true" className="size-3.5" /> Deep field observation
          </div>
          <div className="absolute right-4 top-4">
            <ThreatBadge threat={selected.threat} />
          </div>
          <div className="absolute inset-x-4 bottom-4">
            <p className="font-display text-[0.5rem] tracking-[0.22em] uppercase text-dim">{selected.id} · {selected.region}</p>
            <h2 className="mt-1 font-display text-2xl text-ink sm:text-3xl">{selected.name}</h2>
          </div>
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan/20" />
          <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan/10 border-dashed" />
        </div>
        <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
          {[["Systems", selected.starSystems.length], ["Civilizations", selected.civilizations.length], ["Anomalies", selected.anomalies.length], ["Threat", selected.threat]].map(([label, value]) => (
            <div key={label} className="bg-abyss/80 p-3">
              <p className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">{label}</p>
              <p className="mt-1 font-display text-sm text-ink">{value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="border border-line bg-abyss/60">
          <p className="border-b border-line px-4 py-3 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Observable catalogue</p>
          <ul className="divide-y divide-line">
            {galaxies.map((galaxy) => (
              <li key={galaxy.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(galaxy.id)}
                  aria-pressed={galaxy.id === selectedId}
                  className={cn("flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors", galaxy.id === selectedId ? "bg-cyan/10" : "hover:bg-cyan/5")}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[0.62rem] tracking-[0.14em] uppercase text-ink">{galaxy.name}</span>
                    <span className="mt-0.5 block font-display text-[0.48rem] tracking-[0.14em] uppercase text-dim">{galaxy.id} · {galaxy.region}</span>
                  </span>
                  <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", galaxy.id === selectedId ? "bg-cyan" : "bg-line")} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-line p-4">
          <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan">Observation notes</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">{selected.summary}</p>
          <dl className="mt-3 space-y-1.5 text-xs">
            <div className="flex justify-between gap-3"><dt className="text-dim">Star systems</dt><dd className="text-right text-ink">{selected.starSystems.join(", ")}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-dim">Civilizations</dt><dd className="text-right text-ink">{selected.civilizations.join(", ") || "None recorded"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-dim">Anomalies</dt><dd className="text-right text-ink">{selected.anomalies.join(", ") || "None recorded"}</dd></div>
          </dl>
          <Link href={`/galaxies/${selected.slug}`} className="group mt-4 inline-flex items-center gap-1.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80 transition-colors hover:text-cyan">
            Open full galaxy record
            <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
