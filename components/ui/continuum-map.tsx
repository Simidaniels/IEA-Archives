"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Galaxy } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Node {
  galaxy: Galaxy;
  x: number;
  y: number;
  hue: string;
}

const LAYOUT: Record<string, { x: number; y: number; hue: string }> = {
  "GAL-001": { x: 150, y: 150, hue: "#4de8ff" },
  "GAL-002": { x: 420, y: 92, hue: "#8b5cf6" },
  "GAL-003": { x: 660, y: 200, hue: "#e14fd0" },
  "GAL-004": { x: 250, y: 360, hue: "#67b7ff" },
  "GAL-005": { x: 590, y: 380, hue: "#9aa6c0" },
};

const LINKS: [string, string, string][] = [
  ["GAL-001", "GAL-002", "Overlap seam"],
  ["GAL-001", "GAL-005", "Carrier coordinate"],
  ["GAL-002", "GAL-004", "Fracture echo"],
  ["GAL-004", "GAL-005", "Lost packet"],
  ["GAL-002", "GAL-003", "Court exchange"],
];

/** Interactive map of catalogued galaxies and their documented connections. */
export function ContinuumMap({ galaxies }: { galaxies: Galaxy[] }) {
  const nodes: Node[] = galaxies
    .filter((galaxy) => LAYOUT[galaxy.id])
    .map((galaxy) => {
      const layout = LAYOUT[galaxy.id];
      if (!layout) throw new Error(`Missing layout for ${galaxy.id}`);
      return { galaxy, ...layout };
    });

  const [activeId, setActiveId] = useState<string>(nodes[0]?.galaxy.id ?? "");
  const active = nodes.find((node) => node.galaxy.id === activeId) ?? nodes[0];

  const byId = new Map(nodes.map((node) => [node.galaxy.id, node]));

  return (
    <div className="grid gap-6 border border-line bg-abyss/50 p-4 sm:p-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="relative overflow-hidden border border-line bg-void/70">
        <svg viewBox="0 0 800 460" role="group" aria-label="Continuum map of catalogued galaxies" className="h-auto w-full">
          <defs>
            <radialGradient id="map-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#4de8ff" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#4de8ff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="460" fill="transparent" />
          <circle cx="400" cy="230" r="220" fill="url(#map-glow)" />
          {[90, 160, 230].map((r) => (
            <circle key={r} cx="400" cy="230" r={r} fill="none" stroke="rgba(77,232,255,0.08)" strokeDasharray="2 6" />
          ))}
          {LINKS.map(([from, to, label]) => {
            const a = byId.get(from);
            const b = byId.get(to);
            if (!a || !b) return null;
            const highlighted = activeId === from || activeId === to;
            return (
              <g key={`${from}-${to}`}>
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={highlighted ? "#4de8ff" : "rgba(154,166,192,0.28)"}
                  strokeWidth={highlighted ? 1.4 : 0.8}
                  strokeDasharray={to === "GAL-003" ? "4 5" : undefined}
                />
                <text
                  x={(a.x + b.x) / 2}
                  y={(a.y + b.y) / 2 - 6}
                  textAnchor="middle"
                  fill={highlighted ? "#4de8ff" : "rgba(154,166,192,0.6)"}
                  fontSize="11"
                  letterSpacing="1.5"
                  style={{ textTransform: "uppercase", fontFamily: "var(--font-display)" }}
                >
                  {label}
                </text>
              </g>
            );
          })}
          {nodes.map((node) => {
            const isActive = activeId === node.galaxy.id;
            return (
              <Link
                key={node.galaxy.id}
                href={`/galaxies/${node.galaxy.slug}`}
                aria-label={`${node.galaxy.name}, ${node.galaxy.id}. Open record.`}
                onMouseEnter={() => setActiveId(node.galaxy.id)}
                onFocus={() => setActiveId(node.galaxy.id)}
              >
                <circle cx={node.x} cy={node.y} r={isActive ? 26 : 18} fill={`${node.hue}14`} stroke={node.hue} strokeOpacity={isActive ? 0.9 : 0.45} />
                <circle cx={node.x} cy={node.y} r={5} fill={node.hue}>
                  {isActive ? <animate attributeName="r" values="5;7;5" dur="2.6s" repeatCount="indefinite" /> : null}
                </circle>
                {isActive ? (
                  <circle cx={node.x} cy={node.y} r={34} fill="none" stroke={node.hue} strokeOpacity={0.3} strokeDasharray="2 4" />
                ) : null}
                <text
                  x={node.x}
                  y={node.y + 48}
                  textAnchor="middle"
                  fill={isActive ? "#e9edf9" : "#9aa6c0"}
                  fontSize="13"
                  letterSpacing="1"
                  style={{ fontFamily: "var(--font-display)", textTransform: "uppercase" }}
                >
                  {node.galaxy.name}
                </text>
                <text x={node.x} y={node.y + 63} textAnchor="middle" fill="#66718c" fontSize="10" letterSpacing="2">
                  {node.galaxy.id}
                </text>
              </Link>
            );
          })}
        </svg>
        <p className="border-t border-line px-3 py-2 font-display text-[0.5rem] tracking-[0.22em] uppercase text-dim">
          Fig. 01 · documented continuities between catalogued galaxies
        </p>
      </div>

      <div className="flex flex-col justify-between gap-6 p-1 sm:p-3">
        {active ? (
          <div>
            <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan/80">
              {active.galaxy.id} · selected node
            </p>
            <h3 className="mt-3 font-display text-2xl text-ink">{active.galaxy.name}</h3>
            <p className="mt-1 font-display text-[0.55rem] tracking-[0.18em] uppercase text-dim">{active.galaxy.region}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">{active.galaxy.summary}</p>
            <dl className="mt-5 grid grid-cols-2 gap-px border border-line bg-line">
              <div className="bg-abyss/80 p-3">
                <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Threat</dt>
                <dd className="mt-1 text-xs text-ink">{active.galaxy.threat}</dd>
              </div>
              <div className="bg-abyss/80 p-3">
                <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Status</dt>
                <dd className="mt-1 text-xs text-ink">{active.galaxy.status}</dd>
              </div>
            </dl>
            <Link
              href={`/galaxies/${active.galaxy.slug}`}
              className="group mt-5 inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
            >
              Open galaxy record
              <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        ) : null}
        <ul className="flex flex-wrap gap-2">
          {nodes.map((node) => (
            <li key={node.galaxy.id}>
              <button
                type="button"
                onClick={() => setActiveId(node.galaxy.id)}
                aria-pressed={activeId === node.galaxy.id}
                className={cn(
                  "border px-2.5 py-1 font-display text-[0.55rem] tracking-[0.16em] uppercase transition-colors",
                  activeId === node.galaxy.id ? "border-cyan bg-cyan/10 text-cyan" : "border-line text-muted hover:text-ink",
                )}
              >
                {node.galaxy.id}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
