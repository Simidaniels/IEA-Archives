"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ClipboardList, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PlanVessel {
  id: string;
  name: string;
  shipClass: string;
  status: string;
  classification: string;
}

export interface PlanDestination {
  id: string;
  name: string;
  threat: string;
  status: string;
  sealed: boolean;
}

export interface PlanCrew {
  id: string;
  name: string;
  position: string;
}

interface SavedPlan {
  id: string;
  name: string;
  vessel: string;
  destination: string;
  objective: string;
  duration: number;
  crew: string[];
  supplies: number;
  score: number;
  risk: string;
  saved: string;
}

const STORAGE_KEY = "iea-expedition-plans-v1";

const OBJECTIVES = [
  "Threshold survey",
  "Signal verification",
  "Search and recovery",
  "Diplomatic contact",
  "Anomaly containment",
  "Infrastructure inspection",
] as const;

function isSavedPlan(value: unknown): value is SavedPlan {
  if (!value || typeof value !== "object") return false;
  const plan = value as Partial<SavedPlan>;
  return (
    typeof plan.id === "string" &&
    typeof plan.name === "string" &&
    typeof plan.vessel === "string" &&
    typeof plan.destination === "string" &&
    typeof plan.objective === "string" &&
    typeof plan.duration === "number" &&
    Array.isArray(plan.crew) &&
    plan.crew.every((id) => typeof id === "string") &&
    typeof plan.supplies === "number" &&
    typeof plan.score === "number" &&
    typeof plan.risk === "string" &&
    typeof plan.saved === "string"
  );
}

function parsePlans(raw: string): SavedPlan[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isSavedPlan) : [];
  } catch {
    return [];
  }
}

function readiness(input: {
  vessel?: PlanVessel;
  destination?: PlanDestination;
  crew: string[];
  duration: number;
  supplies: number;
}): { score: number; risk: "LOW" | "MODERATE" | "HIGH" | "SEVERE"; notes: string[] } {
  const notes: string[] = [];
  let score = 55;

  if (!input.vessel) notes.push("No vessel assigned.");
  else {
    if (input.vessel.status.startsWith("ACTIVE")) score += 15;
    else {
      score -= 18;
      notes.push(`Vessel status is ${input.vessel.status}.`);
    }
    if (input.vessel.shipClass.includes("RECON")) {
      score += 5;
      notes.push("Reconnaissance hull: reduced survey capacity.");
    }
    if (input.vessel.shipClass.includes("EXPLORATION") || input.vessel.shipClass.includes("CARRIER")) score += 8;
  }

  if (!input.destination) notes.push("No destination selected.");
  else {
    if (input.destination.sealed) {
      score -= 40;
      notes.push("Destination is sealed by Directorate order. Planning is archival only.");
    }
    if (input.destination.threat === "SEVERE") {
      score -= 22;
      notes.push("Destination threat rated SEVERE.");
    } else if (input.destination.threat === "HIGH") {
      score -= 12;
      notes.push("Destination threat rated HIGH.");
    } else if (input.destination.threat === "MODERATE") {
      score -= 4;
    }
    if (input.destination.status === "QUARANTINED") {
      score -= 8;
      notes.push("Destination is under quarantine.");
    }
  }

  if (input.crew.length === 0) notes.push("No crew assigned.");
  else if (input.crew.length < 2) {
    score -= 8;
    notes.push("Minimum safe crew is two.");
  } else score += Math.min(14, input.crew.length * 4);

  if (input.duration > 24) {
    score -= 12;
    notes.push("Duration exceeds the standard resupply window.");
  } else if (input.duration > 14) score -= 4;

  if (input.supplies <= 2) {
    score -= 14;
    notes.push("Supply margin is below the recommended reserve.");
  } else if (input.supplies >= 4) score += 6;

  const clamped = Math.max(5, Math.min(98, score));
  const risk = clamped >= 78 ? "LOW" : clamped >= 58 ? "MODERATE" : clamped >= 38 ? "HIGH" : "SEVERE";
  if (notes.length === 0) notes.push("All standard planning checks pass.");
  return { score: clamped, risk, notes };
}

const RISK_TONE: Record<string, string> = {
  LOW: "text-cyan",
  MODERATE: "text-violet",
  HIGH: "text-magenta",
  SEVERE: "text-magenta",
};

export function ExpeditionPlanner({
  vessels,
  destinations,
  crew,
}: {
  vessels: PlanVessel[];
  destinations: PlanDestination[];
  crew: PlanCrew[];
}) {
  const [name, setName] = useState("");
  const [vesselId, setVesselId] = useState(vessels[0]?.id ?? "");
  const [destinationId, setDestinationId] = useState(destinations[0]?.id ?? "");
  const [objective, setObjective] = useState<string>(OBJECTIVES[0]);
  const [duration, setDuration] = useState(12);
  const [supplies, setSupplies] = useState(3);
  const [crewIds, setCrewIds] = useState<string[]>([]);
  const [saved, setSaved] = useState<SavedPlan[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    // Local plans can only be read after mount; the server renders an empty list.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(raw ? parsePlans(raw) : []);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved, hydrated]);

  const vessel = vessels.find((candidate) => candidate.id === vesselId);
  const destination = destinations.find((candidate) => candidate.id === destinationId);
  const assessment = useMemo(
    () => readiness({ vessel, destination, crew: crewIds, duration, supplies }),
    [vessel, destination, crewIds, duration, supplies],
  );

  const toggleCrew = (id: string) => {
    setCrewIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 4) {
        setNotice("A standard planning team is capped at four for this simulation.");
        return current;
      }
      return [...current, id];
    });
  };

  const savePlan = () => {
    const label = name.trim() || `${objective} - ${destination?.name ?? "Unassigned"}`;
    const plan: SavedPlan = {
      id: `PLAN-${Date.now().toString(36).toUpperCase()}`,
      name: label,
      vessel: vessel?.name ?? vesselId,
      destination: destination?.name ?? destinationId,
      objective,
      duration,
      crew: crewIds.map((id) => crew.find((member) => member.id === id)?.name ?? id),
      supplies,
      score: assessment.score,
      risk: assessment.risk,
      saved: new Date().toISOString().slice(0, 10),
    };
    setSaved((current) => [plan, ...current].slice(0, 12));
    setNotice(`Plan ${plan.id} filed locally. No dispatch occurred.`);
  };

  const removePlan = (id: string) => {
    setSaved((current) => current.filter((plan) => plan.id !== id));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <div>
        <div className="grid gap-4 border border-line bg-abyss/60 p-5 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Plan name</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Quiet Survey 13"
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-3 text-sm text-ink placeholder:text-dim focus:border-cyan focus:outline-none"
            />
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Vessel</span>
            <select
              value={vesselId}
              onChange={(event) => setVesselId(event.target.value)}
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-2 text-sm text-ink focus:border-cyan focus:outline-none"
            >
              {vessels.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.shipClass})
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Destination</span>
            <select
              value={destinationId}
              onChange={(event) => setDestinationId(event.target.value)}
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-2 text-sm text-ink focus:border-cyan focus:outline-none"
            >
              {destinations.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.threat}){item.sealed ? " / SEALED" : ""}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Objective</span>
            <select
              value={objective}
              onChange={(event) => setObjective(event.target.value)}
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-2 text-sm text-ink focus:border-cyan focus:outline-none"
            >
              {OBJECTIVES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">
              Duration: {duration} cycles
            </span>
            <input
              type="range"
              min={3}
              max={30}
              value={duration}
              onChange={(event) => setDuration(Number(event.target.value))}
              className="mt-3 w-full accent-cyan"
            />
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Supply level</span>
            <select
              value={supplies}
              onChange={(event) => setSupplies(Number(event.target.value))}
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-2 text-sm text-ink focus:border-cyan focus:outline-none"
            >
              <option value={1}>1 - emergency minimum</option>
              <option value={2}>2 - short</option>
              <option value={3}>3 - standard</option>
              <option value={4}>4 - extended</option>
              <option value={5}>5 - full reserve</option>
            </select>
          </label>

          <fieldset className="sm:col-span-2">
            <legend className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">
              Crew (max 4)
            </legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {crew.map((member) => {
                const selected = crewIds.includes(member.id);
                return (
                  <label
                    key={member.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-2 border px-3 py-2 text-xs transition-colors",
                      selected ? "border-cyan/50 bg-cyan/5 text-ink" : "border-line text-muted hover:border-line-strong",
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleCrew(member.id)}
                      className="mt-0.5 accent-cyan"
                    />
                    <span>
                      <span className="block text-ink">{member.name}</span>
                      <span className="block text-[0.6rem] uppercase tracking-[0.12em] text-dim">{member.position}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <button
              type="button"
              onClick={savePlan}
              className="inline-flex items-center gap-2 border border-cyan bg-cyan/10 px-4 py-2.5 font-display text-[0.58rem] tracking-[0.18em] uppercase text-cyan transition-colors hover:bg-cyan/20"
            >
              <Plus aria-hidden="true" className="size-3.5" />
              File plan locally
            </button>
            <p className="text-[0.62rem] leading-relaxed text-dim">
              Saved to this browser only. Filing a plan does not schedule or launch anything.
            </p>
          </div>
        </div>

        {notice ? (
          <p aria-live="polite" className="mt-3 border border-line bg-void/50 px-4 py-2 text-xs text-muted">
            {notice}
          </p>
        ) : null}

        <section aria-labelledby="saved-title" className="mt-8 border border-line">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-abyss/70 px-4 py-3">
            <h2 id="saved-title" className="inline-flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
              <ClipboardList aria-hidden="true" className="size-3.5" />
              Filed plans
            </h2>
            <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
              {hydrated ? `${saved.length} stored locally` : "reading local storage"}
            </span>
          </div>
          {saved.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-muted">
              No plans filed. Build one above; it will persist in this browser.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {saved.map((plan) => (
                <li key={plan.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
                      {plan.id} - {plan.saved}
                    </p>
                    <p className="mt-1 text-sm text-ink">{plan.name}</p>
                    <p className="mt-1 text-[0.62rem] uppercase tracking-[0.1em] text-dim">
                      {plan.vessel} - {plan.destination} - {plan.crew.length} crew - {plan.score}% ready -{" "}
                      <span className={RISK_TONE[plan.risk]}>{plan.risk}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePlan(plan.id)}
                    aria-label={`Delete plan ${plan.name}`}
                    className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 font-display text-[0.5rem] tracking-[0.14em] uppercase text-dim transition-colors hover:border-magenta/50 hover:text-magenta"
                  >
                    <Trash2 aria-hidden="true" className="size-3" />
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
        <div className="border border-line bg-abyss/70 p-5">
          <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Readiness assessment</p>
          <div className="mt-4 flex items-end gap-3">
            <p className="font-display text-5xl text-ink">{assessment.score}</p>
            <p className="pb-1 font-display text-[0.55rem] tracking-[0.18em] uppercase text-dim">/ 100</p>
          </div>
          <div className="mt-3 h-1.5 bg-line" aria-hidden="true">
            <div
              className={cn(
                "h-full",
                assessment.risk === "LOW"
                  ? "bg-cyan"
                  : assessment.risk === "MODERATE"
                    ? "bg-violet"
                    : "bg-magenta",
              )}
              style={{ width: `${assessment.score}%` }}
            />
          </div>
          <p className={cn("mt-3 inline-flex items-center gap-2 font-display text-[0.58rem] tracking-[0.2em] uppercase", RISK_TONE[assessment.risk])}>
            {assessment.risk === "LOW" ? (
              <CheckCircle2 aria-hidden="true" className="size-3.5" />
            ) : (
              <AlertTriangle aria-hidden="true" className="size-3.5" />
            )}
            Overall risk: {assessment.risk}
          </p>
          <ul className="mt-4 space-y-2">
            {assessment.notes.map((note) => (
              <li key={note} className="flex gap-2 text-xs leading-relaxed text-muted">
                <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-cyan/70" />
                {note}
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-line p-5">
          <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Mission summary</p>
          <dl className="mt-3 space-y-2 text-xs">
            {[
              ["Vessel", vessel?.name ?? "Unassigned"],
              ["Destination", destination?.name ?? "Unassigned"],
              ["Objective", objective],
              ["Duration", `${duration} cycles`],
              ["Supplies", `${supplies} / 5`],
              ["Crew", crewIds.length > 0 ? crewIds.map((id) => crew.find((member) => member.id === id)?.name ?? id).join(", ") : "None assigned"],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3 border-b border-line pb-1.5">
                <dt className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                <dd className="text-right text-ink">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="border-l border-magenta/40 pl-4 font-display text-[0.52rem] leading-relaxed tracking-[0.14em] uppercase text-dim">
          Expedition planning simulation. No dispatch, no reservation, no backend. All vessels,
          destinations and crew are fictional archive records.
        </p>
      </aside>
    </div>
  );
}
