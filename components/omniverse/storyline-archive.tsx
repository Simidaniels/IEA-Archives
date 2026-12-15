"use client";

import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";

export interface StorylineChapterItem {
  id: string;
  chapter: string;
  title: string;
  summary: string;
  body: string[];
  evidence: string[];
  requiresDiscoveryId: string | null;
  nextChapterId: string | null;
  linked: { id: string; name: string; href: string }[];
}

/** Progressive Omniverse storyline: later chapters open when their gating discovery is earned. */
export function StorylineArchive({ chapters }: { chapters: StorylineChapterItem[] }) {
  const { hasDiscovery } = useExplorer();

  return (
    <div className="space-y-5">
      {chapters.map((chapter) => {
        const locked = Boolean(chapter.requiresDiscoveryId && !hasDiscovery(chapter.requiresDiscoveryId));
        return (
          <article key={chapter.id} id={chapter.id} className="scroll-mt-36 border border-line bg-abyss/60">
            <header className="border-b border-line p-5">
              <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-cyan/80">
                {chapter.id} — {chapter.chapter}
              </p>
              <h3 className="mt-1 font-display text-xl text-ink">{chapter.title}</h3>
            </header>
            <div className="p-5">
              <p className="max-w-4xl text-sm leading-[1.9] text-ink/90">{chapter.summary}</p>
              {locked ? (
                <p className="mt-3 flex items-start gap-2 border border-line bg-void/60 p-3 text-xs leading-relaxed text-muted">
                  <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-magenta" />
                  <span>
                    <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-magenta/90">
                      Chapter sealed
                    </span>
                    <br />
                    This chapter opens with explorer discovery{" "}
                    <span className="text-ink">{chapter.requiresDiscoveryId}</span>. Earning it requires a
                    gateway jump in the Travel Simulator — the story and the journey are the same thread.
                  </span>
                </p>
              ) : (
                <>
                  <div className="mt-4 space-y-3 border-l border-line pl-4">
                    {chapter.body.map((paragraph) => (
                      <p key={paragraph.slice(0, 48)} className="max-w-4xl text-sm leading-[1.9] text-muted">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <p className="mt-4 font-display text-[0.52rem] tracking-[0.18em] uppercase text-cyan/80">
                    Evidence in this chapter
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {chapter.evidence.map((entry) => (
                      <li key={entry} className="flex gap-2 text-xs leading-relaxed text-muted">
                        <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-cyan/70" />
                        {entry}
                      </li>
                    ))}
                  </ul>
                  {chapter.nextChapterId ? (
                    <a
                      href={`#${chapter.nextChapterId}`}
                      className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
                    >
                      Continue to next chapter
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </a>
                  ) : (
                    <p className="mt-4 text-xs text-dim">
                      Final filed chapter. The investigation continues off-archive.
                    </p>
                  )}
                </>
              )}
              {chapter.linked.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {chapter.linked.map((entry) => (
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
  );
}
