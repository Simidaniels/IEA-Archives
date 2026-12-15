"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, Lock, RotateCcw, Sparkles } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import {
  GATEWAY_DISCOVERIES,
  TRAVEL_STAGES,
  compatibilityFor,
  outcomeFor,
  type TravelFinding,
} from "@/lib/travel";
import { cn } from "@/lib/utils";

export interface TravelUniverse {
  id: string;
  slug: string;
  name: string;
  summary: string;
  classification: string;
  status: string;
  threat: string;
  coordinates: string;
}

export interface TravelGateway {
  id: string;
  slug: string;
  name: string;
  originUniverseId: string;
  destinationUniverseId: string;
  originName: string;
  destinationName: string;
  stability: string;
  travelStatus: string;
  energyClass: string;
  classification: string;
  status: string;
  summary: string;
  risks: string[];
}

export interface TravelVesselOption {
  id: string;
  name: string;
  shipClass: string;
  compatibility: string | null;
  limitations: string[] | null;
}

interface TravelSimulatorProps {
  universes: TravelUniverse[];
  galaxiesByUniverse: Record<string, { id: string; name: string; slug: string }[]>;
  gateways: TravelGateway[];
  vessels: TravelVesselOption[];
  discoveries: { id: string; name: string; clue: string }[];
  findingRecords: Record<string, { name: string; href: string }>;
}

type Phase = "config" | "running" | "arrived";
const STAGE_MS = 1150;

const selectClass =
  "w-full border border-line bg-void/70 px-3 py-2.5 text-sm text-ink focus:border-cyan focus:outline-none disabled:opacity-50";
const labelClass = "font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80";

export function TravelSimulator({
  universes,
  galaxiesByUniverse,
  gateways,
  vessels,
  discoveries,
  findingRecords,
}: TravelSimulatorProps) {
  const reduced = useReducedMotion();
  const { unlock } = useExplorer();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [originId, setOriginId] = useState(universes[0]?.id ?? "");
  const [galaxyId, setGalaxyId] = useState("");
  const [destId, setDestId] = useState("");
  const [gatewayId, setGatewayId] = useState("");
  const [vesselId, setVesselId] = useState("");
  const [phase, setPhase] = useState<Phase>("config");
  const [stageIndex, setStageIndex] = useState(0);
  const [logLines, setLogLines] = useState<string[]>([]);
  const [finding, setFinding] = useState<TravelFinding | null>(null);
  const [unlockedDiscovery, setUnlockedDiscovery] = useState<string | null>(null);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => clearTimeout(timer));
  }, []);

  const originGalaxies = galaxiesByUniverse[originId] ?? [];
  const reachableDests = useMemo(
    () => Array.from(new Set(gateways.filter((g) => g.originUniverseId === originId).map((g) => g.destinationUniverseId))),
    [gateways, originId],
  );
  const gatewayOptions = useMemo(
    () => gateways.filter((g) => g.originUniverseId === originId && g.destinationUniverseId === destId),
    [gateways, originId, destId],
  );
  const gateway = gateways.find((g) => g.id === gatewayId) ?? null;
  const destination = universes.find((u) => u.id === destId) ?? null;
  const origin = universes.find((u) => u.id === originId) ?? null;
  const vessel = vessels.find((v) => v.id === vesselId) ?? null;
  const compatibility = vessel
    ? compatibilityFor(vessel.shipClass, vessel.compatibility, vessel.limitations)
    : { status: "CLEARED" as const, note: "No vessel assigned — agency escort profile (standard gateway protocol)." };
  const blocked = compatibility.status === "BLOCKED";
  const canInitiate = Boolean(origin && destination && gateway && galaxyId && !blocked && phase === "config");

  const clearTimers = () => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];
  };

  const complete = (routeKey: string, gatewayKey: string) => {
    setLogLines(TRAVEL_STAGES.flatMap((stage) => [...stage.lines]));
    setStageIndex(TRAVEL_STAGES.length - 1);
    setFinding(outcomeFor(routeKey));
    const discoveryId = GATEWAY_DISCOVERIES[gatewayKey];
    if (discoveryId) {
      unlock(discoveryId);
      setUnlockedDiscovery(discoveryId);
    }
    setPhase("arrived");
  };

  const initiate = () => {
    if (!canInitiate || !gateway) return;
    clearTimers();
    setFinding(null);
    setUnlockedDiscovery(null);
    const routeKey = `${originId}>${destId}>${gateway.id}>${vesselId || "escort"}`;

    if (reduced) {
      complete(routeKey, gateway.id);
      return;
    }

    setPhase("running");
    setStageIndex(0);
    setLogLines([...TRAVEL_STAGES[0].lines]);

    TRAVEL_STAGES.forEach((stage, index) => {
      if (index === 0) return;
      const timer = setTimeout(() => {
        setStageIndex(index);
        setLogLines((previous) => [...previous, ...stage.lines]);
        if (index === TRAVEL_STAGES.length - 1) {
          setFinding(outcomeFor(routeKey));
          const discoveryId = GATEWAY_DISCOVERIES[gateway.id];
          if (discoveryId) {
            unlock(discoveryId);
            setUnlockedDiscovery(discoveryId);
          }
          setPhase("arrived");
        }
      }, STAGE_MS * index);
      timers.current.push(timer);
    });
  };

  const reset = () => {
    clearTimers();
    setPhase("config");
    setStageIndex(0);
    setLogLines([]);
    setFinding(null);
    setUnlockedDiscovery(null);
  };

  const unlockedInfo = unlockedDiscovery ? discoveries.find((d) => d.id === unlockedDiscovery) : null;
  const findingRecord = finding?.recordId ? findingRecords[finding.recordId] : undefined;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
      {/* Configuration */}
      <div className="border border-line bg-abyss/60 p-5">
        <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
          <Compass aria-hidden="true" className="size-3.5" />
          Jump configuration
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Departure universe</span>
            <select
              className={selectClass}
              value={originId}
              disabled={phase !== "config"}
              onChange={(event) => {
                setOriginId(event.target.value);
                setGalaxyId("");
                setDestId("");
                setGatewayId("");
              }}
            >
              {universes.map((universe) => (
                <option key={universe.id} value={universe.id}>
                  {universe.name} ({universe.id})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Departure galaxy</span>
            <select
              className={selectClass}
              value={galaxyId}
              disabled={phase !== "config" || originGalaxies.length === 0}
              onChange={(event) => setGalaxyId(event.target.value)}
            >
              <option value="">{originGalaxies.length === 0 ? "No catalogued galaxies" : "Select galaxy…"}</option>
              {originGalaxies.map((galaxy) => (
                <option key={galaxy.id} value={galaxy.id}>
                  {galaxy.name} ({galaxy.id})
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Destination universe</span>
            <select
              className={selectClass}
              value={destId}
              disabled={phase !== "config"}
              onChange={(event) => {
                setDestId(event.target.value);
                setGatewayId("");
              }}
            >
              <option value="">Select destination…</option>
              {universes.map((universe) => (
                <option key={universe.id} value={universe.id} disabled={universe.id === originId}>
                  {universe.name} ({universe.id})
                  {reachableDests.includes(universe.id) ? "" : " — no direct gateway"}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Gateway</span>
            <select
              className={selectClass}
              value={gatewayId}
              disabled={phase !== "config" || gatewayOptions.length === 0}
              onChange={(event) => setGatewayId(event.target.value)}
            >
              <option value="">
                {destId && gatewayOptions.length === 0 ? "No direct gateway on this route" : "Select gateway…"}
              </option>
              {gatewayOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} ({option.id}) — {option.travelStatus}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className={labelClass}>Vessel (compatibility checked)</span>
            <select
              className={selectClass}
              value={vesselId}
              disabled={phase !== "config"}
              onChange={(event) => setVesselId(event.target.value)}
            >
              <option value="">Agency escort profile (unassigned)</option>
              {vessels.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} ({option.id}) — {option.shipClass}
                </option>
              ))}
            </select>
          </label>
        </div>

        {destId && gatewayOptions.length === 0 ? (
          <p className="mt-4 border border-magenta/40 bg-magenta/5 p-3 text-xs leading-relaxed text-muted">
            No direct gateway connects {origin?.name} to {destination?.name}. Direct destinations from{" "}
            {origin?.name}:{" "}
            {reachableDests
              .map((id) => universes.find((u) => u.id === id)?.name ?? id)
              .join(" · ") || "none catalogued"}
            .
          </p>
        ) : null}

        <p
          className={cn(
            "mt-4 border p-3 text-xs leading-relaxed",
            blocked
              ? "border-magenta/50 bg-magenta/10 text-ink"
              : compatibility.status === "ADVISORY"
                ? "border-violet/50 bg-violet/10 text-muted"
                : "border-line text-muted",
          )}
          role="status"
        >
          <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase">
            Compatibility: {compatibility.status}
          </span>
          <br />
          {compatibility.note}
        </p>

        {phase === "config" ? (
          <button
            type="button"
            onClick={initiate}
            disabled={!canInitiate}
            className="mt-5 inline-flex items-center gap-2 border border-cyan bg-cyan/10 px-5 py-3 font-display text-[0.65rem] tracking-[0.22em] uppercase text-cyan transition-all enabled:hover:bg-cyan enabled:hover:text-void disabled:cursor-not-allowed disabled:opacity-40"
          >
            Initiate dimensional jump
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="mt-5 inline-flex items-center gap-2 border border-line-strong px-5 py-3 font-display text-[0.65rem] tracking-[0.22em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            New jump configuration
          </button>
        )}
      </div>

      {/* Diagnostics + sequence */}
      <div className="space-y-5">
        <div className="border border-line bg-abyss/60 p-5">
          <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">Gateway diagnostics</p>
          {gateway ? (
            <>
              <h2 className="mt-2 font-display text-xl text-ink">
                {gateway.name} <span className="text-sm text-dim">({gateway.id})</span>
              </h2>
              <p className="mt-1 text-xs text-muted">
                {gateway.originName} → {gateway.destinationName} · {gateway.classification}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line text-xs">
                {[
                  ["Stability", gateway.stability],
                  ["Travel status", gateway.travelStatus],
                  ["Energy class", gateway.energyClass],
                  ["Record status", gateway.status],
                ].map(([label, value]) => (
                  <div key={label} className="bg-void/70 p-3">
                    <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                    <dd className="mt-1 leading-relaxed text-ink/90">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-muted">{gateway.summary}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-magenta/80">
                  Known hazards:{" "}
                </span>
                {gateway.risks.join(" · ")}
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Select a gateway to load its diagnostics — stability, energy class, travel status and known
              hazards are read from the gateway registry record.
            </p>
          )}
        </div>

        {phase !== "config" ? (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="border border-cyan/40 bg-void/70 p-5"
            aria-live="polite"
          >
            <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan">
              {TRAVEL_STAGES[stageIndex]?.label ?? "Dimensional Transit"}
            </p>
            <div className="mt-3 h-1.5 bg-line" aria-hidden="true">
              <div
                className="h-full bg-cyan transition-all duration-500"
                style={{ width: `${((stageIndex + 1) / TRAVEL_STAGES.length) * 100}%` }}
              />
            </div>
            <ul className="mt-4 space-y-2 font-mono text-[0.7rem] leading-relaxed text-muted">
              {logLines.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden="true" className="text-cyan/70">&gt;</span>
                  <span>{line}</span>
                </li>
              ))}
              {phase === "running" ? <li className="animate-pulse-soft text-cyan/80">▮</li> : null}
            </ul>

            {phase === "arrived" && destination ? (
              <div className="mt-5 border-t border-line pt-4">
                <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
                  Arrival — {destination.name}
                </p>
                <p className="mt-2 text-sm leading-[1.9] text-muted">{destination.summary}</p>
                <p className="mt-2 text-xs text-dim">
                  Coordinates {destination.coordinates} · Threat {destination.threat} · {destination.classification}
                </p>
                {finding ? (
                  <div className="mt-4 border border-violet/40 bg-violet/5 p-4">
                    <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.2em] uppercase text-violet">
                      <Sparkles aria-hidden="true" className="size-3.5" />
                      Transit finding — {finding.title}
                    </p>
                    <p className="mt-2 text-sm leading-[1.9] text-ink/90">{finding.text}</p>
                    {findingRecord ? (
                      <Link
                        href={findingRecord.href}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs text-cyan underline underline-offset-4 hover:text-ink"
                      >
                        Cross-reference: {findingRecord.name}
                        <ArrowRight aria-hidden="true" className="size-3.5" />
                      </Link>
                    ) : null}
                  </div>
                ) : null}
                {unlockedInfo ? (
                  <p className="mt-4 flex items-start gap-2 border border-cyan/40 bg-cyan/5 p-3 text-xs leading-relaxed text-ink">
                    <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cyan" />
                    <span>
                      <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan">
                        Discovery logged — {unlockedInfo.name}
                      </span>
                      <br />
                      <span className="text-muted">{unlockedInfo.clue}</span>
                    </span>
                  </p>
                ) : (
                  <p className="mt-4 flex items-center gap-2 text-xs text-dim">
                    <Lock aria-hidden="true" className="size-3.5" />
                    No gated discovery on this route. The finding above is filed to your transit record.
                  </p>
                )}
              </div>
            ) : null}
          </motion.div>
        ) : (
          <div className="border border-dashed border-line p-5 text-sm leading-relaxed text-muted">
            The jump sequence runs five stages — pre-departure checks, gateway preparation, activation,
            dimensional transit and arrival — with live diagnostics at each step. Outcomes are
            deterministic for a given route and vessel, and gated discoveries persist in your explorer
            record.
          </div>
        )}
      </div>
    </div>
  );
}
