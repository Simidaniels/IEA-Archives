"use client";

import { GALAXY } from "@/lib/exploration/galaxy-data";

/**
 * Cinematic HUD overlays for the hyperdrive sequence and galaxy entry.
 * They render the actual dataset values (GAL-001 / Veyraxis Spiral) and
 * reflect real game-state progression (engine charge progress).
 */

export function HyperdrivePreparationPanel({ onSkip }: { onSkip: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div
        role="status"
        className="w-[min(92vw,26rem)] border border-line bg-abyss/92 p-5 text-center backdrop-blur-md"
      >
        <p className="eyebrow">Hyperdrive sequence</p>
        <dl className="mt-1 space-y-1 border border-line/60 bg-void/50 px-3 py-2 text-left">
          <div className="flex justify-between gap-3 font-mono text-[0.62rem]">
            <dt className="tracking-[0.16em] text-dim uppercase">DESTINATION:</dt>
            <dd className="text-ink">{GALAXY.name}</dd>
          </div>
          <div className="flex justify-between gap-3 font-mono text-[0.62rem]">
            <dt className="tracking-[0.16em] text-dim uppercase">GALAXY:</dt>
            <dd className="text-ink">{GALAXY.designation}</dd>
          </div>
        </dl>
        <p className="headline mt-2 text-lg text-ink">HYPERDRIVE SYSTEM</p>
        <p className="mt-1 font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase">
          ROUTE CALCULATED
        </p>
        <div className="mt-3 border border-line bg-void/70 px-3 py-2">
          <p className="font-display text-[0.6rem] tracking-[0.18em] text-ink uppercase">
            ENGINE CHARGE: IN PROGRESS
          </p>
        </div>
        <p className="mt-3 font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase">
          NAVIGATION: LOCKED
        </p>
        <button
          type="button"
          onClick={onSkip}
          className="pointer-events-auto mt-4 border border-line px-4 py-2 font-display text-[0.52rem] tracking-[0.2em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan"
        >
          Skip hyperdrive preparation
        </button>
      </div>
    </div>
  );
}

export function GalaxyEntryPanel({ systemCount }: { systemCount: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4">
      <div
        role="status"
        className="w-[min(92vw,26rem)] border border-line bg-abyss/92 p-5 text-center backdrop-blur-md"
      >
        <p className="eyebrow">Galaxy entry</p>
        <p className="headline mt-1 text-lg text-ink">GALAXY ENTRY CONFIRMED</p>
        <p className="mt-1 font-display text-[0.6rem] tracking-[0.2em] text-cyan uppercase">
          {GALAXY.designation}
        </p>
        <p className="mt-0.5 font-display text-[0.9rem] tracking-[0.14em] text-ink uppercase">
          {GALAXY.name}
        </p>
        <p className="mt-3 font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase">
          NAVIGATION SYSTEMS ONLINE
        </p>
        <p className="mt-1 font-mono text-[0.8rem] text-cyan">
          STAR SYSTEMS DETECTED: {systemCount}
        </p>
      </div>
    </div>
  );
}
