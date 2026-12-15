"use client";

import { useEffect, useRef, useState } from "react";
import { Radar, ScanLine, TriangleAlert } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { scanRegions } from "@/lib/data/scans";
import type { Threat } from "@/lib/types";
import { cn } from "@/lib/utils";

const THREAT_COLOR: Record<Threat, string> = {
  MINIMAL: "text-[#7df3c0]",
  LOW: "text-[#a9f5c5]",
  MODERATE: "text-cyan",
  HIGH: "text-[#ffb37a]",
  SEVERE: "text-[#ff6b6b]",
  UNKNOWN: "text-muted",
};

/** Fictional regional scanner backed by local data. */
export function RealityScanner() {
  const { recordScan, hasScanned, hydrated } = useExplorer();
  const [regionId, setRegionId] = useState(scanRegions[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const timer = useRef<number | null>(null);

  const region = scanRegions.find((item) => item.id === regionId) ?? scanRegions[0];

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const run = () => {
    if (!region || scanning) return;
    setScanning(true);
    setProgress(0);
    setCompleted([]);
    timer.current = window.setInterval(() => {
      setProgress((current) => {
        const next = Math.min(100, current + 8);
        if (next >= 100) {
          if (timer.current) window.clearInterval(timer.current);
          setScanning(false);
          for (const result of region.results) recordScan(region.id, result.id);
          setCompleted(region.results.map((result) => result.id));
        }
        return next;
      });
    }, 120);
  };

  if (!region) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="border border-line bg-abyss/60">
        <p className="border-b border-line px-4 py-3 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Scan regions</p>
        <ul className="divide-y divide-line">
          {scanRegions.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => { setRegionId(item.id); setProgress(0); setCompleted([]); }}
                aria-pressed={item.id === regionId}
                className={cn("w-full px-4 py-3 text-left transition-colors", item.id === regionId ? "bg-cyan/10" : "hover:bg-cyan/5")}
              >
                <span className="block font-display text-[0.6rem] tracking-[0.16em] uppercase text-ink">{item.name}</span>
                <span className="mt-1 block font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">
                  {item.id} · {item.universeId} {hydrated && hasScanned(item.id) ? "· scanned" : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 border border-line bg-void/60">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
            <Radar aria-hidden="true" className="size-3.5" /> {region.name}
          </p>
          <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{region.id}</span>
        </div>
        <div className="p-5">
          <p className="text-sm leading-relaxed text-muted">{region.description}</p>

          <div className="mt-5 border border-line bg-black/40 p-4">
            <div className="flex items-center justify-between gap-3 font-display text-[0.52rem] tracking-[0.18em] uppercase">
              <span className={scanning ? "text-cyan" : "text-dim"}>{scanning ? "scanning…" : progress >= 100 ? "scan complete" : "ready"}</span>
              <span className="text-dim">{progress}%</span>
            </div>
            <div className="mt-2 h-1 w-full bg-line">
              <div className="h-full bg-gradient-to-r from-cyan to-violet transition-[width] duration-150" style={{ width: `${progress}%` }} />
            </div>
            <div aria-hidden="true" className="relative mt-4 grid h-16 place-items-center overflow-hidden">
              <div className={cn("absolute size-12 rounded-full border border-cyan/40", scanning ? "animate-pulse-soft" : "opacity-40")} />
              <div className={cn("absolute size-8 rounded-full border border-violet/50 border-dashed", scanning ? "animate-spin-slow" : "opacity-40")} />
              <ScanLine aria-hidden="true" className={cn("size-4", scanning ? "text-cyan" : "text-dim")} />
            </div>
            <button
              type="button"
              onClick={run}
              disabled={scanning}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 border border-cyan px-4 py-2.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void disabled:opacity-50"
            >
              {scanning ? "Scanning…" : "Run scan"}
            </button>
          </div>

          <ul className="mt-5 space-y-2">
            {region.results.map((result) => {
              const revealed = completed.includes(result.id) || (hydrated && hasScanned(region.id));
              return (
                <li key={result.id} className={cn("border p-4", revealed ? "border-line bg-abyss/50" : "border-dashed border-line bg-void/40")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-dim">{result.id} · {result.classification}</span>
                    <span className={cn("font-display text-[0.55rem] tracking-[0.18em] uppercase", THREAT_COLOR[result.threat])}>threat · {result.threat}</span>
                  </div>
                  <p className="mt-1.5 font-display text-sm text-ink">{revealed ? result.label : "Unresolved signature"}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{revealed ? result.detail : "Run the scan to resolve this return."}</p>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 flex items-start gap-2 font-display text-[0.5rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-3 shrink-0" />
            Results are drawn from local fictional data. No real scanning, sensor access or scientific measurement occurs.
          </p>
        </div>
      </div>
    </div>
  );
}
