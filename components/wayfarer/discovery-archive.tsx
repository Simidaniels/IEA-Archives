"use client";

import { X } from "lucide-react";
import type { DiscoveryRecord } from "@/lib/wayfarer/types";

type Props = {
  open: boolean;
  onClose: () => void;
  discoveries: DiscoveryRecord[];
};

export function DiscoveryArchive({ open, onClose, discoveries }: Props) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto border border-cyan/25 bg-[#07131d]/96 p-6 backdrop-blur-md">
        <div className="flex items-start justify-between gap-4 border-b border-line/70 pb-4">
          <div>
            <p className="eyebrow text-cyan">Explorer record</p>
            <h2 className="headline mt-2 text-2xl text-ink">DISCOVERY ARCHIVE</h2>
            <p className="mt-2 text-sm text-muted">Recovered objects and mission discoveries. Stored locally on this device.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close archive" className="border border-line p-2 text-muted hover:border-cyan hover:text-cyan">
            <X className="size-4" />
          </button>
        </div>

        {discoveries.length === 0 ? (
          <div className="mt-6 border border-line/60 bg-void/30 p-6 text-center">
            <p className="font-display text-[0.62rem] tracking-[0.2em] text-dim uppercase">No discoveries recorded</p>
            <p className="mt-2 text-sm text-muted">Complete expedition missions to recover and archive discoveries.</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4">
            {discoveries.map((d) => (
              <article key={d.id} className="border border-line bg-void/35 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[0.58rem] tracking-[0.16em] text-cyan/90">{d.designation}</p>
                    <h3 className="mt-1 font-display text-[0.95rem] tracking-[0.08em] text-ink uppercase">{d.name}</h3>
                  </div>
                  <span className="border border-cyan/35 bg-cyan/10 px-2 py-1 font-display text-[0.48rem] tracking-[0.16em] text-cyan uppercase">Collected</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">{d.description}</p>
                <dl className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
                  <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Discovered at</dt><dd className="text-ink">{d.discoveredAt}</dd></div>
                  <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Mission</dt><dd className="text-ink">{d.missionId}</dd></div>
                  <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Classification</dt><dd className="text-ink">{d.classification}</dd></div>
                  <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Composition</dt><dd className="text-ink">{d.composition}</dd></div>
                  <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Purpose</dt><dd className="text-ink">{d.purpose}</dd></div>
                  <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Collected</dt><dd className="text-ink">{d.collectedAt ? new Date(d.collectedAt).toLocaleString() : "—"}</dd></div>
                  {d.locationLabel ? <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Location</dt><dd className="text-ink">{d.locationLabel}</dd></div> : null}
                  {d.researchStatus ? <div className="flex justify-between gap-3 border-b border-line/40 pb-1"><dt className="text-dim uppercase tracking-[0.12em]">Research status</dt><dd className="text-ink">{d.researchStatus}</dd></div> : null}
                </dl>
                {d.knownFragments && d.knownFragments.length > 0 ? (
                  <div className="mt-3 border border-line/50 bg-void/30 p-3">
                    <p className="font-display text-[0.48rem] tracking-[0.16em] text-cyan uppercase">Recovered fragments</p>
                    <ul className="mt-2 space-y-1">
                      {d.knownFragments.map((f) => <li key={f} className="font-mono text-[0.62rem] leading-relaxed text-muted">{f}</li>)}
                    </ul>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
