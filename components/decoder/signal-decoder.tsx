"use client";

import { useEffect, useRef, useState } from "react";
import { AudioLines, CircleAlert, Play, RotateCcw } from "lucide-react";
import { SignalWaveform } from "@/components/ui/signal-waveform";
import { cn } from "@/lib/utils";

export interface DecoderSignal {
  id: string;
  signalId: string;
  name: string;
  origin: string;
  strength: string;
  translationStatus: string;
  decoded: string;
  threat: string;
  frequency: string;
  raw: string;
}

/** Fictional signal decoding workstation. */
export function SignalDecoder({ signals }: { signals: DecoderSignal[] }) {
  const [signalId, setSignalId] = useState(signals[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);
  const signal = signals.find((item) => item.id === signalId) ?? signals[0];

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  const decode = () => {
    if (!signal || running) return;
    setRunning(true);
    setProgress(0);
    timer.current = window.setInterval(() => {
      setProgress((current) => {
        const next = Math.min(100, current + 7);
        if (next >= 100) {
          if (timer.current) window.clearInterval(timer.current);
          setRunning(false);
        }
        return next;
      });
    }, 130);
  };

  if (!signal) return null;
  const revealLength = Math.floor((signal.decoded.length * progress) / 100);
  const message = signal.decoded.slice(0, revealLength);

  return (
    <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="border border-line bg-abyss/60">
        <p className="border-b border-line px-4 py-3 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Intercept queue</p>
        <ul className="divide-y divide-line">
          {signals.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => { setSignalId(item.id); setProgress(0); setRunning(false); if (timer.current) window.clearInterval(timer.current); }}
                aria-pressed={item.id === signalId}
                className={cn("w-full px-4 py-3 text-left transition-colors", item.id === signalId ? "bg-cyan/10" : "hover:bg-cyan/5")}
              >
                <span className="block font-display text-[0.6rem] tracking-[0.16em] uppercase text-ink">{item.signalId} · {item.name}</span>
                <span className="mt-1 block font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{item.origin}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-w-0 border border-line bg-void/60">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
            <AudioLines aria-hidden="true" className="size-3.5" /> {signal.signalId} · {signal.name}
          </p>
          <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{signal.frequency}</span>
        </div>
        <div className="p-5">
          <SignalWaveform className="h-28 w-full border border-line bg-black/30" amplitude={0.9} />
          <div className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-3">
            {[
              ["Source", signal.origin],
              ["Strength", signal.strength],
              ["Translation", signal.translationStatus],
            ].map(([label, value]) => (
              <div key={label} className="bg-abyss/80 p-3">
                <p className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">{label}</p>
                <p className="mt-1 text-xs text-ink">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 border border-line bg-black/40 p-4">
            <div className="flex items-center justify-between gap-3 font-display text-[0.52rem] tracking-[0.18em] uppercase">
              <span className="text-dim">Decode progress</span>
              <span className="text-cyan">{progress}%</span>
            </div>
            <div className="mt-2 h-1 w-full bg-line">
              <div className="h-full bg-gradient-to-r from-cyan to-magenta" style={{ width: `${progress}%` }} />
            </div>
            <p className="mt-4 min-h-[4rem] font-mono text-xs leading-relaxed text-ink">
              {message}
              {running ? <span className="ml-1 inline-block h-3 w-1.5 animate-pulse-soft bg-cyan align-middle" /> : null}
            </p>
            <p className="mt-2 break-all font-mono text-[0.6rem] text-dim">{signal.raw}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={decode}
                disabled={running}
                className="inline-flex items-center gap-2 border border-cyan px-4 py-2 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void disabled:opacity-50"
              >
                <Play aria-hidden="true" className="size-3" /> {progress > 0 && progress < 100 ? "Decoding…" : "Begin decode"}
              </button>
              <button
                type="button"
                onClick={() => { setProgress(0); setRunning(false); if (timer.current) window.clearInterval(timer.current); }}
                className="inline-flex items-center gap-2 border border-line px-4 py-2 font-display text-[0.55rem] tracking-[0.18em] uppercase text-muted transition-colors hover:text-ink"
              >
                <RotateCcw aria-hidden="true" className="size-3" /> Clear
              </button>
            </div>
          </div>

          {progress >= 100 ? (
            <div className="mt-4 flex items-start gap-3 border border-[#ffb37a]/40 bg-[#ffb37a]/5 p-4">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#ffb37a]" />
              <div>
                <p className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-[#ffb37a]">Threat assessment · {signal.threat}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Decode complete. Interpretation remains provisional; the analysis cell has not certified this reading.
                </p>
              </div>
            </div>
          ) : null}

          <p className="mt-5 font-display text-[0.5rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
            Fictional decoding interface. Messages are pre-authored archive content, not intercepted communications.
          </p>
        </div>
      </div>
    </div>
  );
}
