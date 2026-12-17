"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { StarField } from "@/components/ui/star-field";
import { cn } from "@/lib/utils";
import { useMirrorGateReady } from "@/components/ui/MirrorGate";

const TARGET = "THE OMNIVERSE";
const FRAGMENTS = ["OMNIV...", "O M N I V E R S E", "THE OMNIVERSE", "OMNIVERSΞ", "THΞ OMNIVERSE"] as const;
const GLYPHS = "OMNIVERSETHE#ΔΦΨ0123456789/_\\";
const EVENTS = ["duplicate", "fracture", "wave", "shift", "duplicate", "fracture"] as const;
const DESCRIPTION =
  "“Beyond every universe, beyond every multiverse, lies a structure encompassing everything that has existed, exists, or could ever exist.”";

/**
 * Omniverse arrival hero: reality struggles to render the title, resolves
 * it character by character, then only rarely interferes again. The server
 * render and first client render both show the opening fragment, so there
 * is no hydration mismatch; reduced-motion users get the final heading
 * immediately with no glitch layers or interference events.
 */
export function OmniverseHero() {
  const reduced = useReducedMotion();
  const gateReady = useMirrorGateReady();
  const [display, setDisplay] = useState("OMNIV...");
  const [tick, setTick] = useState(0);
  const [settled, setSettled] = useState(false);
  const [burst, setBurst] = useState(false);
  const [event, setEvent] = useState<string | null>(null);
  const [eventNonce, setEventNonce] = useState(0);
  const eventIndex = useRef(0);

  /* Reduced-motion derives its settled presentation at render time. */
  const shownSettled = settled || reduced === true;
  const shownDisplay = reduced ? TARGET : display;
  const showClones = !shownSettled || burst || event === "duplicate";
  const shifted = event === "shift";
  const words = DESCRIPTION.split(" ");

  /* Character reconstruction: resolved prefix grows, the rest scrambles,
     with brief whole-fragment substitutions along the way (~2.2s). */
  useEffect(() => {
    if (reduced || !gateReady) return;
    let localTick = 0;
    const totalTicks = 26;
    const id = window.setInterval(() => {
      localTick += 1;
      setTick(localTick);
      if (localTick >= totalTicks) {
        window.clearInterval(id);
        setDisplay(TARGET);
        setSettled(true);
        setBurst(false);
        return;
      }
      if (localTick % 7 === 3) {
        setDisplay(FRAGMENTS[localTick % FRAGMENTS.length] ?? TARGET);
      } else {
        const resolved = Math.min(TARGET.length, Math.floor((localTick / totalTicks) * TARGET.length * 1.25));
        let out = "";
        for (let i = 0; i < TARGET.length; i += 1) {
          const ch = TARGET[i]!;
          out += i < resolved || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setDisplay(out);
      }
      setBurst(localTick % 3 !== 1);
    }, 85);
    return () => window.clearInterval(id);
  }, [reduced, gateReady]);

  /* Rare post-settle interference events: one at a time, ~0.65s each,
     spaced 6–12s apart. No continuous full-screen filters. */
  useEffect(() => {
    if (!shownSettled || reduced) return;
    let cancelled = false;
    let first: number | undefined;
    let second: number | undefined;
    const schedule = () => {
      first = window.setTimeout(() => {
        if (cancelled) return;
        const next = EVENTS[eventIndex.current % EVENTS.length] ?? "duplicate";
        eventIndex.current += 1;
        setEvent(next);
        setEventNonce((value) => value + 1);
        if (next === "duplicate") setBurst(true);
        second = window.setTimeout(() => {
          setEvent(null);
          setBurst(false);
          if (!cancelled) schedule();
        }, 650);
      }, 6000 + Math.random() * 6000);
    };
    schedule();
    return () => {
      cancelled = true;
      if (first) window.clearTimeout(first);
      if (second) window.clearTimeout(second);
    };
  }, [shownSettled, reduced]);

  return (
    <section aria-labelledby="omniverse-title" className="relative overflow-hidden border-b border-violet/30">
      {/* Background environment (shifts briefly during displacement events) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 transition-all duration-300"
        style={{
          transform: shifted ? "translate(6px, -4px) scale(1.03)" : "translate(0, 0) scale(1)",
          filter: shifted ? "hue-rotate(16deg)" : "hue-rotate(0deg)",
        }}
      >
        <Image
          src="/images/dimensional-portal.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-50"
        />
        {showClones ? (
          <Image
            src="/images/dimensional-portal.jpg"
            alt=""
            fill
            sizes="100vw"
            className="translate-x-[6px] object-cover opacity-30 saturate-150 mix-blend-screen"
          />
        ) : null}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.72)_0%,rgba(2,3,10,0.55)_45%,rgba(2,3,10,0.98)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_38%,rgba(139,92,246,0.18),transparent_65%)]" />
        <StarField className="absolute inset-0 h-full w-full opacity-60" />
      </div>

      {/* Dimensional fractures */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-300",
          event === "fracture" ? "opacity-80" : "opacity-0",
        )}
      >
        <div className="absolute top-[22%] left-[8%] h-px w-[46%] rotate-[24deg] bg-gradient-to-r from-transparent via-cyan/70 to-transparent" />
        <div className="absolute top-[58%] right-[6%] h-px w-[38%] -rotate-[18deg] bg-gradient-to-r from-transparent via-violet/70 to-transparent" />
        <div className="absolute top-[74%] left-[30%] h-px w-[30%] rotate-[8deg] bg-gradient-to-r from-transparent via-cyan/50 to-transparent" />
      </div>

      {/* Interference wave */}
      {event === "wave" ? (
        <div
          key={eventNonce}
          aria-hidden="true"
          className="animate-omni-wave pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(100deg,transparent,rgba(77,232,255,0.14),rgba(139,92,246,0.18),transparent)] blur-sm"
        />
      ) : null}

      <div className="relative mx-auto flex min-h-[calc(100svh-3.5rem)] max-w-[1440px] flex-col items-center justify-center px-[var(--gutter)] py-24 text-center">
        <p
          className={cn(
            "font-display text-[0.6rem] tracking-[0.4em] text-cyan/80 uppercase transition-all duration-700",
            shownSettled ? "translate-y-0 opacity-100" : "translate-y-1 opacity-40",
          )}
        >
          No coordinates · No known physics
        </p>

        <h1
          id="omniverse-title"
          aria-label="The Omniverse"
          className="relative mt-6 w-full font-display leading-none text-ink uppercase transition-all duration-700"
          style={{
            fontSize: "clamp(1.6rem, 8vw, 7rem)",
            letterSpacing: shownSettled ? "0.08em" : "0.14em",
            textShadow: "0 0 60px rgba(139,92,246,0.45)",
          }}
        >
          <span className="sr-only">THE OMNIVERSE</span>
          <span aria-hidden="true" className="relative inline-block whitespace-nowrap">
            {showClones ? (
              <>
                <span className="absolute inset-0 translate-x-[3px] text-cyan opacity-70 mix-blend-screen">{shownDisplay}</span>
                <span className="absolute inset-0 -translate-x-[3px] text-magenta opacity-60 mix-blend-screen">{shownDisplay}</span>
              </>
            ) : null}
            <span className="relative">
              {shownDisplay.split("").map((ch, i) => {
                const jitter = Math.sin(i * 12.9898 + tick * 78.233) * 43758.5453;
                const frac = jitter - Math.floor(jitter);
                const offset = shownSettled ? 0 : frac * 7 - 3.5;
                return (
                  <span
                    key={i}
                    className="inline-block"
                    style={offset ? { transform: `translateY(${offset.toFixed(2)}px)` } : undefined}
                  >
                    {ch === " " ? String.fromCharCode(160) : ch}
                  </span>
                );
              })}
            </span>
          </span>
        </h1>

        <p
          aria-hidden="true"
          className="mt-4 font-display text-sm text-violet-200 uppercase transition-all delay-200 duration-1000 sm:text-base"
          style={{ letterSpacing: shownSettled ? "0.5em" : "0.85em", opacity: shownSettled ? 1 : 0 }}
        >
          The totality of existence
        </p>
        <p className="sr-only">The totality of existence</p>

        <p className="mt-8 max-w-2xl text-base leading-[1.9] text-ink/85 sm:text-lg">
          {words.map((word, i) => (
            <span key={i}>
              <span
                aria-hidden="true"
                className={cn(
                  "inline-block transition-all duration-500",
                  shownSettled ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
                )}
                style={{
                  transitionDelay: `${250 + i * 55}ms`,
                  filter: shownSettled ? "blur(0px)" : "blur(2px)",
                }}
              >
                {word}
              </span>{" "}
            </span>
          ))}
          <span className="sr-only">{DESCRIPTION}</span>
        </p>

        <div
          className={cn(
            "mt-8 flex flex-wrap items-center justify-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase transition-opacity duration-700",
            shownSettled ? "opacity-100" : "opacity-0",
          )}
          style={{ transitionDelay: "1500ms" }}
        >
          <span className="border border-line-strong bg-void/70 px-2.5 py-1.5 text-muted">
            Archive status: <span className="text-amber-200">Incomplete</span>
          </span>
          <span className="border border-line-strong bg-void/70 px-2.5 py-1.5 text-muted">
            Omniverse mapping: <span className="text-amber-200">Unverified</span>
          </span>
          <span className="border border-line-strong bg-void/70 px-2.5 py-1.5 text-muted">
            Observation status: <span className="text-cyan">Active</span>
          </span>
        </div>

        <p
          className={cn(
            "mt-6 max-w-xl font-mono text-[0.65rem] leading-relaxed text-dim transition-opacity duration-700",
            shownSettled ? "opacity-100" : "opacity-0",
          )}
          style={{ transitionDelay: "1700ms" }}
        >
          NO COORDINATES · NO KNOWN PHYSICS — you have crossed the boundary. The I.E.A. has no record of this
          place. Something has been waiting beyond the archive.
        </p>
      </div>
    </section>
  );
}
