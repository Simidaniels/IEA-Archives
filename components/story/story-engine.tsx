"use client";

import { useState } from "react";
import { ArrowRight, BookOpen, Check, RotateCcw } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { getChapter, storyChapters } from "@/lib/data/story";
import { cn } from "@/lib/utils";

/** "The Ninth Line": branching narrative with revisitable chapters. */
export function StoryEngine() {
  const { state, hydrated, markChapter, unlock } = useExplorer();
  const [currentId, setCurrentId] = useState("ST-01");

  const chapter = getChapter(currentId) ?? storyChapters[0];
  if (!chapter) return null;
  const chosen = hydrated ? state.chapters[chapter.id] : undefined;
  const completed = hydrated ? Object.keys(state.chapters).length : 0;
  const total = storyChapters.length;

  const choose = (choiceId: string) => {
    const choice = chapter.choices.find((item) => item.id === choiceId);
    if (!choice) return;
    markChapter(chapter.id, choice.id);
    for (const reveal of choice.reveals) unlock(reveal);
    if (choice.nextChapterId) setCurrentId(choice.nextChapterId);
  };

  const revisitable = storyChapters.filter((item) => hydrated && state.chapters[item.id]);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0 border border-line bg-abyss/50">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
          <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
            <BookOpen aria-hidden="true" className="size-3.5" /> Narrative terminal
          </p>
          <p className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">
            {hydrated ? `${completed}/${total} chapters logged` : "reading local record…"}
          </p>
        </div>
        <div className="px-5 py-6 sm:px-8 sm:py-8">
          <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-dim">Chapter {chapter.chapter}</p>
          <h2 className="mt-2 font-display text-2xl text-ink sm:text-3xl">{chapter.title}</h2>
          <p className="mt-4 border-l border-cyan/50 pl-4 text-sm leading-relaxed text-cyan/90">{chapter.setup}</p>
          <div className="mt-6 space-y-4">
            {chapter.body.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="text-sm leading-[1.9] text-muted">
                {paragraph}
              </p>
            ))}
          </div>

          {chapter.choices.length > 0 ? (
            <fieldset className="mt-8">
              <legend className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Decision point</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {chapter.choices.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => choose(choice.id)}
                    className={cn(
                      "group flex h-full flex-col border p-4 text-left transition-colors",
                      chosen === choice.id ? "border-cyan bg-cyan/10" : "border-line bg-void/40 hover:border-line-strong",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2 font-display text-[0.62rem] tracking-[0.14em] uppercase text-ink">
                      {choice.label}
                      {chosen === choice.id ? <Check aria-hidden="true" className="size-3.5 text-cyan" /> : <ArrowRight aria-hidden="true" className="size-3.5 text-dim transition-transform group-hover:translate-x-0.5" />}
                    </span>
                    <span className="mt-2 text-xs leading-relaxed text-muted">{choice.description}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          ) : (
            <div className="mt-8 border border-line bg-void/50 p-5">
              <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-magenta">Ending reached</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                This chapter closes the current line. You can replay from the beginning; earlier choices remain in your local record until overwritten.
              </p>
              <button
                type="button"
                onClick={() => setCurrentId("ST-01")}
                className="mt-4 inline-flex items-center gap-2 border border-cyan px-4 py-2 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" /> Replay the Ninth Line
              </button>
            </div>
          )}
        </div>
      </div>

      <aside className="space-y-5">
        <div className="border border-line bg-abyss/60 p-4">
          <h2 className="font-display text-[0.58rem] tracking-[0.22em] uppercase text-cyan">Chapter record</h2>
          <ol className="mt-3 space-y-1.5">
            {storyChapters.map((item) => {
              const done = hydrated && state.chapters[item.id];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => setCurrentId(item.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 border px-2.5 py-1.5 text-left text-[0.62rem] transition-colors",
                      done ? "border-line text-muted hover:border-cyan hover:text-cyan" : "cursor-not-allowed border-transparent text-dim/60",
                    )}
                  >
                    <span className="truncate">
                      {item.chapter}. {item.title}
                    </span>
                    {done ? <Check aria-hidden="true" className="size-3 shrink-0 text-[#7df3c0]" /> : <span aria-hidden="true" className="size-3 shrink-0 rounded-full border border-line" />}
                  </button>
                </li>
              );
            })}
          </ol>
          {revisitable.length > 0 ? (
            <p className="mt-3 text-[0.6rem] leading-relaxed text-dim">Completed chapters are revisitable. Choices are recorded per chapter.</p>
          ) : null}
        </div>
        <div className="border border-line p-4">
          <h2 className="font-display text-[0.58rem] tracking-[0.22em] uppercase text-cyan">Current line</h2>
          <div className="mt-3 h-1 w-full bg-line">
            <div className="h-full bg-gradient-to-r from-cyan to-magenta" style={{ width: `${Math.round((completed / total) * 100)}%` }} />
          </div>
          <p className="mt-2 font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">
            {Math.round((completed / total) * 100)}% of the narrative graph visited
          </p>
        </div>
        <p className="border border-line p-4 font-display text-[0.5rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
          Choices are fiction. They change what the archive shows you and are stored only in this browser.
        </p>
      </aside>
    </div>
  );
}
