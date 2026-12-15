"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Lock, Power, ShieldAlert, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TravelPortalProps {
  gatewayId: string;
  gatewayName: string;
  status: string;
  originName: string;
  destinationName: string;
  destinationHref: string;
  stability: string;
  risks: string[];
}

const STAGES = [
  "Authenticating recruiter clearance",
  "Aligning threshold geometry",
  "Charging exotic energy field",
  "Negotiating transit window",
];

/**
 * Fictional transit console. This is an in-universe interaction, not a real
 * navigation or scientific simulation.
 */
export function TravelPortal({ gatewayId, gatewayName, status, originName, destinationName, destinationHref, stability, risks }: TravelPortalProps) {
  const [phase, setPhase] = useState<"idle" | "charging" | "ready" | "denied">("idle");
  const [stage, setStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const timers = useRef<number[]>([]);
  const reduced = useReducedMotion();

  const clearTimers = () => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  };

  useEffect(() => clearTimers, []);

  const accessible = status === "OPEN";

  const initiate = () => {
    if (!accessible) {
      setPhase("denied");
      return;
    }
    setPhase("charging");
    setStage(0);
    setProgress(0);
    const duration = reduced ? 400 : 900;
    STAGES.forEach((_, index) => {
      timers.current.push(
        window.setTimeout(() => {
          setStage(index);
          setProgress(Math.round(((index + 1) / STAGES.length) * 100));
        }, index * duration),
      );
    });
    timers.current.push(
      window.setTimeout(() => {
        setPhase("ready");
        setProgress(100);
      }, STAGES.length * duration),
    );
  };

  const cancel = () => {
    clearTimers();
    setPhase("idle");
    setProgress(0);
  };

  return (
    <div className="hud-corners relative border border-line bg-void/70">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Transit console · {gatewayId}</p>
        <span
          className={cn(
            "border px-2 py-0.5 font-display text-[0.52rem] tracking-[0.18em] uppercase",
            accessible ? "border-[#7df3c0]/50 text-[#7df3c0]" : "border-[#ffb37a]/50 text-[#ffb37a]",
          )}
        >
          {status}
        </span>
      </div>

      <div className="p-5">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-3">
          <div className="bg-abyss/80 p-3">
            <p className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Origin</p>
            <p className="mt-1 text-xs text-ink">{originName}</p>
          </div>
          <div className="bg-abyss/80 p-3">
            <p className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Destination</p>
            <p className="mt-1 text-xs text-ink">{destinationName}</p>
          </div>
          <div className="bg-abyss/80 p-3">
            <p className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Stability</p>
            <p className="mt-1 text-xs text-ink">{stability}</p>
          </div>
        </div>

        <div className="mt-5 min-h-[9rem] border border-line bg-black/40 p-4">
          {phase === "idle" ? (
            <div>
              <p className="flex items-center gap-2 text-sm text-ink">
                {accessible ? <Power aria-hidden="true" className="size-4 text-[#7df3c0]" /> : <Lock aria-hidden="true" className="size-4 text-[#ffb37a]" />}
                {accessible ? "Threshold is open for supervised transit." : "Transit is not available at this gateway's current status."}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {accessible
                  ? "The console will run a fictional activation sequence and then hand you the destination record. It does not move you anywhere."
                  : `Access is governed by the gateway's travel status (${status}). The console records the attempt and denies it.`}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {risks.map((risk) => (
                  <span key={risk} className="border border-line px-2 py-0.5 text-[0.6rem] text-muted">
                    {risk}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          {phase === "charging" ? (
            <div>
              <p className="flex items-center gap-2 font-display text-[0.6rem] tracking-[0.2em] uppercase text-cyan">
                <span aria-hidden="true" className="size-1.5 animate-pulse-soft rounded-full bg-cyan" />
                {STAGES[stage]}
              </p>
              <div className="mt-4 h-1.5 w-full bg-line">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan via-violet to-magenta"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="mt-2 text-right font-display text-[0.55rem] text-dim">{progress}%</p>
              <div aria-hidden="true" className="relative mt-4 grid h-20 place-items-center">
                <div className="absolute size-16 rounded-full border border-cyan/50 animate-pulse-soft" />
                <div className="absolute size-10 rounded-full border border-violet/60 border-dashed animate-spin-slow" />
                <div className="size-3 rounded-full bg-cyan shadow-[0_0_24px_#4de8ff]" />
              </div>
              <button type="button" onClick={cancel} className="mt-2 inline-flex items-center gap-1.5 text-[0.65rem] text-muted hover:text-ink">
                <X aria-hidden="true" className="size-3" /> Abort sequence
              </button>
            </div>
          ) : null}

          {phase === "ready" ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="font-display text-[0.6rem] tracking-[0.2em] uppercase text-[#7df3c0]">Transit window confirmed</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Destination lock: <span className="text-ink">{destinationName}</span>. The sequence is complete.
              </p>
              <Link
                href={destinationHref}
                className="group mt-4 inline-flex items-center gap-2 border border-cyan bg-cyan/10 px-4 py-2.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void"
              >
                Enter destination experience
                <ArrowRight aria-hidden="true" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </motion.div>
          ) : null}

          {phase === "denied" ? (
            <div>
              <p className="flex items-center gap-2 font-display text-[0.6rem] tracking-[0.2em] uppercase text-[#ffb37a]">
                <ShieldAlert aria-hidden="true" className="size-4" /> Transit denied
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {gatewayName} is currently {status}. The Directorate has not authorised this route. The attempt has been logged in your explorer record.
              </p>
              <button type="button" onClick={() => setPhase("idle")} className="mt-3 text-[0.65rem] text-cyan underline underline-offset-4">
                Acknowledge
              </button>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={initiate}
          disabled={phase === "charging"}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-cyan px-5 py-3 font-display text-[0.62rem] tracking-[0.22em] uppercase text-cyan transition-all hover:bg-cyan hover:text-void disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <Power aria-hidden="true" className="size-4" />
          Initiate transit
        </button>
        <p className="mt-3 font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
          Fictional transit interface · no real navigation occurs
        </p>
      </div>

      <AnimatePresence />
    </div>
  );
}
