"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, EyeOff, RefreshCcw, Search, ZoomIn, ZoomOut } from "lucide-react";
import { IndependenceBadge } from "./independence-badge";
import { INDEPENDENCE_CLASSIFICATIONS } from "@/lib/omniverse";
import type { IndependenceClassification } from "@/lib/types";

export interface RealmNode {
  id: string;
  kind: string;
  title: string;
  classification: IndependenceClassification;
  summary: string;
  href: string;
  regionId: string | null;
  regionName: string;
  obscured: boolean;
}

export interface RealmRegionNode {
  id: string;
  name: string;
  classification: IndependenceClassification;
  description: string;
  status: string;
  records: RealmNode[];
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

/**
 * Independent Omniverse explorer. Root = the unmapped whole; ring = the six
 * cosmology regions; inner nodes = region-anchored structures/locations.
 * Entities, phenomena, objects and collectives are reached through search
 * and the unanchored lists (they have no stable location to plot). Dimmed
 * dashed nodes are UNOBSERVED/FORBIDDEN records: present, but not resolved.
 * Every link stays inside the Omniverse.
 */
export function RealmExplorer({
  regions,
  unanchored,
}: {
  regions: RealmRegionNode[];
  unanchored: RealmNode[];
}) {
  const [regionId, setRegionId] = useState<string | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const positions = useMemo(() => {
    const regionPos = new Map<string, Pos>();
    const recordPos = new Map<string, Pos>();
    regions.forEach((region, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / regions.length;
      const rx = CX + Math.cos(angle) * 252;
      const ry = CY + Math.sin(angle) * 218;
      regionPos.set(region.id, { x: rx, y: ry });
      region.records.forEach((record, j) => {
        const spread = (j - (region.records.length - 1) / 2) * 0.66;
        const ra = angle + spread;
        recordPos.set(record.id, { x: rx + Math.cos(ra) * 108, y: ry + Math.sin(ra) * 108 });
      });
    });
    return { regionPos, recordPos };
  }, [regions]);

  const selectedRegion = regions.find((r) => r.id === regionId) ?? null;
  const allRecords = useMemo(
    () => [...regions.flatMap((r) => r.records), ...unanchored],
    [regions, unanchored],
  );
  const selectedRecord = allRecords.find((r) => r.id === recordId) ?? null;

  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return allRecords
      .filter((record) => `${record.title} ${record.id} ${record.kind}`.toLowerCase().includes(query))
      .slice(0, 8);
  }, [search, allRecords]);

  const matchesClass = (classification: IndependenceClassification) =>
    classFilter === "ALL" || classification === classFilter;

  const reset = () => {
    setRegionId(null);
    setRecordId(null);
    setZoom(1);
    setSearch("");
    setClassFilter("ALL");
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
      scrollRef.current.scrollTop = 0;
    }
  };

  const selectRecord = (record: RealmNode) => {
    setRecordId(record.id);
    if (record.regionId) setRegionId(record.regionId);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("[data-realm-node]")) return;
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
    "flex size-9 items-center justify-center border border-violet/40 bg-black/70 text-muted transition-colors hover:border-cyan hover:text-cyan disabled:opacity-40";

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 border border-violet/30 bg-black/70 p-3">
        <button
          type="button"
          onClick={() => (recordId ? setRecordId(null) : setRegionId(null))}
          disabled={!regionId && !recordId}
          className="inline-flex items-center gap-1.5 border border-line px-2.5 py-2 font-display text-[0.58rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-violet hover:text-violet-200 disabled:opacity-40"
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
          className="inline-flex items-center gap-1.5 border border-line px-2.5 py-2 font-display text-[0.58rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-violet hover:text-violet-200"
        >
          <RefreshCcw aria-hidden="true" className="size-3.5" />
          Reset view
        </button>

        <label className="ml-auto flex min-w-[12rem] flex-1 items-center gap-2 sm:flex-none">
          <Search aria-hidden="true" className="size-4 shrink-0 text-dim" />
          <span className="sr-only">Search realm records</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search structures, entities, phenomena…"
            className="h-9 w-full border border-violet/30 bg-black/70 px-3 text-sm text-ink placeholder:text-dim focus:border-cyan focus:outline-none sm:w-60"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="sr-only">Filter by classification</span>
          <select
            value={classFilter}
            onChange={(event) => setClassFilter(event.target.value)}
            className="h-9 border border-violet/30 bg-black/70 px-2 text-xs text-ink focus:border-cyan focus:outline-none"
          >
            <option value="ALL">All classifications</option>
            {(Object.keys(INDEPENDENCE_CLASSIFICATIONS) as IndependenceClassification[]).map((key) => (
              <option key={key} value={key}>
                {INDEPENDENCE_CLASSIFICATIONS[key].label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {search.trim() ? (
        <div className="border border-t-0 border-violet/30 bg-black/80 px-3 py-2">
          {searchResults.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {searchResults.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    onClick={() => selectRecord(record)}
                    className="border border-violet/50 bg-violet/10 px-2.5 py-1 text-xs text-violet-100 transition-colors hover:bg-violet/25"
                  >
                    {record.title} ({record.id})
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">No realm record matches “{search.trim()}”.</p>
          )}
        </div>
      ) : null}

      {/* Breadcrumbs — realm-internal only. */}
      <nav
        aria-label="Explorer breadcrumb"
        className="flex flex-wrap items-center gap-1.5 border border-violet/30 border-t-0 bg-black/60 px-3 py-2 font-display text-[0.6rem] tracking-[0.16em] uppercase"
      >
        <button type="button" onClick={reset} className="text-violet-200 hover:text-ink">
          Omniverse (unmapped)
        </button>
        {selectedRegion ? (
          <>
            <span aria-hidden="true" className="text-dim">/</span>
            <button
              type="button"
              onClick={() => setRecordId(null)}
              className={selectedRecord ? "text-muted hover:text-ink" : "text-cyan"}
            >
              {selectedRegion.name}
            </button>
          </>
        ) : null}
        {selectedRecord ? (
          <>
            <span aria-hidden="true" className="text-dim">/</span>
            <span aria-current="page" className="text-cyan">
              {selectedRecord.title}
            </span>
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
          className="h-[26rem] cursor-grab touch-pan-none overflow-auto border border-t-0 border-violet/30 bg-black/85 select-none active:cursor-grabbing lg:h-[34rem]"
          aria-label="Omniverse realm visualisation. Drag to pan, or use the controls and lists."
        >
          <div style={{ width: W * zoom, height: H * zoom }} className="relative">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="group" aria-label="Cosmology regions and anchored records">
              {regions.map((region) => {
                const rp = positions.regionPos.get(region.id)!;
                return (
                  <g key={`links-${region.id}`}>
                    <line x1={CX} y1={CY} x2={rp.x} y2={rp.y} stroke="rgba(139,92,246,0.4)" strokeWidth="1.5" strokeDasharray="4 6" />
                    {region.records.map((record) => {
                      const rp2 = positions.recordPos.get(record.id)!;
                      return (
                        <line
                          key={`link-${record.id}`}
                          x1={rp.x}
                          y1={rp.y}
                          x2={rp2.x}
                          y2={rp2.y}
                          stroke="rgba(77,232,255,0.3)"
                          strokeWidth="1"
                          strokeDasharray={record.obscured ? "2 4" : undefined}
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Root: deliberately unresolved */}
              <g
                data-realm-node
                role="button"
                tabIndex={0}
                aria-label="Reset to the unmapped root"
                className="cursor-pointer outline-none"
                onClick={reset}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    reset();
                  }
                }}
              >
                <circle cx={CX} cy={CY} r="58" fill="rgba(139,92,246,0.08)" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="3 7" />
                <circle cx={CX} cy={CY} r="36" fill="rgba(0,0,0,0.9)" stroke="rgba(226,232,240,0.5)" strokeWidth="1" />
                <text x={CX} y={CY - 4} textAnchor="middle" fontSize="11" fill="#e9edf9" letterSpacing="2">
                  OMNIVERSE
                </text>
                <text x={CX} y={CY + 13} textAnchor="middle" fontSize="9" fill="#66718c">
                  UNMAPPED
                </text>
              </g>

              {regions.map((region) => {
                const rp = positions.regionPos.get(region.id)!;
                const dimmed = !matchesClass(region.classification);
                const isSelected = selectedRegion?.id === region.id;
                return (
                  <g key={region.id}>
                    {region.records.map((record) => {
                      const rp2 = positions.recordPos.get(record.id)!;
                      const rSelected = selectedRecord?.id === record.id;
                      const rDimmed = dimmed || !matchesClass(record.classification);
                      return (
                        <g
                          key={record.id}
                          data-realm-node
                          role="button"
                          tabIndex={0}
                          aria-label={`Select ${record.title}${record.obscured ? " (obscured)" : ""}`}
                          className="cursor-pointer outline-none"
                          opacity={rDimmed ? 0.25 : record.obscured ? 0.55 : 1}
                          onClick={() => selectRecord(record)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              selectRecord(record);
                            }
                          }}
                        >
                          <circle
                            cx={rp2.x}
                            cy={rp2.y}
                            r="16"
                            fill="rgba(0,0,0,0.92)"
                            stroke={rSelected ? "#4de8ff" : record.obscured ? "rgba(139,92,246,0.5)" : "rgba(77,232,255,0.65)"}
                            strokeWidth={rSelected ? 2.5 : 1.3}
                            strokeDasharray={record.obscured ? "4 4" : undefined}
                          />
                          <text x={rp2.x} y={rp2.y + 4} textAnchor="middle" fontSize="10" fill="#cfd6ea">
                            {record.obscured ? "?" : record.id.replace(/^[A-Z]+-/, "")}
                          </text>
                          <text x={rp2.x} y={rp2.y + 32} textAnchor="middle" fontSize="11" fill="#cfd6ea">
                            {truncate(record.title)}
                          </text>
                        </g>
                      );
                    })}
                    <g
                      data-realm-node
                      role="button"
                      tabIndex={0}
                      aria-label={`Select region ${region.name}`}
                      className="cursor-pointer outline-none"
                      opacity={dimmed ? 0.25 : 1}
                      onClick={() => {
                        setRegionId(region.id);
                        setRecordId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setRegionId(region.id);
                          setRecordId(null);
                        }
                      }}
                    >
                      <circle
                        cx={rp.x}
                        cy={rp.y}
                        r="30"
                        fill="rgba(0,0,0,0.94)"
                        stroke={isSelected ? "#8b5cf6" : "rgba(139,92,246,0.7)"}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />
                      <text x={rp.x} y={rp.y - 2} textAnchor="middle" fontSize="10" fill="#e9edf9">
                        {region.id}
                      </text>
                      <text x={rp.x} y={rp.y + 12} textAnchor="middle" fontSize="9" fill="#9aa6c0">
                        {region.records.length} anchored
                      </text>
                      <text x={rp.x} y={rp.y + 48} textAnchor="middle" fontSize="12" fill="#e9edf9">
                        {truncate(region.name.replace("The ", ""), 24)}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Information panel */}
        <aside className="h-fit border border-violet/30 bg-black/70 p-5 lg:sticky lg:top-40" aria-live="polite">
          {selectedRecord ? (
            <>
              <p className="flex flex-wrap items-center justify-between gap-2 font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
                <span>
                  {selectedRecord.id} · {selectedRecord.kind}
                </span>
                <IndependenceBadge classification={selectedRecord.classification} />
              </p>
              <h2 className="mt-2 font-display text-xl text-ink">{selectedRecord.title}</h2>
              <p className="mt-1 text-xs text-dim">Region: {selectedRecord.regionName}</p>
              {selectedRecord.obscured ? (
                <p className="mt-3 flex items-start gap-2 border border-violet/40 bg-violet/10 p-3 text-xs leading-relaxed text-muted">
                  <EyeOff aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-violet-300" />
                  <span>
                    Obscured record — classification {selectedRecord.classification}. Summary withheld by the
                    explorer; the full record is filed in its section. Observation of this record is itself
                    an unresolved phenomenon.
                  </span>
                </p>
              ) : (
                <p className="mt-3 text-sm leading-[1.9] text-muted">{selectedRecord.summary}</p>
              )}
              <Link
                href={selectedRecord.href}
                className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
              >
                Open record
              </Link>
            </>
          ) : selectedRegion ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">{selectedRegion.id}</p>
                  <h2 className="mt-1 font-display text-xl text-ink">{selectedRegion.name}</h2>
                </div>
                <IndependenceBadge classification={selectedRegion.classification} />
              </div>
              <p className="mt-2 text-sm leading-[1.9] text-muted">{selectedRegion.description}</p>
              <p className="mt-2 text-xs text-dim">Status: {selectedRegion.status}</p>
              <p className="mt-4 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">
                Anchored records
              </p>
              <ul className="mt-2 space-y-2">
                {selectedRegion.records.map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      onClick={() => selectRecord(record)}
                      className="flex w-full items-center justify-between gap-2 border border-line px-3 py-2 text-left text-sm text-ink transition-colors hover:border-violet/60 hover:text-violet-100"
                    >
                      <span>
                        {record.title}
                        <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                          {record.id} · {record.kind}
                        </span>
                      </span>
                      {record.obscured ? <EyeOff aria-hidden="true" className="size-3.5 shrink-0 text-violet-300" /> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-violet">The unmapped whole</p>
              <h2 className="mt-2 font-display text-xl text-ink">No complete map exists</h2>
              <p className="mt-2 text-sm leading-[1.9] text-muted">
                Six provisional regions, {regions.reduce((n, r) => n + r.records.length, 0)} anchored records,
                and a further {unanchored.length} records with no stable location to plot. Select a region —
                on the graph or below — or search for a record that refuses to stay placed.
              </p>
              <ul className="mt-4 space-y-2">
                {regions.map((region) => (
                  <li key={region.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setRegionId(region.id);
                        setRecordId(null);
                      }}
                      className="flex w-full items-center justify-between gap-2 border border-line px-3 py-2 text-left text-sm text-ink transition-colors hover:border-violet/60 hover:text-violet-100"
                    >
                      <span>
                        {region.name}
                        <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                          {region.id} · {region.records.length} anchored
                        </span>
                      </span>
                      <IndependenceBadge classification={region.classification} />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-4 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">
                Unanchored records
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {unanchored.map((record) => (
                  <li key={record.id}>
                    <button
                      type="button"
                      onClick={() => selectRecord(record)}
                      className="border border-violet/40 px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-cyan hover:text-cyan"
                    >
                      {record.title} ({record.id})
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>

      <p className="mt-3 text-[0.68rem] leading-relaxed text-dim">
        Node positions are schematic; region membership is from the realm datasets. Dashed dimmed nodes are
        UNOBSERVED or FORBIDDEN records — present in the registry, unresolved in the graph. No node links
        outside the Omniverse.
      </p>
    </div>
  );
}
