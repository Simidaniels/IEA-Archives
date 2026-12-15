"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Lock, Unlock } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import type { Clearance } from "@/lib/types";
import { ClearanceBadge } from "./badges";
import { cn } from "@/lib/utils";

export interface EvidenceArchiveItem {
  id: string;
  title: string;
  category: string;
  classification: Clearance;
  reliability: string;
  status: string;
  summary: string;
  description: string;
  source: string;
  location: string;
  date: string;
  zeroPointConnection: string;
  requiresDiscoveryId: string | null;
  linked: { id: string; name: string; href: string }[];
}

/**
 * Zero Point evidence archive with progressive disclosure: records gated by
 * an explorer discovery stay sealed (summary only) until that discovery is
 * unlocked — by a travel-simulator jump, a scan, a case or a visit.
 */
export function EvidenceArchive({ items }: { items: EvidenceArchiveItem[] }) {
  const { hasDiscovery } = useExplorer();
  const [filter, setFilter] = useState<string>("ALL");

  const categories = useMemo(
    () => ["ALL", ...Array.from(new Set(items.map((item) => item.category))).sort()],
    [items],
  );
  const visible = filter === "ALL" ? items : items.filter((item) => item.category === filter);

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter evidence by category">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={filter === category}
            onClick={() => setFilter(category)}
            className={cn(
              "border px-2.5 py-1 font-display text-[0.58rem] tracking-[0.14em] uppercase transition-colors",
              filter === category
                ? "border-cyan bg-cyan/10 text-cyan"
                : "border-line text-muted hover:border-line-strong hover:text-ink",
            )}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-4">
        {visible.map((item) => {
          const locked = Boolean(item.requiresDiscoveryId && !hasDiscovery(item.requiresDiscoveryId));
          return (
            <article key={item.id} id={item.id} className="border border-line bg-abyss/60">
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-4">
                <div>
                  <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">
                    {item.id} — {item.category} · {item.date}
                  </p>
                  <h3 className="mt-1 font-display text-base text-ink">{item.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-[0.55rem] tracking-[0.16em] uppercase text-dim">
                    {item.reliability}
                  </span>
                  <ClearanceBadge level={item.classification} />
                </div>
              </header>
              <div className="p-4">
                <p className="text-sm leading-[1.9] text-ink/90">{item.summary}</p>
                {locked ? (
                  <p className="mt-3 flex items-start gap-2 border border-line bg-void/60 p-3 text-xs leading-relaxed text-muted">
                    <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-magenta" />
                    <span>
                      <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-magenta/90">
                        Sealed record
                      </span>
                      <br />
                      Full text requires explorer discovery{" "}
                      <span className="text-ink">{item.requiresDiscoveryId}</span> — unlock it through the
                      Investigation (travel simulator, scanner, case files or archive visits) to read this
                      evidence.
                    </span>
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-sm leading-[1.9] text-muted">{item.description}</p>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line text-xs lg:grid-cols-4">
                      {[
                        ["Source", item.source],
                        ["Location", item.location],
                        ["Status", item.status],
                        ["Reliability", item.reliability],
                      ].map(([label, value]) => (
                        <div key={label} className="bg-void/70 p-3">
                          <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                          <dd className="mt-1 leading-relaxed text-ink/90">{value}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mt-3 border-l border-cyan/50 pl-3 text-xs leading-relaxed text-muted">
                      <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">
                        Zero Point connection:{" "}
                      </span>
                      {item.zeroPointConnection}
                    </p>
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
                          className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/50 hover:text-cyan"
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
    </div>
  );
}
