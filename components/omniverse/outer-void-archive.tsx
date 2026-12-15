"use client";

import Link from "next/link";
import { Lock, Unlock } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { ClassificationBadge } from "./classification-badge";
import type { OmniverseClassification } from "@/lib/types";

export interface OuterVoidItem {
  id: string;
  title: string;
  classification: OmniverseClassification;
  reliability: string;
  summary: string;
  description: string;
  date: string;
  requiresDiscoveryId: string | null;
  linked: { id: string; name: string; href: string }[];
}

/** Outer Void fragments with discovery-gated full texts. */
export function OuterVoidArchive({ items }: { items: OuterVoidItem[] }) {
  const { hasDiscovery } = useExplorer();

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const locked = Boolean(item.requiresDiscoveryId && !hasDiscovery(item.requiresDiscoveryId));
        return (
          <article key={item.id} id={item.id} className="scroll-mt-36 border border-violet/30 bg-black/70">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-violet/20 p-5">
              <div>
                <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-dim">
                  {item.id} — {item.date} · Reliability: {item.reliability}
                </p>
                <h3 className="mt-1 font-display text-lg text-ink">{item.title}</h3>
              </div>
              <ClassificationBadge classification={item.classification} />
            </header>
            <div className="p-5">
              <p className="max-w-4xl text-sm leading-[1.9] text-ink/85">{item.summary}</p>
              {locked ? (
                <p className="mt-3 flex items-start gap-2 border border-violet/30 bg-violet/5 p-3 text-xs leading-relaxed text-muted">
                  <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-violet" />
                  <span>
                    <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-violet">
                      Sealed fragment
                    </span>
                    <br />
                    Full text requires explorer discovery <span className="text-ink">{item.requiresDiscoveryId}</span>{" "}
                    — earn it through a gateway jump in the Travel Simulator.
                  </span>
                </p>
              ) : (
                <>
                  <p className="mt-3 max-w-4xl text-sm leading-[1.9] text-muted">{item.description}</p>
                  {item.requiresDiscoveryId ? (
                    <p className="mt-3 flex items-center gap-2 text-xs text-cyan/80">
                      <Unlock aria-hidden="true" className="size-3.5" />
                      Unlocked by discovery {item.requiresDiscoveryId}
                    </p>
                  ) : null}
                </>
              )}
              {item.linked.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {item.linked.map((entry) => (
                    <li key={entry.id}>
                      <Link
                        href={entry.href}
                        className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-violet/60 hover:text-violet-200"
                      >
                        {entry.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
