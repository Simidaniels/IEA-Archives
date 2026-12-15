"use client";

import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpFromLine,
  ChevronRight,
  Crosshair,
  Gauge,
  Mountain,
  Orbit,
  Rocket,
  RotateCcw,
  X,
} from "lucide-react";
import { getAnomaly, getPlanet, getStation } from "@/lib/exploration/galaxy-data";
import type { ExplorationProgress, GameMode, Planet, Star, StarSystem } from "@/lib/exploration/types";
import type { SelectedObject } from "./star-system-canvas";
import type { PlanetaryTelemetry } from "./planetary-canvas";
import { cn } from "@/lib/utils";

const primaryBtn =
  "inline-flex w-full items-center justify-center gap-2 border border-cyan bg-cyan/15 px-4 py-3 font-display text-[0.62rem] font-semibold tracking-[0.22em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void";
const secondaryBtn =
  "inline-flex w-full items-center justify-center gap-2 border border-line px-4 py-2.5 font-display text-[0.56rem] tracking-[0.18em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan";

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line/50 py-1 last:border-b-0">
      <dt className="font-display text-[0.5rem] tracking-[0.16em] text-dim uppercase">{label}</dt>
      <dd className={cn("text-right text-xs", accent ? "text-cyan" : "text-ink")}>{value}</dd>
    </div>
  );
}

function planetExplorationStatus(progress: ExplorationProgress, planetId: string): string {
  if (progress.landedPlanetIds.includes(planetId)) return "LANDED";
  if (progress.visitedPlanetIds.includes(planetId)) return "SURVEYED FROM ORBIT";
  return "UNEXPLORED";
}

/* ------------------------------------------------------------------ */
/* Star-system overlay: HUD chrome + selected-body information panel   */
/* ------------------------------------------------------------------ */

export function SystemOverlay({
  system,
  star,
  selectedObject,
  progress,
  onClearSelection,
  onApproachPlanet,
  onBackToMap,
}: {
  system: StarSystem;
  star: Star;
  selectedObject: SelectedObject;
  progress: ExplorationProgress;
  onClearSelection: () => void;
  onApproachPlanet: (planet: Planet) => void;
  onBackToMap: () => void;
}) {
  const planet = selectedObject?.kind === "planet" ? getPlanet(selectedObject.id) ?? null : null;
  const station = selectedObject?.kind === "station" ? getStation(selectedObject.id) ?? null : null;
  const anomaly = selectedObject?.kind === "anomaly" ? getAnomaly(selectedObject.id) ?? null : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* system HUD */}
      <div className="absolute left-3 top-16 max-w-[12rem] border border-line bg-void/60 px-3 py-2 backdrop-blur-md sm:left-4 sm:max-w-none sm:px-4">
        <p className="font-display text-[0.55rem] tracking-[0.22em] text-dim uppercase">{system.designation}</p>
        <p className="mt-0.5 font-display text-[0.82rem] tracking-[0.12em] text-ink uppercase">{system.name}</p>
        <p className="mt-1 font-display text-[0.5rem] tracking-[0.16em] text-cyan uppercase">
          {star.name} · {star.classification}
        </p>
        <p className="mt-1 font-display text-[0.5rem] tracking-[0.16em] text-dim uppercase">
          {system.planetIds.length} planets · drag to orbit · scroll to zoom
        </p>
      </div>
      <button
        type="button"
        onClick={onBackToMap}
        className="pointer-events-auto absolute right-3 top-16 inline-flex items-center gap-2 border border-line bg-void/70 px-3 py-2.5 font-display text-[0.55rem] tracking-[0.18em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan sm:right-4"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" /> Galaxy map
      </button>

      {/* selection panel */}
      {planet ? (
        <aside
          aria-labelledby="planet-panel-title"
          className="hud-corners pointer-events-auto absolute inset-x-3 bottom-3 max-h-[52svh] overflow-y-auto border border-line bg-abyss/92 p-4 backdrop-blur-md sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-80 sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[0.52rem] tracking-[0.22em] text-cyan uppercase">
                {planet.designation} · {planetExplorationStatus(progress, planet.id)}
              </p>
              <h3 id="planet-panel-title" className="headline mt-1 text-2xl text-ink">
                {planet.name}
              </h3>
            </div>
            <button type="button" onClick={onClearSelection} aria-label="Close planet panel" className="border border-line p-1.5 text-muted transition-colors hover:border-cyan hover:text-cyan">
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
          <dl className="mt-3">
            <Row label="Classification" value={planet.classification} />
            <Row label="Atmosphere" value={planet.atmosphere} />
            <Row label="Surface" value={planet.surfaceType} />
            <Row label="Liquid water" value={planet.liquidWater} />
            <Row label="Habitability" value={planet.habitability} />
            <Row
              label="Landing"
              value={planet.landingAvailable ? "AVAILABLE" : "NOT AVAILABLE"}
              accent={planet.landingAvailable}
            />
          </dl>
          <p className="mt-3 text-xs leading-relaxed text-muted">{planet.description}</p>
          {planet.landingAvailable ? (
            <>
              <p className="mt-2 text-[0.68rem] leading-relaxed text-dim">{planet.landingNote}</p>
              <button type="button" onClick={() => onApproachPlanet(planet)} className={cn(primaryBtn, "mt-4")}>
                Initiate planetary approach <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </>
          ) : (
            <>
              <p className="mt-3 border border-magenta/40 bg-magenta/10 px-3 py-2 font-display text-[0.58rem] tracking-[0.18em] text-magenta uppercase">
                Landing not available
              </p>
              <p className="mt-2 text-[0.68rem] leading-relaxed text-dim">{planet.landingNote}</p>
              <button type="button" onClick={() => onApproachPlanet(planet)} className={cn(secondaryBtn, "mt-3")}>
                <Orbit aria-hidden="true" className="size-4" /> Observe from orbit
              </button>
            </>
          )}
        </aside>
      ) : station ? (
        <aside className="hud-corners pointer-events-auto absolute inset-x-3 bottom-3 border border-line bg-abyss/92 p-4 backdrop-blur-md sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-80 sm:p-5">
          <p className="font-display text-[0.52rem] tracking-[0.22em] text-cyan uppercase">{station.designation} · Surveyed</p>
          <h3 className="headline mt-1 text-2xl text-ink">{station.name}</h3>
          <p className="mt-3 text-xs leading-relaxed text-muted">{station.description}</p>
          <button type="button" onClick={onClearSelection} className={secondaryBtn + " mt-4"}>Close</button>
        </aside>
      ) : anomaly ? (
        <aside className="hud-corners pointer-events-auto absolute inset-x-3 bottom-3 border border-line bg-abyss/92 p-4 backdrop-blur-md sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-80 sm:p-5">
          <p className="font-display text-[0.52rem] tracking-[0.22em] text-magenta uppercase">
            {anomaly.designation} · {anomaly.classification}
          </p>
          <h3 className="headline mt-1 text-2xl text-ink">{anomaly.name}</h3>
          <p className="mt-3 text-xs leading-relaxed text-muted">{anomaly.description}</p>
          <button type="button" onClick={onClearSelection} className={secondaryBtn + " mt-4"}>Close</button>
        </aside>
      ) : (
        <div className="absolute bottom-3 left-3 hidden max-w-xs border border-line bg-void/55 px-3 py-2 backdrop-blur-md sm:block sm:left-4 sm:bottom-4">
          <p className="font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase">
            Select a planet to inspect it
          </p>
          <p className="mt-1 line-clamp-2 text-[0.68rem] leading-relaxed text-muted">{system.description}</p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Planetary overlay: approach / orbit / descent / landing / surface   */
/* ------------------------------------------------------------------ */

function formatDistance(metres: number): string {
  if (metres >= 1000) return `${(metres / 1000).toFixed(1)} km`;
  return `${Math.round(metres)} m`;
}

export function PlanetaryOverlay({
  planet,
  mode,
  telemetry,
  selectedZoneId,
  onSelectZone,
  onInitiateDescent,
  onReturnToSystem,
  onSkipSequence,
  onLaunchToOrbit,
  surfaceView,
  onToggleSurroundings,
  onReturnToShip,
}: {
  planet: Planet;
  mode: GameMode;
  telemetry: PlanetaryTelemetry;
  selectedZoneId: string | null;
  onSelectZone: (id: string) => void;
  onInitiateDescent: () => void;
  onReturnToSystem: () => void;
  onSkipSequence: () => void;
  onLaunchToOrbit: () => void;
  surfaceView: "ship" | "surroundings";
  onToggleSurroundings: () => void;
  onReturnToShip: () => void;
}) {
  const zone = planet.landingZones.find((z) => z.id === selectedZoneId) ?? planet.landingZones[0] ?? null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* planet identity + telemetry, top-left below the exit bar */}
      <div className="absolute left-3 top-16 max-w-[13rem] border border-line bg-void/60 px-3 py-2 backdrop-blur-md sm:left-4 sm:px-4">
        <p className="font-display text-[0.55rem] tracking-[0.22em] text-dim uppercase">{planet.designation}</p>
        <p className="mt-0.5 font-display text-[0.85rem] tracking-[0.12em] text-ink uppercase">{planet.name}</p>
        <p className="mt-1 font-display text-[0.5rem] tracking-[0.16em] text-cyan uppercase">
          {mode === "planetary-approach" && "Planetary approach"}
          {mode === "orbit" && "Planetary orbit established"}
          {mode === "descent" && (planet.landingAvailable ? "Descent in progress" : "Ascending")}
          {mode === "landing" && "Touchdown"}
          {mode === "planet-surface" && "On surface"}
          {mode === "paused" && "Sequence paused"}
        </p>
        {mode !== "orbit" && mode !== "planet-surface" ? (
          <dl className="mt-2 space-y-1 font-mono text-[0.65rem] text-muted">
            <div className="flex justify-between gap-3">
              <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">
                {mode === "planetary-approach" ? "Range" : "Altitude"}
              </dt>
              <dd className="text-ink">{formatDistance(telemetry.altitudeMetres)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Velocity</dt>
              <dd className="text-ink">{telemetry.velocityMetresPerSecond} m/s</dd>
            </div>
          </dl>
        ) : null}
      </div>

      {mode === "planetary-approach" ? (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
          <p className="font-display text-[0.55rem] tracking-[0.24em] text-dim uppercase">
            Closing on {planet.name} · {planet.classification}
          </p>
          <button type="button" onClick={onSkipSequence} className="pointer-events-auto border border-line bg-void/70 px-4 py-2 font-display text-[0.52rem] tracking-[0.2em] text-muted uppercase backdrop-blur transition-colors hover:border-cyan hover:text-cyan">
            Skip to orbit
          </button>
        </div>
      ) : null}

      {mode === "orbit" ? (
        <aside
          aria-labelledby="orbit-panel-title"
          className="hud-corners pointer-events-auto absolute inset-x-3 bottom-3 max-h-[54svh] overflow-y-auto border border-line bg-abyss/92 p-4 backdrop-blur-md sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-80 sm:p-5"
        >
          <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] text-cyan uppercase">
            <Orbit aria-hidden="true" className="size-4" /> Planetary orbit established
          </p>
          <h3 id="orbit-panel-title" className="headline mt-1.5 text-2xl text-ink">
            {planet.name}
          </h3>
          <dl className="mt-3">
            <Row label="Classification" value={planet.classification} />
            <Row label="Atmosphere" value={planet.atmosphere} />
            <Row label="Surface" value={planet.surfaceType} />
            <Row label="Altitude" value={formatDistance(telemetry.altitudeMetres)} />
          </dl>
          {planet.landingAvailable && zone ? (
            <>
              <fieldset className="mt-4">
                <legend className="font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase">
                  Selected landing zone
                </legend>
                <div className="mt-2 space-y-1.5" role="radiogroup" aria-label="Landing zones">
                  {planet.landingZones.map((z) => (
                    <label
                      key={z.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 border px-3 py-2 transition-colors",
                        z.id === selectedZoneId || (selectedZoneId === null && z.id === zone.id)
                          ? "border-cyan/60 bg-cyan/10"
                          : "border-line hover:border-line-strong",
                      )}
                    >
                      <input
                        type="radio"
                        name="landing-zone"
                        value={z.id}
                        checked={selectedZoneId === z.id || (selectedZoneId === null && z.id === zone.id)}
                        onChange={() => onSelectZone(z.id)}
                        className="mt-0.5 accent-cyan"
                      />
                      <span>
                        <span className="block font-display text-[0.62rem] tracking-[0.14em] text-ink uppercase">{z.name}</span>
                        <span className="block text-[0.66rem] leading-relaxed text-dim">{z.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="button" onClick={onInitiateDescent} className={cn(primaryBtn, "mt-4")}>
                Initiate descent <Rocket aria-hidden="true" className="size-4" />
              </button>
            </>
          ) : (
            <>
              <p className="mt-4 border border-magenta/40 bg-magenta/10 px-3 py-2 font-display text-[0.58rem] tracking-[0.18em] text-magenta uppercase">
                Landing not available
              </p>
              <p className="mt-2 text-[0.68rem] leading-relaxed text-dim">{planet.landingNote}</p>
            </>
          )}
          <button type="button" onClick={onReturnToSystem} className={cn(secondaryBtn, "mt-2.5")}>
            <ArrowLeft aria-hidden="true" className="size-3.5" /> Return to system navigation
          </button>
        </aside>
      ) : null}

      {mode === "descent" ? (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3">
          <p className="hidden font-display text-[0.52rem] tracking-[0.22em] text-dim uppercase sm:block">
            {planet.visualProperties.atmosphereColor ? "Atmospheric descent" : "Unatmosphered descent"}
          </p>
          <button type="button" onClick={onSkipSequence} className="pointer-events-auto border border-line bg-void/70 px-4 py-2 font-display text-[0.52rem] tracking-[0.2em] text-muted uppercase backdrop-blur transition-colors hover:border-cyan hover:text-cyan">
            Skip descent
          </button>
        </div>
      ) : null}

      {mode === "landing" ? (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-cyan/50 bg-void/80 px-6 py-4 text-center backdrop-blur-md">
          <p className="font-display text-[0.62rem] tracking-[0.3em] text-cyan uppercase">Landing gear deployed</p>
          <p className="mt-1 font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase">Thrusters stabilising · {zone?.name ?? ""}</p>
        </div>
      ) : null}

      {mode === "planet-surface" ? (
        <aside
          aria-labelledby="surface-title"
          className="hud-corners pointer-events-auto absolute inset-x-3 bottom-3 border border-line bg-abyss/92 p-4 backdrop-blur-md sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-80 sm:p-5"
        >
          <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] text-cyan uppercase">
            <Mountain aria-hidden="true" className="size-4" /> Landing successful
          </p>
          <h3 id="surface-title" className="headline mt-1.5 text-2xl text-ink">
            {planet.name}
          </h3>
          <dl className="mt-3">
            <Row label="Designation" value={planet.designation} />
            <Row label="Landing zone" value={zone?.name ?? "—"} />
            <Row label="Mission status" value="COMPLETE" accent />
            <Row label="Exploration status" value="LANDED" accent />
            <Row label="Atmosphere" value={planet.atmosphere} />
          </dl>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={onToggleSurroundings}
              aria-pressed={surfaceView === "surroundings"}
              className={cn(primaryBtn, surfaceView === "surroundings" && "bg-cyan text-void")}
            >
              <Crosshair aria-hidden="true" className="size-4" />
              {surfaceView === "surroundings" ? "Stop surroundings view" : "View surroundings"}
            </button>
            <button type="button" onClick={onReturnToShip} className={secondaryBtn}>
              <RotateCcw aria-hidden="true" className="size-3.5" /> Return to spacecraft view
            </button>
            <button type="button" onClick={onLaunchToOrbit} className={secondaryBtn}>
              <ArrowUpFromLine aria-hidden="true" className="size-3.5" /> Launch back into orbit
            </button>
            <button type="button" onClick={onReturnToSystem} className={secondaryBtn}>
              <ArrowLeft aria-hidden="true" className="size-3.5" /> Return to system navigation
            </button>
          </div>
        </aside>
      ) : null}

      {mode === "planet-surface" ? (
        <p className="absolute bottom-4 left-4 hidden font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase md:block">
          <Gauge aria-hidden="true" className="mr-1 inline size-3.5" /> Drag to look around the landed Wayfarer
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Inter-system travel transition                                      */
/* ------------------------------------------------------------------ */

export function TravelOverlay({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#010208]/92" role="status" aria-live="polite">
      <div aria-hidden="true" className="absolute inset-0">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.span
            key={i}
            className="absolute top-1/2 h-px w-40 bg-cyan/50"
            style={{ left: `${8 + i * 16}%` }}
            initial={{ x: "-30vw", opacity: 0 }}
            animate={{ x: "60vw", opacity: [0, 0.8, 0] }}
            transition={{ duration: 1.1, delay: i * 0.12, repeat: Infinity, repeatDelay: 0.4 }}
          />
        ))}
      </div>
      <div className="relative border border-line bg-void/85 px-6 py-5 text-center backdrop-blur-md">
        <p className="font-display text-[0.58rem] tracking-[0.3em] text-cyan uppercase">Navigating</p>
        <p className="headline mt-2 text-xl text-ink">{label}</p>
        <p className="mt-2 font-display text-[0.5rem] tracking-[0.2em] text-dim uppercase">
          Wayfarer autopilot engaged
        </p>
      </div>
    </div>
  );
}
