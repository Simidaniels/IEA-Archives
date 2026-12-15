"use client";

import Link from "next/link";
import { AlertTriangle, LogOut, Play, RotateCcw, Rocket } from "lucide-react";
import { GAME_CONFIG } from "@/lib/flight-simulator/game-config";
import { formatMetres, formatScore } from "@/lib/flight-simulator/scoring";
import type { GamePhase, RunResult } from "@/lib/flight-simulator/game-types";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { cn } from "@/lib/utils";

interface GameMenuProps {
  phase: GamePhase;
  result: RunResult | null;
  bestScore: number;
  isNewBest: boolean;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  /** Saved expedition (localStorage) found — offer to resume it. */
  hasSavedExpedition?: boolean;
  onResumeExpedition?: () => void;
  /** Open the galaxy navigation map from the briefing. */
  onOpenMap?: () => void;
}

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2.5 border border-cyan bg-cyan/15 px-7 py-3.5 font-display text-[0.68rem] font-semibold tracking-[0.24em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 border border-line px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan";

function ControlRow({ keys, label }: { keys: string; label: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line/60 py-1.5 last:border-b-0">
      <span className="font-display text-[0.55rem] tracking-[0.16em] text-muted uppercase">{label}</span>
      <kbd className="border border-line bg-void/70 px-2 py-0.5 font-mono text-[0.62rem] text-cyan">{keys}</kbd>
    </div>
  );
}

/** Entry briefing / pause / game-over overlays. Rendered per phase by the shell. */
export function GameMenu({
  phase, result, bestScore, isNewBest, onStart, onResume, onRestart,
  hasSavedExpedition = false, onResumeExpedition, onOpenMap,
}: GameMenuProps) {
  const explorer = useExplorer();
  if (phase === "entry") {
    return (
      <div className="absolute inset-0 z-30 flex items-end overflow-y-auto bg-[linear-gradient(180deg,rgba(1,2,8,0.25)_0%,rgba(1,2,8,0.55)_55%,rgba(1,2,8,0.92)_100%)]">
        <div className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pb-8 pt-24 sm:pb-12">
          <div className="max-w-2xl">
            <p className="eyebrow flex flex-wrap items-center gap-3">
              <Rocket aria-hidden="true" className="size-4" />
              THE WAYFARER
            </p>
            <h1 className="headline mt-3 text-[clamp(2.35rem,11vw,4.5rem)] leading-[1.05] text-ink">
              THE <span className="text-gradient">WAYFARER</span>
            </h1>
            <p className="mt-2 font-display text-[0.6rem] tracking-[0.28em] text-dim uppercase">
              AN I.E.A. INTERDIMENSIONAL EXPEDITION
            </p>
            <p className="mt-4 max-w-xl text-sm leading-[1.85] text-muted sm:text-base">
              The Interdimensional Exploration Agency has cleared you for an expedition into the
              unknown. Pilot <span className="text-ink">{GAME_CONFIG.shipDesignation}</span> —{" "}
              <span className="text-ink">THE WAYFARER</span> — navigate the debris field, reach
              the galaxy, and begin the first interdimensional expedition.
            </p>

            <div className="mt-4 border border-line/60 bg-void/55 px-4 py-3 text-xs">
              <p className="font-display text-[0.52rem] tracking-[0.2em] text-ink uppercase">
                EXPLORER: {explorer.state.name}
              </p>
              <p className="mt-0.5 font-mono text-[0.6rem] tracking-[0.14em] text-muted">
                IDENTIFICATION: {explorer.state.explorerId}
              </p>
              <p className="mt-0.5 font-mono text-[0.6rem] tracking-[0.14em] text-muted">
                VESSEL: {explorer.state.designation}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={onStart} className={primaryButtonClass} autoFocus>
                <Play aria-hidden="true" className="size-4" />
                Begin expedition
              </button>
              <Link href="/" className={secondaryButtonClass}>
                <LogOut aria-hidden="true" className="size-3.5" />
                Exit simulator
              </Link>
              {hasSavedExpedition && onResumeExpedition ? (
                <button type="button" onClick={onResumeExpedition} className={secondaryButtonClass}>
                  Resume expedition
                </button>
              ) : null}
              {onOpenMap ? (
                <button type="button" onClick={onOpenMap} className={secondaryButtonClass}>
                  Open galaxy map
                </button>
              ) : null}
              {bestScore > 0 ? (
                <span className="font-display text-[0.58rem] tracking-[0.2em] text-dim uppercase">
                  Best · {formatScore(bestScore)}
                </span>
              ) : null}
            </div>

            <div className="mt-6 hidden max-w-sm border border-line bg-void/55 p-4 backdrop-blur-md [@media(pointer:fine)]:block">
              <p className="mb-2 font-display text-[0.52rem] tracking-[0.22em] text-cyan uppercase">
                Helm controls
              </p>
              <ControlRow keys="W / S" label="Forward / reverse" />
              <ControlRow keys="A / D" label="Yaw left / right" />
              <ControlRow keys="↑ / ↓" label="Pitch" />
              <ControlRow keys="Q / E" label="Roll" />
              <ControlRow keys="Space" label="Boost" />
              <ControlRow keys="Mouse drag" label="Free look / orbit" />
              <ControlRow keys="C" label="Reset camera" />
              <ControlRow keys="P / Esc" label="Pause / map" />
              <ControlRow keys="Enter" label="Start / resume" />
            </div>
            <p className="mt-6 font-display text-[0.55rem] tracking-[0.2em] text-dim uppercase [@media(pointer:fine)]:hidden">
              Use the on-screen helm pads to steer
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "paused") {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center bg-void/60 p-4 backdrop-blur-[3px]">
        <div className="hud-corners w-full max-w-sm border border-line bg-abyss/90 p-6 text-center sm:p-8" role="dialog" aria-modal="true" aria-labelledby="paused-title">
          <p className="eyebrow justify-center">Flight hold</p>
          <h2 id="paused-title" className="headline mt-3 text-3xl text-ink">
            Paused
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {GAME_CONFIG.shipDesignation} is holding station. The debris field is not.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button type="button" onClick={onResume} className={cn(primaryButtonClass, "w-full")} autoFocus>
              <Play aria-hidden="true" className="size-4" />
              Resume flight
            </button>
            <button type="button" onClick={onRestart} className={cn(secondaryButtonClass, "w-full")}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Restart run
            </button>
            <Link href="/" className={cn(secondaryButtonClass, "w-full")}>
              <LogOut aria-hidden="true" className="size-4" />
              Exit simulator
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "gameover") {
    return (
      <div className="absolute inset-0 z-30 flex items-center justify-center p-4">
        <div className="hud-corners w-full max-w-md border border-line bg-abyss/90 p-6 backdrop-blur-md sm:p-8" role="dialog" aria-modal="true" aria-labelledby="gameover-title">
          <p className="flex items-center gap-2 font-display text-[0.58rem] tracking-[0.24em] text-magenta uppercase">
            <AlertTriangle aria-hidden="true" className="size-4" />
            Hull breach · {GAME_CONFIG.shipDesignation}
          </p>
          <h2 id="gameover-title" className="headline mt-3 text-4xl text-ink">
            Signal lost
          </h2>
          {result ? (
            <>
              <dl className="mt-6 grid grid-cols-3 gap-px border border-line bg-line text-center">
                <div className="bg-void/70 px-2 py-3">
                  <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Score</dt>
                  <dd className="mt-1 font-mono text-lg text-ink">{formatScore(result.score)}</dd>
                </div>
                <div className="bg-void/70 px-2 py-3">
                  <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Distance</dt>
                  <dd className="mt-1 font-mono text-lg text-ink">{formatMetres(result.distanceMetres)} m</dd>
                </div>
                <div className="bg-void/70 px-2 py-3">
                  <dt className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Near misses</dt>
                  <dd className="mt-1 font-mono text-lg text-cyan">{result.nearMisses}</dd>
                </div>
              </dl>
              <p className="mt-3 text-center font-display text-[0.55rem] tracking-[0.2em] text-dim uppercase">
                {isNewBest
                  ? "New local best score"
                  : bestScore > 0
                    ? `Local best · ${formatScore(bestScore)}`
                    : "No local best recorded yet"}
              </p>
            </>
          ) : null}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button type="button" onClick={onRestart} className={cn(primaryButtonClass, "flex-1")} autoFocus>
              <RotateCcw aria-hidden="true" className="size-4" />
              Restart flight
            </button>
            <Link href="/" className={cn(secondaryButtonClass, "flex-1")}>
              <LogOut aria-hidden="true" className="size-4" />
              Exit simulator
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
