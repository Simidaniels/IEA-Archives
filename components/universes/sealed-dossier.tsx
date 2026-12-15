"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Fingerprint, Lock, ShieldCheck } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { discoveries } from "@/lib/data/discoveries";

interface SealedDossierProps {
  requires: string[];
  children: ReactNode;
}

/**
 * Discovery gate for the sealed realities. Progress is local to this browser;
 * there is no account and no server-side clearance check.
 */
export function SealedDossier({ requires, children }: SealedDossierProps) {
  const { hydrated, hasDiscovery } = useExplorer();

  if (!hydrated) {
    return (
      <div className="mt-8 border border-line bg-abyss/60 p-6">
        <p className="inline-flex items-center gap-2 font-display text-[0.58rem] tracking-[0.22em] uppercase text-cyan">
          <Fingerprint aria-hidden="true" className="size-4 animate-pulse-soft" />
          Verifying local clearance record
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The sealed appendix is withheld until your explorer record has loaded from this browser.
        </p>
      </div>
    );
  }

  const missing = requires.filter((id) => !hasDiscovery(id));
  if (missing.length === 0) {
    return (
      <div className="mt-8">
        <p className="mb-6 inline-flex items-center gap-2 border border-cyan/40 bg-cyan/5 px-3 py-2 font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan">
          <ShieldCheck aria-hidden="true" className="size-3.5" />
          Sealed appendix declassified · discovery record verified
        </p>
        {children}
      </div>
    );
  }

  const required = missing.map((id) => {
    const discovery = discoveries.find((candidate) => candidate.id === id);
    return { id, name: discovery?.name ?? id, clue: discovery?.clue ?? "An unlogged discovery." };
  });

  return (
    <div className="mt-8 border border-magenta/30 bg-magenta/[0.03] p-6 sm:p-8">
      <p className="inline-flex items-center gap-2 font-display text-[0.6rem] tracking-[0.24em] uppercase text-magenta">
        <Lock aria-hidden="true" className="size-4" />
        Dossier sealed
      </p>
      <h2 className="mt-4 font-display text-2xl text-ink">This reality is catalogued, not yet cleared.</h2>
      <p className="mt-3 max-w-2xl text-sm leading-[1.9] text-muted">
        The header above is public. The environmental survey, coordinates and full account are
        withheld until the discoveries below are logged in your explorer record. This is a local
        reading gate, not a real security system.
      </p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {required.map((item) => (
          <li key={item.id} className="border border-line bg-void/50 p-4">
            <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">
              {item.id} · discovery required
            </p>
            <p className="mt-1.5 text-sm text-ink">{item.name}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.clue}</p>
          </li>
        ))}
      </ul>
      <Link
        href="/explorer"
        className="mt-6 inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
      >
        Open explorer record
      </Link>
      <p className="mt-4 font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
        Progress stored in this browser only · no account · no transmission
      </p>
    </div>
  );
}
