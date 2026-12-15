"use client";

import { GAME_CONFIG } from "@/lib/flight-simulator/game-config";
import { formatMetres, formatScore } from "@/lib/flight-simulator/scoring";
import { useExplorer } from "@/components/explorer/explorer-provider";
import type { GamePhase, Telemetry } from "@/lib/flight-simulator/game-types";
import { cn } from "@/lib/utils";

/**
 * Minimal telemetry HUD. Panels are pointer-events-none so steering input
 * passes through; the values update at ~7 Hz from the simulation loop.
 */
export function GameHUD({
  telemetry,
  phase,
  destination,
  onOpenMap,
}: {
  telemetry: Telemetry;
  phase: GamePhase;
  /** GAL-001 approach readout shown during the flight leg. */
  destination?: { label: string; progress: number } | null;
  /** Open the galaxy navigation map (flight HUD MAP control). */
  onOpenMap?: () => void;
}) {
  const hull = telemetry.hullIntegrity;
  const { state } = useExplorer();
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
      {/* galaxy map control */}
      {onOpenMap ? (
        <button
          type="button"
          onClick={onOpenMap}
          className="pointer-events-auto absolute top-3 right-3 border border-line bg-void/70 px-3 py-2 font-display text-[0.55rem] tracking-[0.2em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan"
        >
          MAP
        </button>
      ) : null}
      {/* left: vessel identity + hull */}
      <div className="absolute left-3 top-16 max-w-[11rem] border border-line bg-void/55 px-3 py-2 backdrop-blur-md sm:left-4 sm:max-w-none sm:px-4">
        <p className="font-display text-[0.55rem] tracking-[0.22em] text-dim uppercase">
          {GAME_CONFIG.shipDesignation}
        </p>
        <p className="mt-0.5 font-display text-[0.8rem] tracking-[0.14em] text-ink">
          {GAME_CONFIG.shipName}
        </p>
        <p className="mt-1 font-display text-[0.5rem] tracking-[0.18em] text-cyan uppercase">
          {phase === "paused" ? "Flight paused" : phase === "gameover" ? "Signal lost" : "In flight"}
        </p>
        {/* explorer identity (registered explorer) */}
        <p className="mt-2 font-display text-[0.52rem] tracking-[0.16em] text-ink uppercase">
          EXPLORER: {state.name}
        </p>
        <p className="mt-0.5 font-mono text-[0.6rem] tracking-[0.14em] text-muted">
          IDENTIFICATION: {state.explorerId}
        </p>
        <p className="mt-0.5 font-mono text-[0.6rem] tracking-[0.14em] text-muted">
          VESSEL: {GAME_CONFIG.shipDesignation}
        </p>
        <div className="mt-2">
          <div className="flex items-center justify-between font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">
            <span>Hull integrity</span>
            <span className={hull > 0 ? "text-cyan" : "text-magenta"}>{hull}%</span>
          </div>
          <div className="mt-1 h-1 w-28 max-w-full bg-line sm:w-44">
            <div
              className={cn("h-full transition-[width] duration-300", hull > 0 ? "bg-cyan" : "bg-magenta")}
              style={{ width: `${hull}%` }}
            />
          </div>
        </div>
        {destination ? (
          <div className="mt-3 hidden border-t border-line/70 pt-2 min-[420px]:block">
            <div className="flex items-center justify-between gap-3 font-display text-[0.48rem] tracking-[0.16em] uppercase">
              <span className="text-dim">Destination</span>
              <span className="text-cyan">{Math.round(destination.progress * 100)}%</span>
            </div>
            <p className="mt-0.5 font-display text-[0.58rem] tracking-[0.14em] text-ink">
              {destination.label}
            </p>
            <div className="mt-1 h-1 w-full bg-line">
              <div
                className="h-full bg-cyan transition-[width] duration-300"
                style={{ width: `${Math.min(100, Math.max(0, destination.progress * 100))}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* right: score / distance / speed */}
      <div className="absolute right-3 top-16 border border-line bg-void/55 px-3 py-2 text-right backdrop-blur-md sm:right-4 sm:px-4">
        <p className="font-display text-[0.5rem] tracking-[0.2em] text-dim uppercase">Score</p>
        <p className="font-mono text-xl leading-none text-ink sm:text-2xl">
          {formatScore(telemetry.score)}
        </p>
        <dl className="mt-2 space-y-1 font-mono text-[0.62rem] text-muted sm:text-[0.68rem]">
          <div className="flex items-baseline justify-end gap-2">
            <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Distance</dt>
            <dd className="text-ink">{formatMetres(telemetry.distanceMetres)} m</dd>
          </div>
          <div className="flex items-baseline justify-end gap-2">
            <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Velocity</dt>
            <dd className="text-ink">{telemetry.speedMetresPerSecond} m/s</dd>
          </div>
          <div className="flex items-baseline justify-end gap-2">
            <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Near misses</dt>
            <dd className="text-cyan">{telemetry.nearMisses}</dd>
          </div>
        </dl>
      </div>

      {/* bottom-centre desktop steering hint (touch pads replace it on coarse pointers) */}
      <p className="absolute bottom-4 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-display text-[0.52rem] tracking-[0.22em] text-dim uppercase md:block">
        W A S D / Arrow keys — steer · P — pause
      </p>
    </div>
  );
}
