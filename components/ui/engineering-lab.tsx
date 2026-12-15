"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Wrench } from "lucide-react";
import { RecordVisual } from "./record-visual";
import { cn } from "@/lib/utils";

export interface LabVessel {
  id: string;
  slug: string;
  name: string;
  shipClass: string;
  designation: string;
  classification: string;
  status: string;
  summary: string;
  manufacturer: string;
  manufacturerId: string | null;
  originName: string;
  crew: string;
  dimensions: string;
  propulsion: string;
  defence: string;
  armament: string;
  capabilities: string[];
  missionHistory: string[];
  currentLocation: string;
  operationalStatus: string;
  image?: string;
  imageAlt?: string;
  engineering: {
    hullArchitecture: string;
    navigationSystem: string;
    communications: string;
    lifeSupport: string;
    aiIntegration: string;
    dimensionalCompatibility: string;
    passengerCapacity: string;
    cargoCapacity: string;
    operationalRange: string;
    maxSustainableSpeed: string;
    accelerationRating: string;
    energyConsumption: string;
    defensiveRating: number;
    limitations: string[];
  } | null;
}

type SystemKey = "propulsion" | "defence" | "navigation" | "systems";

const SYSTEMS: { key: SystemKey; label: string; x: string; y: string }[] = [
  { key: "propulsion", label: "Propulsion", x: "82%", y: "52%" },
  { key: "defence", label: "Defensive systems", x: "64%", y: "26%" },
  { key: "navigation", label: "Navigation & sensors", x: "30%", y: "22%" },
  { key: "systems", label: "Ship systems & AI", x: "45%", y: "64%" },
];

function systemDetail(vessel: LabVessel, system: SystemKey): { heading: string; lines: string[] } {
  const eng = vessel.engineering;
  switch (system) {
    case "propulsion":
      return {
        heading: vessel.propulsion,
        lines: eng
          ? [
              `Maximum sustainable speed: ${eng.maxSustainableSpeed}`,
              `Acceleration: ${eng.accelerationRating}`,
              `Energy consumption: ${eng.energyConsumption}`,
              `Dimensional compatibility: ${eng.dimensionalCompatibility}`,
            ]
          : ["Extended engineering profile not yet catalogued for this hull (pre-database record)."],
      };
    case "defence":
      return {
        heading: vessel.defence,
        lines: [
          `Armament: ${vessel.armament}`,
          eng
            ? `Defensive rating (0–10, fictional assessment): ${eng.defensiveRating}/10`
            : "Defensive rating not yet assessed in the engineering database.",
        ],
      };
    case "navigation":
      return {
        heading: eng ? eng.navigationSystem : "Not separately catalogued for this hull",
        lines: eng
          ? [`Communications: ${eng.communications}`, `Operational range: ${eng.operationalRange}`]
          : ["Navigation and sensor fit are summarised under the propulsion entry in the registry record."],
      };
    case "systems":
      return {
        heading: eng ? eng.hullArchitecture : `Crew: ${vessel.crew}`,
        lines: eng
          ? [
              `Life support: ${eng.lifeSupport}`,
              `AI integration: ${eng.aiIntegration}`,
              `Passengers: ${eng.passengerCapacity}`,
              `Cargo: ${eng.cargoCapacity}`,
            ]
          : [`Dimensions: ${vessel.dimensions}`, "Extended systems profile not yet catalogued for this hull."],
      };
  }
}

function CompareRow({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <div className="grid grid-cols-[7rem_1fr_1fr] gap-3 border-b border-line px-4 py-2.5 text-xs last:border-b-0 sm:grid-cols-[10rem_1fr_1fr]">
      <dt className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-dim">{label}</dt>
      <dd className="leading-relaxed text-ink/90">{a}</dd>
      <dd className="leading-relaxed text-ink/90">{b}</dd>
    </div>
  );
}

export function EngineeringLab({ vessels }: { vessels: LabVessel[] }) {
  const [selectedId, setSelectedId] = useState(vessels[0]?.id ?? "");
  const [compareId, setCompareId] = useState("");
  const [system, setSystem] = useState<SystemKey>("propulsion");

  const vessel = useMemo(() => vessels.find((v) => v.id === selectedId) ?? vessels[0], [vessels, selectedId]);
  const compare = useMemo(() => vessels.find((v) => v.id === compareId) ?? null, [vessels, compareId]);

  if (!vessel) return null;
  const detail = systemDetail(vessel, system);

  return (
    <div>
      {/* Vessel selector */}
      <div className="flex flex-wrap gap-1.5" role="listbox" aria-label="Select spacecraft">
        {vessels.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            role="option"
            aria-selected={candidate.id === vessel.id}
            onClick={() => setSelectedId(candidate.id)}
            className={cn(
              "border px-3 py-2 text-left transition-colors",
              candidate.id === vessel.id
                ? "border-cyan bg-cyan/10 text-cyan"
                : "border-line text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            <span className="block font-display text-[0.68rem] tracking-[0.08em] uppercase">{candidate.name}</span>
            <span className="mt-0.5 block text-[0.58rem] uppercase tracking-[0.14em] text-dim">
              {candidate.id} · {candidate.shipClass}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Inspection viewport */}
        <div>
          <div className="relative aspect-[16/10] overflow-hidden border border-line bg-void/60">
            <RecordVisual
              id={vessel.id}
              name={vessel.name}
              image={vessel.image}
              imageAlt={vessel.imageAlt}
              kind="vessel"
              subtype={vessel.shipClass}
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="opacity-90"
            />
            {SYSTEMS.map((hotspot) => (
              <button
                key={hotspot.key}
                type="button"
                aria-pressed={system === hotspot.key}
                aria-label={`Inspect ${hotspot.label} — ${vessel.name}`}
                onClick={() => setSystem(hotspot.key)}
                style={{ left: hotspot.x, top: hotspot.y }}
                className={cn(
                  "absolute z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 border px-2 py-1 font-display text-[0.52rem] tracking-[0.16em] uppercase backdrop-blur-sm transition-colors",
                  system === hotspot.key
                    ? "border-cyan bg-cyan/20 text-cyan"
                    : "border-line-strong bg-void/70 text-dim hover:border-cyan hover:text-cyan",
                )}
              >
                <span aria-hidden="true" className={cn("size-1.5 rounded-full", system === hotspot.key ? "bg-cyan" : "bg-dim")} />
                <span className="hidden sm:inline">{hotspot.label}</span>
              </button>
            ))}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void/90 to-transparent px-4 pt-8 pb-3 font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
              2D inspection layout · schematic hotspots · {vessel.id}
            </span>
          </div>
          <p className="mt-2 text-[0.68rem] leading-relaxed text-dim">
            No capturable 3D model exists for these hulls; hotspots are schematic positions over registry
            artwork. Select a system marker to inspect it. Fictional specifications, as catalogued.
          </p>

          <div className="mt-4 border border-line bg-abyss/60 p-5">
            <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
              <Wrench aria-hidden="true" className="size-3.5" />
              {SYSTEMS.find((s) => s.key === system)?.label} — {vessel.name}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink">{detail.heading}</p>
            <ul className="mt-3 space-y-1.5">
              {detail.lines.map((line) => (
                <li key={line} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-cyan/70" />
                  {line}
                </li>
              ))}
            </ul>
            {vessel.engineering ? (
              <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                <span className="text-dim">Limitations: </span>
                {vessel.engineering.limitations.join(" · ")}
              </p>
            ) : null}
          </div>
        </div>

        {/* Identity + capabilities */}
        <div className="space-y-5">
          <div className="border border-line bg-abyss/60 p-5">
            <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
              {vessel.id} · {vessel.shipClass} · {vessel.classification}
            </p>
            <h2 className="mt-2 font-display text-2xl text-ink">{vessel.name}</h2>
            <p className="mt-1 text-xs text-dim">{vessel.designation}</p>
            <p className="mt-3 text-sm leading-[1.9] text-muted">{vessel.summary}</p>
            <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line text-xs">
              {[
                ["Manufacturer", vessel.manufacturer],
                ["Origin", vessel.originName],
                ["Crew", vessel.crew],
                ["Dimensions", vessel.dimensions],
                ["Location", vessel.currentLocation],
                ["Status", vessel.operationalStatus],
              ].map(([label, value]) => (
                <div key={label} className="bg-void/70 p-3">
                  <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                  <dd className="mt-1 leading-relaxed text-ink/90">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              <span className="text-dim">Capabilities: </span>
              {vessel.capabilities.join(" · ")}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/fleet/${vessel.slug}`}
                className="border border-line-strong px-3 py-2 font-display text-[0.58rem] tracking-[0.18em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
              >
                Full registry record
              </Link>
              {vessel.manufacturerId ? (
                <Link
                  href={`/manufacturers#${vessel.manufacturerId}`}
                  className="border border-line px-3 py-2 font-display text-[0.58rem] tracking-[0.18em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan"
                >
                  Manufacturer
                </Link>
              ) : null}
            </div>
          </div>

          <div className="border border-line bg-abyss/60 p-5">
            <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">Engineering history</p>
            <ul className="mt-2 space-y-2">
              {vessel.missionHistory.map((entry) => (
                <li key={entry} className="flex gap-2 text-xs leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-violet" />
                  {entry}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Comparison */}
      <div className="mt-8 border border-line bg-abyss/60">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">Specification comparison</p>
          <label className="flex items-center gap-2 text-xs text-muted">
            Compare against
            <select
              value={compareId}
              onChange={(event) => setCompareId(event.target.value)}
              className="border border-line bg-void/70 px-2 py-1.5 text-xs text-ink focus:border-cyan focus:outline-none"
              aria-label="Select vessel to compare"
            >
              <option value="">None</option>
              {vessels
                .filter((candidate) => candidate.id !== vessel.id)
                .map((candidate) => (
                  <option key={candidate.id} value={candidate.id}>
                    {candidate.name} ({candidate.id})
                  </option>
                ))}
            </select>
          </label>
        </div>
        {compare ? (
          <dl>
            <CompareRow label="Class" a={vessel.shipClass} b={compare.shipClass} />
            <CompareRow label="Manufacturer" a={vessel.manufacturer} b={compare.manufacturer} />
            <CompareRow label="Origin" a={vessel.originName} b={compare.originName} />
            <CompareRow label="Crew" a={vessel.crew} b={compare.crew} />
            <CompareRow label="Dimensions" a={vessel.dimensions} b={compare.dimensions} />
            <CompareRow label="Propulsion" a={vessel.propulsion} b={compare.propulsion} />
            <CompareRow label="Defence" a={vessel.defence} b={compare.defence} />
            <CompareRow label="Armament" a={vessel.armament} b={compare.armament} />
            <CompareRow
              label="Defensive rating"
              a={vessel.engineering ? `${vessel.engineering.defensiveRating}/10` : "Not rated (registry hull)"}
              b={compare.engineering ? `${compare.engineering.defensiveRating}/10` : "Not rated (registry hull)"}
            />
            <CompareRow
              label="Range"
              a={vessel.engineering?.operationalRange ?? "Not catalogued"}
              b={compare.engineering?.operationalRange ?? "Not catalogued"}
            />
            <CompareRow
              label="Cargo"
              a={vessel.engineering?.cargoCapacity ?? "Not catalogued"}
              b={compare.engineering?.cargoCapacity ?? "Not catalogued"}
            />
          </dl>
        ) : (
          <p className="p-4 text-xs leading-relaxed text-muted">
            Select a second hull to compare catalogued specifications side by side. Unrated and
            uncatalogued fields are shown as such rather than estimated.
          </p>
        )}
      </div>
    </div>
  );
}
