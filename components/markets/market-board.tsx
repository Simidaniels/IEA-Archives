"use client";

import { useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, RefreshCw, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MarketRouteRow {
  id: string;
  name: string;
  from: string;
  to: string;
  operator: string;
  commodities: string[];
  risk: string;
  status: "OPEN" | "RESTRICTED" | "CONTESTED" | "CLOSED";
  basePrice: number;
}

function hash(seed: string): number {
  let value = 0;
  for (const character of seed) value = (value * 31 + character.charCodeAt(0)) % 9973;
  return value;
}

function quoteFor(row: MarketRouteRow, cycle: number): number {
  if (row.status === "CLOSED") return 0;
  const seed = hash(row.id) + cycle * 37;
  const wave = Math.sin(seed * 0.017) * 0.16 + Math.cos(seed * 0.031) * 0.07;
  const statusBias = row.status === "CONTESTED" ? 0.12 : row.status === "RESTRICTED" ? 0.06 : 0;
  return Math.max(1, Math.round(row.basePrice * (1 + wave + statusBias)));
}

const STATUS_TONE: Record<MarketRouteRow["status"], string> = {
  OPEN: "text-cyan",
  RESTRICTED: "text-violet",
  CONTESTED: "text-magenta",
  CLOSED: "text-dim",
};

export function MarketBoard({ rows }: { rows: MarketRouteRow[] }) {
  const [cycle, setCycle] = useState(0);
  const [status, setStatus] = useState<string>("ALL");

  const filtered = useMemo(
    () => rows.filter((row) => status === "ALL" || row.status === status),
    [rows, status],
  );

  const totals = useMemo(() => {
    const quoted = rows.filter((row) => row.status !== "CLOSED");
    const total = quoted.reduce((sum, row) => sum + quoteFor(row, cycle), 0);
    const previous = quoted.reduce((sum, row) => sum + quoteFor(row, Math.max(0, cycle - 1)), 0);
    return { total, delta: cycle === 0 ? 0 : total - previous };
  }, [rows, cycle]);

  return (
    <div>
      <div className="flex flex-col gap-4 border border-line bg-abyss/60 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
            <Activity aria-hidden="true" className="size-3.5" />
            Simulated commerce cycle {String(cycle).padStart(2, "0")}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Aggregate freight index{" "}
            <span className="text-ink">{totals.total.toLocaleString("en-US")}</span>{" "}
            <span className={cn("inline-flex items-center gap-1", totals.delta >= 0 ? "text-cyan" : "text-magenta")}>
              {totals.delta >= 0 ? (
                <ArrowUpRight aria-hidden="true" className="size-3" />
              ) : (
                <ArrowDownRight aria-hidden="true" className="size-3" />
              )}
              {totals.delta >= 0 ? "+" : ""}
              {totals.delta}
            </span>{" "}
            index points. Fictional units, fictional market, no payments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 font-display text-[0.52rem] tracking-[0.16em] uppercase text-dim">
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-9 border border-line bg-void/60 px-2 font-display text-[0.58rem] tracking-[0.12em] uppercase text-ink focus:border-cyan focus:outline-none"
            >
              <option value="ALL">All lanes</option>
              <option value="OPEN">Open</option>
              <option value="RESTRICTED">Restricted</option>
              <option value="CONTESTED">Contested</option>
              <option value="CLOSED">Closed</option>
            </select>
          </label>
          <button
            type="button"
            onClick={() => setCycle((current) => current + 1)}
            className="inline-flex h-9 items-center gap-2 border border-line-strong px-3 font-display text-[0.55rem] tracking-[0.16em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            Advance cycle
          </button>
          <button
            type="button"
            onClick={() => setCycle(0)}
            aria-label="Reset simulation to cycle zero"
            className="inline-flex h-9 items-center gap-2 border border-line px-3 font-display text-[0.55rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Reset
          </button>
        </div>
      </div>

      <ul className="mt-6 divide-y divide-line border border-line">
        {filtered.map((row) => {
          const price = quoteFor(row, cycle);
          const previous = quoteFor(row, Math.max(0, cycle - 1));
          const delta = price - previous;
          return (
            <li key={row.id} className="grid gap-4 bg-abyss/50 p-4 sm:p-5 lg:grid-cols-[1.5fr_1fr_auto] lg:items-center">
              <div className="min-w-0">
                <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">
                  {row.id} - {row.operator}
                </p>
                <h3 className="mt-1 font-display text-base text-ink">{row.name}</h3>
                <p className="mt-1 text-xs text-muted">
                  {row.from} <span aria-hidden="true" className="text-dim">&rarr;</span> {row.to}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {row.commodities.map((commodity) => (
                    <span key={commodity} className="border border-line px-2 py-0.5 text-[0.58rem] uppercase tracking-[0.1em] text-dim">
                      {commodity}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">Risk / status</p>
                <p className="mt-1 text-xs text-ink">
                  {row.risk} - <span className={STATUS_TONE[row.status]}>{row.status}</span>
                </p>
                <p className="mt-2 font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">
                  Simulation only
                </p>
              </div>

              <div className="text-left lg:text-right">
                <p className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">Quote</p>
                <p className={cn("mt-1 font-display text-xl", price === 0 ? "text-dim" : "text-ink")}>
                  {price === 0 ? "NO QUOTE" : price.toLocaleString("en-US")}
                </p>
                {price > 0 && cycle > 0 ? (
                  <p className={cn("mt-1 inline-flex items-center gap-1 text-[0.62rem]", delta >= 0 ? "text-cyan" : "text-magenta")}>
                    {delta >= 0 ? (
                      <ArrowUpRight aria-hidden="true" className="size-3" />
                    ) : (
                      <ArrowDownRight aria-hidden="true" className="size-3" />
                    )}
                    {delta >= 0 ? "+" : ""}
                    {delta}
                  </p>
                ) : (
                  <p className="mt-1 text-[0.62rem] text-dim">baseline</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 ? (
        <p className="mt-6 border border-dashed border-line px-6 py-12 text-center font-display text-xs tracking-[0.2em] uppercase text-muted">
          No lanes match this status filter.
        </p>
      ) : null}

      <p className="mt-6 border-l border-magenta/40 pl-4 font-display text-[0.55rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
        Market simulation - deterministic local model - no network, no currency, no checkout and no
        real commodity. Quotes exist only to make the fiction legible.
      </p>
    </div>
  );
}
