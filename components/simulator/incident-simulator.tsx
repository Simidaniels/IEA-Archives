"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Play, RotateCcw, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SimUniverse {
  id: string;
  name: string;
  threat: string;
  status: string;
}

const SCENARIOS = [
  "THRESHOLD BREACH",
  "SIGNAL SURGE",
  "MANIFEST ERROR",
  "CONTAINMENT FAILURE",
  "FIRST CONTACT",
  "TEMPORAL DRIFT",
] as const;

const RESPONSES = [
  "Observe and record",
  "Contain the site",
  "Evacuate locally",
  "Open negotiation",
  "Seal the threshold",
] as const;

const RESPONSE_BIAS: Record<(typeof RESPONSES)[number], number> = {
  "Observe and record": 4,
  "Contain the site": -6,
  "Evacuate locally": -10,
  "Open negotiation": -14,
  "Seal the threshold": 8,
};

const THREAT_WEIGHT: Record<string, number> = {
  MINIMAL: 2,
  LOW: 6,
  MODERATE: 12,
  HIGH: 20,
  SEVERE: 30,
  UNKNOWN: 16,
};

function hash(seed: string): number {
  let value = 0;
  for (const character of seed) value = (value * 31 + character.charCodeAt(0)) % 100003;
  return value;
}

interface Result {
  score: number;
  rating: string;
  summary: string;
  log: string[];
  recommendation: string;
}

function simulate(
  scenario: string,
  universe: SimUniverse,
  severity: number,
  response: string,
  run: number,
): Result {
  const seed = hash(`${scenario}|${universe.id}|${severity}|${response}|${run}`);
  const jitter = (seed % 15) - 7;
  const bias = RESPONSE_BIAS[response as (typeof RESPONSES)[number]] ?? 0;
  const score = Math.max(
    2,
    Math.min(
      99,
      severity * 13 + (THREAT_WEIGHT[universe.threat] ?? 12) + bias + jitter + 18,
    ),
  );

  const rating = score >= 82 ? "CATASTROPHIC" : score >= 64 ? "SEVERE" : score >= 44 ? "ELEVATED" : score >= 26 ? "CONTAINED" : "NOMINAL";

  const openings: Record<string, string> = {
    "THRESHOLD BREACH": `The threshold at ${universe.name} destabilises outside its rated envelope.`,
    "SIGNAL SURGE": `A repeating signal from ${universe.name} increases in amplitude and changes structure.`,
    "MANIFEST ERROR": `Personnel counts at ${universe.name} disagree across three independent systems.`,
    "CONTAINMENT FAILURE": `A containment field at ${universe.name} loses coherence in two sectors.`,
    "FIRST CONTACT": `An unclassified response arrives from ${universe.name} after a standard survey ping.`,
    "TEMPORAL DRIFT": `Clock offsets at ${universe.name} diverge from the archive's datum.`,
  };

  const log = [
    `T+00:00 ${openings[scenario] ?? "An incident is declared."}`,
    `T+00:07 Severity set to ${severity}/5. Response: ${response.toLowerCase()}.`,
    `T+00:19 Local team reports ${universe.status.toLowerCase()} conditions and requests guidance.`,
    score >= 64
      ? "T+00:41 Guidance is delayed by a records dispute. The archive cannot agree on the site's current status."
      : "T+00:41 Guidance is issued and acknowledged. The site confirms receipt.",
    score >= 82
      ? "T+01:12 The incident exceeds the response envelope. A second authority claims jurisdiction."
      : score >= 44
        ? "T+01:12 The incident is held inside the response envelope, at cost."
        : "T+01:12 The incident is stabilised and downgraded.",
    `T+01:30 Simulation ends. Fictional casualty estimate: ${Math.max(0, Math.round((score * severity) / 34))}.`,
  ];

  const summary =
    score >= 82
      ? "The response is overwhelmed. The archive records the event as a failure of containment, not of courage."
      : score >= 64
        ? "The response holds the site but not the narrative. At least one record will need to be amended."
        : score >= 44
          ? "The response is adequate. The incident remains open pending a records reconciliation."
          : "The response is proportionate. The incident is logged and the site returns to routine monitoring.";

  const recommendation =
    score >= 64
      ? "Recommend a joint review with the Quiet Office before any second response."
      : "Recommend a routine after-action report and no escalation.";

  return { score, rating, summary, log, recommendation };
}

const RATING_TONE: Record<string, string> = {
  NOMINAL: "text-cyan",
  CONTAINED: "text-cyan",
  ELEVATED: "text-violet",
  SEVERE: "text-magenta",
  CATASTROPHIC: "text-magenta",
};

const FALLBACK_UNIVERSE: SimUniverse = {
  id: "UNI-000",
  name: "Unassigned",
  threat: "UNKNOWN",
  status: "UNKNOWN",
};

export function IncidentSimulator({ universes }: { universes: SimUniverse[] }) {
  const [scenario, setScenario] = useState<string>(SCENARIOS[0]);
  const [universeId, setUniverseId] = useState(universes[0]?.id ?? "");
  const [severity, setSeverity] = useState(3);
  const [response, setResponse] = useState<string>(RESPONSES[0]);
  const [run, setRun] = useState(0);

  const universe = universes.find((candidate) => candidate.id === universeId) ?? FALLBACK_UNIVERSE;

  const result = useMemo(
    () => simulate(scenario, universe, severity, response, run),
    [scenario, universe, severity, response, run],
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="border border-line bg-abyss/60 p-5">
        <div className="grid gap-4">
          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Incident type</span>
            <select
              value={scenario}
              onChange={(event) => setScenario(event.target.value)}
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-2 text-sm text-ink focus:border-cyan focus:outline-none"
            >
              {SCENARIOS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Reality</span>
            <select
              value={universeId}
              onChange={(event) => setUniverseId(event.target.value)}
              className="mt-1.5 h-10 w-full border border-line bg-void/60 px-2 text-sm text-ink focus:border-cyan focus:outline-none"
            >
              {universes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.threat})
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">
              Severity: {severity} / 5
            </span>
            <input
              type="range"
              min={1}
              max={5}
              value={severity}
              onChange={(event) => setSeverity(Number(event.target.value))}
              className="mt-3 w-full accent-cyan"
            />
          </label>

          <fieldset>
            <legend className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Agency response</legend>
            <div className="mt-2 grid gap-2">
              {RESPONSES.map((item) => (
                <label
                  key={item}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 border px-3 py-2 text-xs transition-colors",
                    response === item ? "border-cyan/50 bg-cyan/5 text-ink" : "border-line text-muted hover:border-line-strong",
                  )}
                >
                  <input
                    type="radio"
                    name="response"
                    checked={response === item}
                    onChange={() => setResponse(item)}
                    className="accent-cyan"
                  />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRun((current) => current + 1)}
              className="inline-flex items-center gap-2 border border-cyan bg-cyan/10 px-4 py-2.5 font-display text-[0.58rem] tracking-[0.18em] uppercase text-cyan transition-colors hover:bg-cyan/20"
            >
              <Play aria-hidden="true" className="size-3.5" />
              Run simulation
            </button>
            <button
              type="button"
              onClick={() => {
                setRun(0);
                setSeverity(3);
                setScenario(SCENARIOS[0]);
                setResponse(RESPONSES[0]);
                setUniverseId(universes[0]?.id ?? "");
              }}
              className="inline-flex items-center gap-2 border border-line px-4 py-2.5 font-display text-[0.58rem] tracking-[0.18em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan"
            >
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Reset
            </button>
          </div>
          <p className="text-[0.62rem] leading-relaxed text-dim">
            Run count {run}. Each run varies the outcome deterministically from the selected inputs
            and the run number, so the result is reproducible in this session.
          </p>
        </div>
      </div>

      <div>
        <div className="border border-line bg-abyss/70">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-dim">
                Simulation result - {universe.id}
              </p>
              <h2 className={cn("mt-1 font-display text-2xl", RATING_TONE[result.rating])}>{result.rating}</h2>
            </div>
            <div className="text-right">
              <p className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">Incident score</p>
              <p className="font-display text-3xl text-ink">{result.score}</p>
            </div>
          </div>

          <div className="h-1.5 bg-line" aria-hidden="true">
            <div
              className={cn("h-full", result.score >= 64 ? "bg-magenta" : result.score >= 44 ? "bg-violet" : "bg-cyan")}
              style={{ width: `${result.score}%` }}
            />
          </div>

          <div className="p-5">
            <p className="text-sm leading-[1.9] text-ink/90">{result.summary}</p>
            <div className="mt-5 border border-line bg-void/50 p-4 font-mono text-[0.7rem] leading-relaxed text-muted">
              <p className="mb-2 font-display text-[0.5rem] tracking-[0.2em] uppercase text-cyan">
                Incident log - simulated
              </p>
              <ol className="space-y-1.5">
                {result.log.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
            </div>

            <div className="mt-5 flex items-start gap-3 border border-line p-4">
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cyan" />
              <div>
                <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-cyan">Recommendation</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{result.recommendation}</p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 flex items-start gap-3 border-l border-magenta/40 pl-4 font-display text-[0.52rem] leading-relaxed tracking-[0.14em] uppercase text-dim">
          <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Incident simulation for a fictional archive. Not a prediction, not emergency guidance and
          not connected to any real monitoring system.
        </p>
      </div>
    </div>
  );
}
