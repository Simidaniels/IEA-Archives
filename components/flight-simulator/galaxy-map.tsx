"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import { LogOut, Minus, Play, Plus, RotateCcw, ScanLine, X } from "lucide-react";
import { GALAXY, getGalaxy, getPlanet, getStar, STAR_SYSTEMS } from "@/lib/exploration/galaxy-data";
import {
  GALAXY_QUALITY_BUDGETS,
  generateGalaxy,
  resolveMorphology,
  structurePoint,
  type QualityTier,
} from "@/lib/exploration/galaxy-generator";
import { galaxyTypeLabel, type ExplorationProgress, type Galaxy, type StarSystem } from "@/lib/exploration/types";
import { cn } from "@/lib/utils";

interface GalaxyMapProps {
  progress: ExplorationProgress;
  selectedSystemId: string | null;
  onSelectSystem: (id: string | null) => void;
  onEnterSystem: (id: string) => void;
  onReplayFlight: () => void;
  onRestartExpedition: () => void;
  /** Close the map overlay and restore the underlying gameplay state. */
  onCloseMap?: () => void;
  /** Select (approach) a galaxy from the destination list. */
  onSelectGalaxy?: (id: string) => void;
  /** Currently selected galaxy id (destination selection). */
  selectedGalaxyId?: string | null;
}

interface ViewState {
  scale: number;
  x: number;
  y: number;
}

function systemStatus(progress: ExplorationProgress, system: StarSystem): string {
  if (system.planetIds.some((id) => progress.landedPlanetIds.includes(id))) return "LANDED";
  if (progress.visitedSystemIds.includes(system.id)) return "VISITED";
  return "UNEXPLORED";
}

function hexToRgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

function channel(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v * 255)));
}

/**
 * Galaxy navigation map. The galaxy miniature is drawn once onto a canvas
 * from the shared procedural generator (tiny point budget, morphology-
 * accurate: arms/bar/bulge/ring…), so pan/zoom is a pure CSS transform on
 * the stage — no React re-render per pointermove. Drag state lives in a
 * ref applied directly to the stage element and is committed to React
 * state only on release (wheel/buttons/keyboard commit discretely).
 * Star-system markers sit on the galaxy's actual structure, derived
 * deterministically via structurePoint() from the galaxy seed; system
 * ids and dataset records are unchanged.
 */
export function GalaxyMap({
  progress,
  selectedSystemId,
  onSelectSystem,
  onEnterSystem,
  onReplayFlight,
  onRestartExpedition,
  onCloseMap,
  onSelectGalaxy,
  selectedGalaxyId,
}: GalaxyMapProps) {
  const galaxy = GALAXY;
  const [view, setView] = useState<ViewState>({ scale: 1, x: 0, y: 0 });
  const liveView = useRef<ViewState>({ scale: 1, x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastPinch = useRef(0);

  const morphology = useMemo(
    () => resolveMorphology(galaxy.morphology ?? { seed: galaxy.mapSeed }, galaxy.mapSeed),
    [galaxy],
  );

  // Disc chart transform: rotate by position angle, squash by inclination
  // (softened — this is a chart, not a photograph, so arms stay readable).
  const squish = 0.55 + 0.45 * Math.cos(deg2rad(morphology.tiltDeg));
  const rotRad = deg2rad(morphology.rotationDeg);
  const toSvg = (p: { x: number; y: number }) => ({
    x: 500 + 470 * (p.x * Math.cos(rotRad) - p.y * Math.sin(rotRad)),
    y: 500 + 470 * (p.x * Math.sin(rotRad) + p.y * Math.cos(rotRad)) * squish,
  });

  const systemSvgPoints = useMemo(
    () => STAR_SYSTEMS.map((_, i) => toSvg(structurePoint(morphology, i))),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- toSvg derives from morphology/squish/rotRad, all stable per galaxy
    [morphology],
  );

  // One-time canvas miniature from the generator (map point budget).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const coarse =
      typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    const tier: QualityTier = coarse ? "low" : "medium";
    const generated = generateGalaxy(morphology, {
      tier,
      kind: "map",
      totalPoints: GALAXY_QUALITY_BUDGETS[tier].map,
      radius: 1,
    });
    ctx.clearRect(0, 0, 1000, 1000);
    ctx.save();
    ctx.translate(500, 500);
    ctx.rotate(rotRad);
    ctx.scale(1, squish);

    const drawLayer = (
      layer: typeof generated.layers.stars,
      mode: GlobalCompositeOperation,
      alphaScale: number,
      radiusScale: number,
    ) => {
      ctx.globalCompositeOperation = mode;
      for (let i = 0; i < layer.count; i += 1) {
        const r = (0.7 + (layer.sizes[i] ?? 1) * 0.55) * radiusScale;
        const a = Math.max(0, Math.min(1, (layer.brightness[i] ?? 0.5) * alphaScale));
        ctx.fillStyle = `rgba(${channel(layer.colors[i * 3] ?? 0)},${channel(layer.colors[i * 3 + 1] ?? 0)},${channel(layer.colors[i * 3 + 2] ?? 0)},${a})`;
        ctx.beginPath();
        ctx.arc((layer.positions[i * 3] ?? 0) * 470, (layer.positions[i * 3 + 1] ?? 0) * 470, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Bulge/core glow first (under the stars).
    const glowR = Math.max(40, morphology.bulgeRadius * 470 * 1.9);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
    glow.addColorStop(0, hexToRgba(morphology.coreColor, 0.5));
    glow.addColorStop(0.4, hexToRgba(morphology.coreColor, 0.18));
    glow.addColorStop(1, hexToRgba(morphology.coreColor, 0));
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();

    drawLayer(generated.layers.halo, "lighter", 0.35, 0.9);
    drawLayer(generated.layers.stars, "lighter", 0.85, 1);
    drawLayer(generated.layers.nebula, "lighter", 0.3, 2.4);
    drawLayer(generated.layers.globular, "lighter", 0.8, 0.9);
    // Dust lanes cut back over the stars (top-down silhouette streaks).
    drawLayer(generated.layers.dust, "source-over", 0.16, 2.2);
    ctx.restore();
    ctx.globalCompositeOperation = "source-over";
  }, [morphology, rotRad, squish]);

  const selected = selectedSystemId ? STAR_SYSTEMS.find((s) => s.id === selectedSystemId) ?? null : null;
  const selectedStar = selected ? getStar(selected.starId) : null;
  const landedCount = progress.landedPlanetIds.length;
  const landableTotal = 7;

  // Every galaxy in the dataset (destination selection).
  const galaxyList = useMemo<Galaxy[]>(() => {
    const list: Galaxy[] = [];
    for (const system of STAR_SYSTEMS) {
      const galaxy = getGalaxy(system.galaxyId);
      if (galaxy && !list.some((g) => g.id === galaxy.id)) list.push(galaxy);
    }
    if (!list.some((g) => g.id === GALAXY.id)) list.push(GALAXY);
    return list;
  }, []);

  const clampScale = (scale: number) => Math.min(2.6, Math.max(0.55, scale));

  const applyLive = (next: ViewState) => {
    liveView.current = next;
    const el = stageRef.current;
    if (el) el.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
  };

  const commitView = (next: ViewState) => {
    applyLive(next);
    setView(next);
  };

  const zoomBy = (factor: number) =>
    commitView({ ...liveView.current, scale: clampScale(liveView.current.scale * factor) });
  const resetView = () => commitView({ scale: 1, x: 0, y: 0 });

  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    zoomBy(event.deltaY < 0 ? 1.12 : 0.89);
  };

  const trackPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      lastPinch.current = Math.hypot(a!.x - b!.x, a!.y - b!.y);
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;
    const dx = event.clientX - previous.x;
    const dy = event.clientY - previous.y;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const cur = liveView.current;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      const scale =
        lastPinch.current > 0 ? clampScale(cur.scale * (distance / lastPinch.current)) : cur.scale;
      lastPinch.current = distance;
      applyLive({ scale, x: cur.x + dx / 2, y: cur.y + dy / 2 });
    } else {
      // Ref-only during drag: zero setState per pointermove.
      applyLive({ ...cur, x: cur.x + dx, y: cur.y + dy });
    }
  };

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) lastPinch.current = 0;
    if (pointers.current.size === 0) {
      // Commit the dragged transform to React state on release.
      setView(liveView.current);
    }
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = 64;
    const cur = liveView.current;
    if (event.key === "ArrowLeft") { event.preventDefault(); commitView({ ...cur, x: cur.x + step }); }
    else if (event.key === "ArrowRight") { event.preventDefault(); commitView({ ...cur, x: cur.x - step }); }
    else if (event.key === "ArrowUp") { event.preventDefault(); commitView({ ...cur, y: cur.y + step }); }
    else if (event.key === "ArrowDown") { event.preventDefault(); commitView({ ...cur, y: cur.y - step }); }
    else if (event.key === "+" || event.key === "=") zoomBy(1.15);
    else if (event.key === "-" || event.key === "_") zoomBy(0.87);
    else if (event.key === "0") resetView();
  };

  const galaxyTypeText =
    morphology.armCount > 0
      ? `${galaxyTypeLabel(morphology.type)} galaxy, ${morphology.armCount} arms`
      : `${galaxyTypeLabel(morphology.type)} galaxy`;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#010208]">
      {/* header */}
      <div className="relative z-20 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line bg-void/70 px-4 py-3 backdrop-blur-md sm:px-6">
        <div>
          <p className="eyebrow">{galaxy.levelLabel}</p>
          <h2 className="mt-0.5 font-display text-lg tracking-[0.12em] text-ink uppercase sm:text-xl">
            {galaxy.designation} — {galaxy.name}
          </h2>
          <p className="mt-0.5 font-display text-[0.52rem] tracking-[0.18em] text-dim uppercase">
            {galaxyTypeText}
          </p>
        </div>
        <dl className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-1 font-display text-[0.55rem] tracking-[0.18em] text-dim uppercase">
          <span>
            Star systems <span className="text-ink">{STAR_SYSTEMS.length}</span>
          </span>
          <span>
            Surveyed <span className="text-cyan">{progress.visitedSystemIds.length}/{STAR_SYSTEMS.length}</span>
          </span>
          <span>
            Landings <span className="text-cyan">{landedCount}/{landableTotal}</span>
          </span>
        </dl>
        <div className="flex flex-wrap items-center gap-2">
          {onCloseMap ? (
            <button
              type="button"
              onClick={onCloseMap}
              className="inline-flex items-center gap-1.5 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.18em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan"
            >
              <X aria-hidden="true" className="size-3.5" /> Close map
            </button>
          ) : null}
          <button
            type="button"
            onClick={onReplayFlight}
            className="inline-flex items-center gap-1.5 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.18em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan"
          >
            <Play aria-hidden="true" className="size-3.5" /> Approach flight
          </button>
          <button
            type="button"
            onClick={onRestartExpedition}
            className="inline-flex items-center gap-1.5 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.18em] text-muted uppercase transition-colors hover:border-magenta hover:text-magenta"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" /> Restart expedition
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.18em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan"
          >
            <LogOut aria-hidden="true" className="size-3.5" /> Exit simulator
          </Link>
        </div>
      </div>

      {/* galaxy destinations */}
      {galaxyList.length > 0 ? (
        <div className="relative z-20 border-b border-line bg-void/50 px-4 py-2 backdrop-blur-md">
          <p className="eyebrow">Destinations</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {galaxyList.map((g) => {
              const isSelected = selectedGalaxyId === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGalaxy?.(g.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    "border px-3 py-1.5 font-display text-[0.52rem] tracking-[0.16em] uppercase transition-colors",
                    isSelected
                      ? "border-cyan bg-cyan/15 text-cyan"
                      : "border-line text-muted hover:border-cyan hover:text-cyan",
                  )}
                >
                  {g.designation} — {g.name}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* map stage */}
      <div
        className="relative flex-1 touch-none overflow-hidden outline-none focus-visible:outline-cyan"
        tabIndex={0}
        role="region"
        aria-label={`Galaxy navigation map of ${galaxy.name}, a ${galaxyTypeText}. Drag to pan, scroll or pinch to zoom. Use the star system markers to select a destination.`}
        aria-describedby="galaxy-map-instructions"
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        onPointerDown={trackPointer}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        <p id="galaxy-map-instructions" className="sr-only">
          Drag to pan. Scroll or pinch to zoom. Arrow keys pan when the map is focused, plus and minus zoom, 0 resets the view. Activate a star system marker to select it, then use ENTER STAR SYSTEM to travel.
        </p>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(139,92,246,0.08),transparent_70%)]" aria-hidden="true" />
        <div
          className="absolute left-1/2 top-1/2 aspect-square w-[min(94vw,72svh)]"
          style={{ transform: "translate(-50%, -50%)" }}
        >
          <div
            ref={stageRef}
            className="relative h-full w-full will-change-transform"
          >
            <canvas
              ref={canvasRef}
              width={1000}
              height={1000}
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            />
            <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <circle cx="500" cy="500" r="470" fill="none" stroke="rgba(77,232,255,0.10)" strokeDasharray="3 9" />
              {STAR_SYSTEMS.map((system, i) => {
                const pt = systemSvgPoints[i]!;
                return (
                  <line
                    key={system.id}
                    x1="500"
                    y1="500"
                    x2={pt.x}
                    y2={pt.y}
                    stroke={selectedSystemId === system.id ? "#4de8ff" : "rgba(77,232,255,0.28)"}
                    strokeWidth={selectedSystemId === system.id ? 2 : 1}
                    strokeDasharray="6 6"
                  />
                );
              })}
            </svg>

            {/* unexplored sector marker (descriptive, not interactive) */}
            <div aria-hidden="true" className="absolute" style={{ left: "74%", top: "10%" }}>
              <div className="flex -translate-x-1/2 flex-col items-center gap-1 opacity-70">
                <span className="size-24 rounded-full border border-dashed border-dim/60" />
                <span className="-mt-14 font-display text-[0.48rem] tracking-[0.2em] text-dim uppercase">
                  Unexplored sector
                </span>
              </div>
            </div>

            {/* star system markers */}
            {STAR_SYSTEMS.map((system, i) => {
              const star = getStar(system.starId);
              if (!star) return null;
              const pt = systemSvgPoints[i]!;
              const status = systemStatus(progress, system);
              const isSelected = selectedSystemId === system.id;
              return (
                <button
                  key={system.id}
                  type="button"
                  aria-label={`Select ${system.name} star system, ${system.designation}, status ${status}`}
                  aria-pressed={isSelected}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => onSelectSystem(isSelected ? null : system.id)}
                  className="group absolute z-10 flex flex-col items-center"
                  style={{
                    left: `${pt.x / 10}%`,
                    top: `${pt.y / 10}%`,
                    transform: `translate(-50%, -50%) scale(${1 / view.scale})`,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative flex size-9 items-center justify-center rounded-full border transition-colors sm:size-11",
                      isSelected
                        ? "border-cyan bg-cyan/15 shadow-[0_0_24px_rgba(77,232,255,0.45)]"
                        : "border-line-strong bg-void/70 group-hover:border-cyan",
                    )}
                  >
                    <span
                      className="size-3 rounded-full sm:size-3.5"
                      style={{ background: star.visualProperties.color, boxShadow: `0 0 12px ${star.visualProperties.glowColor}` }}
                    />
                    {status === "LANDED" ? (
                      <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-cyan shadow-[0_0_8px_#4de8ff]" />
                    ) : status === "VISITED" ? (
                      <span className="absolute -right-1 -top-1 size-2.5 rounded-full border border-cyan bg-void" />
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "mt-1.5 whitespace-nowrap text-center font-display text-[0.52rem] tracking-[0.16em] uppercase transition-opacity",
                      isSelected ? "text-cyan opacity-100" : "text-muted opacity-80 group-hover:opacity-100",
                      view.scale < 0.7 && !isSelected ? "opacity-0" : "",
                    )}
                  >
                    {system.name}
                    <span className="block text-[0.42rem] tracking-[0.2em] text-dim">{system.designation}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="pointer-events-none absolute bottom-3 left-4 z-10 hidden font-display text-[0.52rem] tracking-[0.22em] text-dim uppercase sm:block">
          Drag to pan · Scroll to zoom · Click a star system
        </p>

        {/* zoom controls */}
        <div className="absolute right-3 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-1.5 sm:right-4">
          <button type="button" onClick={() => zoomBy(1.25)} aria-label="Zoom in" className="flex size-10 items-center justify-center border border-line bg-void/80 text-muted backdrop-blur transition-colors hover:border-cyan hover:text-cyan">
            <Plus aria-hidden="true" className="size-4" />
          </button>
          <button type="button" onClick={() => zoomBy(0.8)} aria-label="Zoom out" className="flex size-10 items-center justify-center border border-line bg-void/80 text-muted backdrop-blur transition-colors hover:border-cyan hover:text-cyan">
            <Minus aria-hidden="true" className="size-4" />
          </button>
          <button type="button" onClick={resetView} aria-label="Reset map view" className="flex size-10 items-center justify-center border border-line bg-void/80 text-muted backdrop-blur transition-colors hover:border-cyan hover:text-cyan">
            <ScanLine aria-hidden="true" className="size-4" />
          </button>
        </div>

        {/* selected system panel — bottom sheet on small screens, docked
            bottom-right above the zoom controls on larger viewports so it
            always stays inside the viewport. */}
        {selected && selectedStar ? (
          <aside
            aria-labelledby="galaxy-system-panel-title"
            className="hud-corners absolute inset-x-3 bottom-3 z-20 w-[min(20rem,calc(100vw-1.5rem))] border border-line bg-abyss/92 p-4 backdrop-blur-md sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80 sm:max-h-[min(60vh,32rem)] sm:overflow-y-auto"
          >
            <p className="font-display text-[0.52rem] tracking-[0.22em] text-cyan uppercase">
              {selected.designation} · {systemStatus(progress, selected)}
            </p>
            <h3 id="galaxy-system-panel-title" className="headline mt-1.5 text-2xl text-ink">
              {selected.name}
            </h3>
            <dl className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="font-display text-[0.52rem] tracking-[0.16em] text-dim uppercase">Galaxy</dt>
                <dd className="text-right text-muted">
                  {galaxy.designation} · <span className="text-ink">{galaxyTypeText}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-display text-[0.52rem] tracking-[0.16em] text-dim uppercase">Star</dt>
                <dd className="text-right text-muted">
                  {selectedStar.name} · <span className="text-ink">{selectedStar.classification}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-display text-[0.52rem] tracking-[0.16em] text-dim uppercase">Known planets</dt>
                <dd className="text-ink">{selected.planetIds.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="font-display text-[0.52rem] tracking-[0.16em] text-dim uppercase">Structures</dt>
                <dd className="text-ink">
                  {selected.stationId ? "Station recorded" : selected.anomalyId ? "Anomaly unresolved" : "None recorded"}
                </dd>
              </div>
            </dl>
            {selected.planetIds.length > 0 ? (
              <ul className="mt-3 space-y-1 text-xs">
                {selected.planetIds.map((planetId) => {
                  const planet = getPlanet(planetId);
                  if (!planet) return null;
                  const landed = progress.landedPlanetIds.includes(planet.id);
                  return (
                    <li key={planet.id} className="flex items-center justify-between gap-2">
                      <span className="text-muted">{planet.name}</span>
                      <span className={landed ? "text-cyan" : "text-dim"}>
                        {landed ? "LANDED" : planet.landingAvailable ? "LANDING AVAILABLE" : "OBSERVATION ONLY"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-muted">{selected.description}</p>
            <button
              type="button"
              onClick={() => onEnterSystem(selected.id)}
              className="mt-4 w-full border border-cyan bg-cyan/15 px-4 py-3 font-display text-[0.62rem] font-semibold tracking-[0.24em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void"
            >
              ENTER STAR SYSTEM
            </button>
            <button
              type="button"
              onClick={() => onSelectSystem(null)}
              className="mt-2 w-full px-4 py-2 font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase transition-colors hover:text-ink"
            >
              Clear selection
            </button>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

function deg2rad(deg: number): number {
  return (deg * Math.PI) / 180;
}
