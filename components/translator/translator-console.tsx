"use client";

import { useState } from "react";
import { Eraser, Languages } from "lucide-react";
import { languages } from "@/lib/data/languages";
import { cn } from "@/lib/utils";

/** Fictional language console with a small consistent grammar. */
export function TranslatorConsole() {
  const [langId, setLangId] = useState(languages[0]?.id ?? "");
  const [composed, setComposed] = useState<string[]>([]);
  const language = languages.find((item) => item.id === langId) ?? languages[0];

  if (!language) return null;

  const normalize = (value: string) => value.replace(/\s+/g, "");
  const composedNormalized = normalize(composed.join(""));
  const match = language.phrases.find((phrase) => normalize(phrase.original) === composedNormalized);
  const romanized = composed
    .map((symbol) => language.glyphs.find((glyph) => glyph.symbol === symbol)?.roman ?? "?")
    .join("-");

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="border border-line bg-abyss/60">
        <p className="border-b border-line px-4 py-3 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Language registers</p>
        <ul className="divide-y divide-line">
          {languages.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => { setLangId(item.id); setComposed([]); }}
                aria-pressed={item.id === langId}
                className={cn("w-full px-4 py-3 text-left transition-colors", item.id === langId ? "bg-cyan/10" : "hover:bg-cyan/5")}
              >
                <span className="block font-display text-[0.6rem] tracking-[0.16em] uppercase text-ink">{item.name}</span>
                <span className="mt-1 block font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{item.id} · {item.species}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="border-t border-line p-4">
          <p className="font-display text-[0.5rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
            Transliteration is a human notation invented for this archive. Confidence values are the agency&apos;s.
          </p>
        </div>
      </div>

      <div className="min-w-0 space-y-6">
        <div className="border border-line bg-void/60">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
              <Languages aria-hidden="true" className="size-3.5" /> {language.name} · translation console
            </p>
            <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">confidence · {match ? match.confidence : "n/a"}</span>
          </div>
          <div className="p-5">
            <p className="text-sm leading-relaxed text-muted">{language.description}</p>

            <div className="mt-5 border border-line bg-black/40 p-4">
              <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">Composed sequence</p>
              <p className="mt-2 min-h-[2.5rem] text-2xl tracking-[0.2em] text-ink">{composed.length ? composed.join(" ") : <span className="text-sm tracking-normal text-dim">Select glyphs below…</span>}</p>
              <p className="mt-1 min-h-[1rem] font-mono text-[0.65rem] text-cyan/80">{romanized}</p>
              <p className="mt-3 text-sm text-ink">{match ? match.translation : composed.length ? "UNRESOLVED · no verified translation" : ""}</p>
              {!match && composed.length ? (
                <p className="mt-1 text-xs text-muted">The sequence does not match a known phrase. Translation confidence is insufficient.</p>
              ) : null}
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setComposed((current) => current.slice(0, -1))}
                  className="border border-line px-3 py-1.5 font-display text-[0.52rem] tracking-[0.16em] uppercase text-muted transition-colors hover:text-ink"
                >
                  Backspace
                </button>
                <button
                  type="button"
                  onClick={() => setComposed([])}
                  className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 font-display text-[0.52rem] tracking-[0.16em] uppercase text-muted transition-colors hover:text-ink"
                >
                  <Eraser aria-hidden="true" className="size-3" /> Clear
                </button>
              </div>
            </div>

            <p className="mt-5 font-display text-[0.52rem] tracking-[0.18em] uppercase text-cyan/80">Glyph table</p>
            <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {language.glyphs.map((glyph) => (
                <li key={glyph.symbol}>
                  <button
                    type="button"
                    onClick={() => setComposed((current) => [...current, glyph.symbol])}
                    className="flex w-full items-center gap-3 border border-line px-3 py-2 text-left transition-colors hover:border-cyan"
                  >
                    <span className="text-xl text-ink">{glyph.symbol}</span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[0.6rem] text-cyan/80">{glyph.roman}</span>
                      <span className="block truncate text-[0.65rem] text-muted">{glyph.meaning}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="border border-line p-4">
            <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan">Lexicon</p>
            <ul className="mt-3 space-y-2">
              {language.lexicon.map((entry) => (
                <li key={entry.term} className="flex items-baseline justify-between gap-3 border-b border-line pb-1.5 last:border-b-0">
                  <span className="font-mono text-xs text-ink">{entry.term}</span>
                  <span className="text-right text-xs text-muted">{entry.translation} <span className="text-[0.55rem] text-dim">({entry.confidence})</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-line p-4">
            <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan">Sample phrases</p>
            <ul className="mt-3 space-y-3">
              {language.phrases.map((phrase) => (
                <li key={phrase.original} className="border-b border-line pb-2 last:border-b-0">
                  <p className="text-lg tracking-[0.15em] text-ink">{phrase.original}</p>
                  <p className="mt-1 text-xs text-muted">{phrase.translation} <span className="text-[0.55rem] text-dim">· {phrase.confidence}</span></p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
