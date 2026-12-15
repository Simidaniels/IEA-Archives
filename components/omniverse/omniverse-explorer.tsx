"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCcw, Search, ZoomIn, ZoomOut } from "lucide-react";
import { ClassificationBadge } from "./classification-badge";
import { OMNI_CLASSIFICATIONS } from "@/lib/omniverse";
import type { OmniverseClassification } from "@/lib/types";

export interface ExplorerLink {
  id: string;
  name: string;
  href: string;
}

export interface ExplorerUniverseNode {
  id: string;
  name: string;
  slug: string;
  classification: string;
  status: string;
  threat: string;
  coordinates: string;
  summary: string;
  galaxies: ExplorerLink[];
  civilizations: ExplorerLink[];
  cities: ExplorerLink[];
  anomalies: ExplorerLink[];
}

export interface ExplorerClusterNode {
  id: string;
  name: string;
  classification: OmniverseClassification;
  stability: string;
  observationStatus: string;
  summary: string;
  description: string;
  related: ExplorerLink[];
  universes: ExplorerUniverseNode[];
}

const W = 1240;
const H = 800;
const CX = W / 2;
const CY = H / 2;

interface Pos {
  x: number;
  y: number;
}

function truncate(text: string, max = 20): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function OmniverseExplorer({
  clusters,
  totals,
}: {
  clusters: ExplorerClusterNode[];
  totals: { universes: number; galaxies: number };
}) {
  const [clusterId, setClusterId] = useState<string | null>(null);
  const [universeId, setUniverseId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const positions = useMemo(() => {
    const clusterPos = new Map<string, Pos>();
    const universePos = new Map<string, Pos>();
    clusters.forEach((cluster, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / clusters.length;
      const cx = CX + Math.cos(angle) * 252;
      const cy = CY + Math.sin(angle) * 218;
      clusterPos.set(cluster.id, { x: cx, y: cy });
      cluster.universes.forEach((universe, j) => {
        const spread = (j - (cluster.universes.length - 1) / 2) * 0.66;
        const ua = angle + spread;
        universePos.set(universe.id, {
          x: cx + Math.cos(ua) * 122,
          y: cy + Math.sin(ua) * 122,
        });
      });
    });
    return { clusterPos, universePos };
  }, [clusters]);

  const selectedCluster = clusters.find((c) => c.id === clusterId) ?? null;
  const selectedUniverse = selectedCluster?.universes.find((u) => u.id === universeId) ?? null;

  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    const results: { kind: "cluster" | "universe"; clusterId: string; universeId?: string; label: string }[] = [];
    for (const cluster of clusters) {
      if (`${cluster.name} ${cluster.id}`.toLowerCase().includes(query)) {
        results.push({ kind: "cluster", clusterId: cluster.id, label: `${cluster.name} (${cluster.id})` });
      }
      for (const universe of cluster.universes) {
        if (`${universe.name} ${universe.id}`.toLowerCase().includes(query)) {
          results.push({
            kind: "universe",
            clusterId: cluster.id,
            universeId: universe.id,
            label: `${universe.name} (${universe.id})`,
          });
        }
      }
    }
    return results.slice(0, 8);
  }, [search, clusters]);

  const matchesClass = (classification: OmniverseClassification) =>
    classFilter === "ALL" || classification === classFilter;

  const selectCluster = (id: string | null) => {
    setClusterId(id);
    setUniverseId(null);
  };

  const reset = () => {
    setClusterId(null);
    setUniverseId(null);
    setZoom(1);
    setSearch("");
    setClassFilter("ALL");
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
      scrollRef.current.scrollTop = 0;
    }
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("[data-explorer-node]")) return;
    const el = scrollRef.current;
    if (!el) return;
    dragRef.current = { x: event.clientX, y: event.clientY, left: el.scrollLeft, top: el.scrollTop };
    (event.target as Element).setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const el = scrollRef.current;
    if (!drag || !el) return;
    el.scrollLeft = drag.left - (event.clientX - drag.x);
    el.scrollTop = drag.top - (event.clientY - drag.y);
  };
  const endDrag = () => {
    dragRef.current = null;
  };

  const zoomButtonClass =
    "flex size-9 items-center justify-center border border-line bg-void/70 text-muted transition-colors hover:border-cyan hover:text-cyan disabled:opacity-40";

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 border border-line bg-abyss/60 p-3">
        <button
          type="button"
          onClick={() => (universeId ? setUniverseId(null) : selectCluster(null))}
          disabled={!clusterId}
          className="inline-flex items-center gap-1.5 border border-line px-2.5 py-2 font-display text-[0.58rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan disabled:opacity-40"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Back
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, Math.round((z - 0.2) * 10) / 10))}
          className={zoomButtonClass}
          aria-label="Zoom out"
        >
          <ZoomOut aria-hidden="true" className="size-4" />
        </button>
        <span className="w-12 text-center font-display text-[0.62rem] text-dim" aria-live="polite">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2, Math.round((z + 0.2) * 10) / 10))}
          className={zoomButtonClass}
          aria-label="Zoom in"
        >
          <ZoomIn aria-hidden="true" className="size-4" />
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 border border-line px-2.5 py-2 font-display text-[0.58rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan"
        >
          <RefreshCcw aria-hidden="true" className="size-3.5" />
          Reset view
        </button>

        <label className="ml-auto flex min-w-[12rem] flex-1 items-center gap-2 sm:flex-none">
          <Search aria-hidden="true" className="size-4 shrink-0 text-dim" />
          <span className="sr-only">Search Omniverse nodes</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search clusters or universes…"
            className="h-9 w-full border border-line bg-void/70 px-3 text-sm text-ink placeholder:text-dim focus:border-cyan focus:outline-none sm:w-56"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="sr-only">Filter by classification</span>
          <select
            value={classFilter}
            onChange={(event) => setClassFilter(event.target.value)}
            className="h-9 border border-line bg-void/70 px-2 text-xs text-ink focus:border-cyan focus:outline-none"
          >
            <option value="ALL">All classifications</option>
            {(Object.keys(OMNI_CLASSIFICATIONS) as OmniverseClassification[]).map((key) => (
              <option key={key} value={key}>
                {OMNI_CLASSIFICATIONS[key].label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {search.trim() ? (
        <div className="border border-b-0 border-line bg-abyss/80 px-3 py-2">
          {searchResults.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {searchResults.map((result) => (
                <li key={`${result.clusterId}-${result.universeId ?? ""}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setClusterId(result.clusterId);
                      setUniverseId(result.universeId ?? null);
                    }}
                    className="border border-cyan/40 bg-cyan/5 px-2.5 py-1 text-xs text-cyan transition-colors hover:bg-cyan/15"
                  >
                    {result.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">No cluster or universe matches “{search.trim()}”.</p>
          )}
        </div>
      ) : null}

      {/* Breadcrumbs */}
      <nav aria-label="Explorer breadcrumb" className="flex flex-wrap items-center gap-1.5 border border-line border-t-0 bg-void/50 px-3 py-2 font-display text-[0.6rem] tracking-[0.16em] uppercase">
        <button type="button" onClick={reset} className="text-cyan hover:text-ink">
          Omniverse
        </button>
        {selectedCluster ? (
          <>
            <span aria-hidden="true" className="text-dim">/</span>
            <button type="button" onClick={() => setUniverseId(null)} className={selectedUniverse ? "text-muted hover:text-ink" : "text-cyan"}>
              {selectedCluster.name}
            </button>
          </>
        ) : null}
        {selectedUniverse ? (
          <>
            <span aria-hidden="true" className="text-dim">/</span>
            <span aria-current="page" className="text-cyan">{selectedUniverse.name}</span>
          </>
        ) : null}
      </nav>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_0.9fr]">
        {/* Graph */}
        <div
          ref={scrollRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          className="h-[26rem] cursor-grab touch-pan-none overflow-auto border border-t-0 border-violet/30 bg-black/80 select-none active:cursor-grabbing lg:h-[34rem]"
          aria-label="Omniverse hierarchy visualisation. Drag to pan, or use the controls and lists."
        >
          <div style={{ width: W * zoom, height: H * zoom }} className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="group" aria-label="Existence hierarchy graph">
              {/* Links */}
              {clusters.map((cluster) => {
                const cp = positions.clusterPos.get(cluster.id)!;
                return (
                  <g key={`link-${cluster.id}`}>
                    <line x1={CX} y1={CY} x2={cp.x} y2={cp.y} stroke="rgba(139,92,246,0.45)" strokeWidth="1.5" strokeDasharray="4 5" />
                    {cluster.universes.map((universe) => {
                      const up = positions.universePos.get(universe.id)!;
                      return (
                        <line
                          key={`link-${universe.id}`}
                          x1={cp.x}
                          y1={cp.y}
                          x2={up.x}
                          y2={up.y}
                          stroke="rgba(77,232,255,0.35)"
                          strokeWidth="1"
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Root */}
              <g
                data-explorer-node
                role="button"
                tabIndex={0}
                aria-label="Select the Omniverse root"
                className="cursor-pointer outline-none"
                onClick={reset}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    reset();
                  }
                }}
              >
                <circle cx={CX} cy={CY} r="58" fill="rgba(139,92,246,0.12)" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="6 5" />
                <circle cx={CX} cy={CY} r="34" fill="rgba(0,0,0,0.85)" stroke="#4de8ff" strokeWidth="1.5" />
                <text x={CX} y={CY - 4} textAnchor="middle" fontSize="13" fill="#e9edf9" fontFamily="inherit" letterSpacing="2">
                  OMNIVERSE
                </text>
                <text x={CX} y={CY + 14} textAnchor="middle" fontSize="10" fill="#66718c">
                  OMN-000
                </text>
              </g>

              {/* Clusters + universes */}
              {clusters.map((cluster) => {
                const cp = positions.clusterPos.get(cluster.id)!;
                const dimmed = !matchesClass(cluster.classification);
                const isSelected = selectedCluster?.id === cluster.id;
                return (
                  <g key={cluster.id}>
                    {cluster.universes.map((universe) => {
                      const up = positions.universePos.get(universe.id)!;
                      const uSelected = selectedUniverse?.id === universe.id;
                      return (
                        <g
                          key={universe.id}
                          data-explorer-node
                          role="button"
                          tabIndex={0}
                          aria-label={`Select universe ${universe.name}`}
                          className="cursor-pointer outline-none"
                          opacity={dimmed ? 0.25 : 1}
                          onClick={() => {
                            setClusterId(cluster.id);
                            setUniverseId(universe.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setClusterId(cluster.id);
                              setUniverseId(universe.id);
                            }
                          }}
                        >
                          <circle
                            cx={up.x}
                            cy={up.y}
                            r="21"
                            fill="rgba(2,3,10,0.92)"
                            stroke={uSelected ? "#4de8ff" : "rgba(77,232,255,0.65)"}
                            strokeWidth={uSelected ? 2.5 : 1.4}
                          />
                          {uSelected ? (
                            <circle cx={up.x} cy={up.y} r="27" fill="none" stroke="#4de8ff" strokeWidth="1" strokeDasharray="3 4" className="animate-pulse-soft" />
                          ) : null}
                          <text x={up.x} y={up.y + 38} textAnchor="middle" fontSize="11" fill="#cfd6ea">
                            {truncate(universe.name)}
                          </text>
                        </g>
                      );
                    })}
                    <g
                      data-explorer-node
                      role="button"
                      tabIndex={0}
                      aria-label={`Select multiverse cluster ${cluster.name}`}
                      className="cursor-pointer outline-none"
                      opacity={dimmed ? 0.25 : 1}
                      onClick={() => selectCluster(cluster.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          selectCluster(cluster.id);
                        }
                      }}
                    >
                      <circle
                        cx={cp.x}
                        cy={cp.y}
                        r="34"
                        fill="rgba(5,7,15,0.94)"
                        stroke={isSelected ? "#8b5cf6" : "rgba(139,92,246,0.75)"}
                        strokeWidth={isSelected ? 2.5 : 1.6}
                      />
                      <text x={cp.x} y={cp.y - 2} textAnchor="middle" fontSize="11" fill="#e9edf9">
                        {truncate(cluster.id, 8)}
                      </text>
                      <text x={cp.x} y={cp.y + 13} textAnchor="middle" fontSize="9" fill="#9aa6c0">
                        {cluster.universes.length} universes
                      </text>
                      <text x={cp.x} y={cp.y + 52} textAnchor="middle" fontSize="12" fill="#e9edf9">
                        {truncate(cluster.name.replace("The ", ""), 22)}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Information panel */}
        <aside className="h-fit border border-line bg-abyss/60 p-5 lg:sticky lg:top-40" aria-live="polite">
          {!selectedCluster ? (
            <>
              <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-violet">OMN-000 · Root structure</p>
              <h2 className="mt-2 font-display text-xl text-ink">The Omniverse</h2>
              <p className="mt-2 text-sm leading-[1.9] text-muted">
                The totality of existence as currently modelled: {clusters.length} documented multiverse
                clusters containing {totals.universes} registry universes and {totals.galaxies} catalogued
                galaxies. Select a cluster — on the graph or below — to descend the hierarchy.
              </p>
              <ul className="mt-4 space-y-2">
                {clusters.map((cluster) => (
                  <li key={cluster.id}>
                    <button
                      type="button"
                      onClick={() => selectCluster(cluster.id)}
                      className="flex w-full items-center justify-between gap-2 border border-line px-3 py-2 text-left text-sm text-ink transition-colors hover:border-violet/60 hover:text-violet-200"
                    >
                      <span>
                        {cluster.name}
                        <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                          {cluster.id} · {cluster.universes.length} universes
                        </span>
                      </span>
                      <ClassificationBadge classification={cluster.classification} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : !selectedUniverse ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">{selectedCluster.id}</p>
                  <h2 className="mt-1 font-display text-xl text-ink">{selectedCluster.name}</h2>
                </div>
                <ClassificationBadge classification={selectedCluster.classification} />
              </div>
              <p className="mt-2 text-sm leading-[1.9] text-muted">{selectedCluster.summary}</p>
              <p className="mt-3 text-sm leading-[1.9] text-muted">{selectedCluster.description}</p>
              <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line text-xs">
                <div className="bg-void/70 p-3">
                  <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Stability</dt>
                  <dd className="mt-1 leading-relaxed text-ink/90">{selectedCluster.stability}</dd>
                </div>
                <div className="bg-void/70 p-3">
                  <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Observation</dt>
                  <dd className="mt-1 leading-relaxed text-ink/90">{selectedCluster.observationStatus}</dd>
                </div>
              </dl>
              <p className="mt-4 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">Constituent universes</p>
              <ul className="mt-2 space-y-2">
                {selectedCluster.universes.map((universe) => (
                  <li key={universe.id}>
                    <button
                      type="button"
                      onClick={() => setUniverseId(universe.id)}
                      className="flex w-full items-center justify-between gap-2 border border-line px-3 py-2 text-left text-sm text-ink transition-colors hover:border-cyan/60 hover:text-cyan"
                    >
                      <span>
                        {universe.name}
                        <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">{universe.id}</span>
                      </span>
                      <span className="text-[0.62rem] uppercase tracking-[0.14em] text-dim">{universe.status}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {selectedCluster.related.length > 0 ? (
                <div className="mt-4">
                  <p className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">Related records</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {selectedCluster.related.map((link) => (
                      <li key={link.id}>
                        <Link href={link.href} className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/50 hover:text-cyan">
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </>
          ) : (
            <>
              <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
                {selectedUniverse.id} · {selectedCluster.name}
              </p>
              <h2 className="mt-1 font-display text-xl text-ink">{selectedUniverse.name}</h2>
              <p className="mt-2 text-sm leading-[1.9] text-muted">{selectedUniverse.summary}</p>
              <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line text-xs">
                {[
                  ["Classification", selectedUniverse.classification],
                  ["Status", selectedUniverse.status],
                  ["Threat", selectedUniverse.threat],
                  ["Coordinates", selectedUniverse.coordinates],
                ].map(([label, value]) => (
                  <div key={label} className="bg-void/70 p-3">
                    <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                    <dd className="mt-1 leading-relaxed text-ink/90">{value}</dd>
                  </div>
                ))}
              </dl>
              {(
                [
                  ["Galaxies", selectedUniverse.galaxies],
                  ["Civilisations", selectedUniverse.civilizations],
                  ["Settlements", selectedUniverse.cities],
                  ["Anomalies", selectedUniverse.anomalies],
                ] as const
              ).map(([label, links]) => (
                <div key={label} className="mt-4">
                  <p className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">{label}</p>
                  {links.length > 0 ? (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {links.map((link) => (
                        <li key={link.id}>
                          <Link href={link.href} className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/50 hover:text-cyan">
                            {link.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-xs text-dim">None catalogued</p>
                  )}
                </div>
              ))}
              <Link
                href={`/universes/${selectedUniverse.slug}`}
                className="mt-5 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
              >
                Open Universe Registry record
              </Link>
            </>
          )}
        </aside>
      </div>

      <p className="mt-3 text-[0.68rem] leading-relaxed text-dim">
        Drag to pan, use +/− to zoom, or drive the whole hierarchy from the lists and breadcrumb above —
        graph dragging is never required. Node positions are schematic (cluster membership and parentage
        are the registry&apos;s, geometry is presentational).
      </p>
    </div>
  );
}
