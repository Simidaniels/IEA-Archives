"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileLock2, FileSearch, Fingerprint, Lock, Unlock } from "lucide-react";
import { ClearanceBadge } from "@/components/ui/badges";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { discoveries } from "@/lib/data/discoveries";
import type { CaseFile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ResolvedDoc {
  id: string;
  slug: string;
  name: string;
  href: string;
}

interface CaseFileViewProps {
  caseFile: CaseFile;
  personnel: { id: string; name: string; slug: string }[];
  documents: ResolvedDoc[];
}

/** Case dossier with evidence that unlocks as discoveries are made. */
export function CaseFileView({ caseFile, personnel, documents }: CaseFileViewProps) {
  const { hasDiscovery, hasReadEvidence, readEvidence, hydrated } = useExplorer();
  const [open, setOpen] = useState<string | null>(caseFile.evidence[0]?.id ?? null);

  const readable = (requires?: string) => !requires || !hydrated || hasDiscovery(requires);
  const available = caseFile.evidence.filter((item) => readable(item.requires)).length;

  return (
    <div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <ClearanceBadge level={caseFile.classification} />
        <span className="border border-line px-2 py-0.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-muted">{caseFile.status}</span>
        <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-dim">
          Evidence available · {hydrated ? `${available}/${caseFile.evidence.length}` : `?/${caseFile.evidence.length}`}
        </span>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <div className="space-y-4 border-l border-line pl-5">
            {caseFile.body.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="text-sm leading-[1.9] text-muted">
                {paragraph}
              </p>
            ))}
          </div>

          <section aria-labelledby="evidence-title" className="mt-10">
            <h2 id="evidence-title" className="mb-4 flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
              <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Evidence register
            </h2>
            <ul className="space-y-3">
              {caseFile.evidence.map((item) => {
                const unlocked = readable(item.requires);
                const read = hasReadEvidence(item.id);
                const isOpen = open === item.id;
                const requirement = item.requires ? discoveries.find((discovery) => discovery.id === item.requires) : undefined;
                return (
                  <li key={item.id} className={cn("border", unlocked ? "border-line bg-abyss/50" : "border-dashed border-line bg-void/40")}>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`evidence-${item.id}`}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      {unlocked ? (
                        read ? <Unlock aria-hidden="true" className="size-4 shrink-0 text-[#7df3c0]" /> : <FileSearch aria-hidden="true" className="size-4 shrink-0 text-cyan" />
                      ) : (
                        <Lock aria-hidden="true" className="size-4 shrink-0 text-dim" />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">{item.id}</span>
                        <span className={cn("mt-0.5 block truncate text-sm", unlocked ? "text-ink" : "text-muted")}>{item.title}</span>
                      </span>
                      <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
                        {unlocked ? (read ? "logged" : "available") : "sealed"}
                      </span>
                    </button>
                    {isOpen ? (
                      <div id={`evidence-${item.id}`} className="border-t border-line px-4 py-4">
                        {unlocked ? (
                          <>
                            <p className="text-sm leading-relaxed text-muted">{item.summary}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              {!read ? (
                                <button
                                  type="button"
                                  onClick={() => readEvidence(item.id)}
                                  className="inline-flex items-center gap-2 border border-cyan/50 px-3 py-1.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void"
                                >
                                  <Fingerprint aria-hidden="true" className="size-3.5" /> Log evidence as read
                                </button>
                              ) : (
                                <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-[#7df3c0]">Logged in explorer record</span>
                              )}
                              {item.documentId && documents.find((doc) => doc.id === item.documentId) ? (
                                <Link
                                  href={documents.find((doc) => doc.id === item.documentId)?.href ?? "#"}
                                  className="group inline-flex items-center gap-1.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-muted transition-colors hover:text-cyan"
                                >
                                  Source document
                                  <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </Link>
                              ) : null}
                            </div>
                          </>
                        ) : (
                          <p className="flex items-start gap-2 text-sm leading-relaxed text-dim">
                            <FileLock2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                            Sealed. This evidence requires the discovery “{requirement?.name ?? item.requires}”. {requirement ? requirement.clue : ""}
                          </p>
                        )}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {!hydrated ? <p className="mt-3 text-[0.65rem] text-dim">Reading your local explorer record…</p> : null}
          </section>

          <section aria-labelledby="case-timeline" className="mt-10">
            <h2 id="case-timeline" className="mb-4 flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
              <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Investigation timeline
            </h2>
            <ol className="border-l border-line">
              {caseFile.timeline.map((entry) => (
                <li key={`${entry.date}-${entry.entry}`} className="relative pb-5 pl-5 last:pb-0">
                  <span aria-hidden="true" className="absolute -left-[4px] top-1.5 size-2 rounded-full border border-cyan bg-void" />
                  <span className="font-display text-[0.58rem] tracking-[0.2em] text-cyan">{entry.date}</span>
                  <p className="mt-1 text-sm text-muted">{entry.entry}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="case-resolution" className="mt-10 border border-line bg-abyss/50 p-5">
            <h2 id="case-resolution" className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-dim">Resolution status</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">{caseFile.resolution}</p>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-abyss/60">
            <h2 className="border-b border-line px-4 py-3 font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Case metadata</h2>
            <dl className="divide-y divide-line">
              {[
                ["Case ID", caseFile.caseId],
                ["Status", caseFile.status],
                ["Location", caseFile.locationId],
                ["Resolution", "Open"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                  <dt className="font-display text-[0.52rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                  <dd className="text-right text-xs text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border border-line p-4">
            <h2 className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Assigned personnel</h2>
            <ul className="mt-3 space-y-2">
              {personnel.map((person) => (
                <li key={person.id}>
                  <Link href={`/personnel/${person.slug}`} className="text-xs text-muted transition-colors hover:text-cyan">
                    {person.id} · {person.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-line p-4">
            <h2 className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Referenced documents</h2>
            <ul className="mt-3 space-y-2">
              {documents.map((doc) => (
                <li key={doc.id}>
                  <Link href={doc.href} className="text-xs text-muted transition-colors hover:text-cyan">
                    {doc.id} · {doc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
