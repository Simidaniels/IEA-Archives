"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { buildRealmIndex, searchRealm, type RealmSearchEntry } from "@/lib/omniverse-search";
import { INDEPENDENCE_CLASSIFICATIONS } from "@/lib/omniverse";
import { IndependenceBadge } from "./independence-badge";
import { cn } from "@/lib/utils";

function Highlighted({ text, query }: { text: string; query: string }) {
  const tokens = Array.from(new Set(query.toLowerCase().split(/\s+/).filter(Boolean)));
  if (tokens.length === 0) return <>{text}</>;
  const lower = text.toLowerCase();
  const ranges: [number, number][] = [];
  for (const token of tokens) {
    let from = 0;
    for (;;) {
      const hit = lower.indexOf(token, from);
      if (hit === -1) break;
      ranges.push([hit, hit + token.length]);
      from = hit + token.length;
    }
  }
  if (ranges.length === 0) return <>{text}</>;
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  const nodes: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([start, end], index) => {
    if (start > cursor) nodes.push(<span key={`t-${index}`}>{text.slice(cursor, start)}</span>);
    nodes.push(
      <mark key={`m-${index}`} className="rounded-sm bg-violet/30 px-0.5 text-violet-100">
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) nodes.push(<span key="t-end">{text.slice(cursor)}</span>);
  return <>{nodes}</>;
}

const SUGGESTIONS = ["Presence", "UST-001", "Unknown", "Signal"] as const;

/**
 * Omniverse-internal search: indexes ONLY the independent realm datasets.
 * No main-archive record can appear here — the index builder has no path
 * to the main collections. Trigger lives in the Omniverse navbar; Ctrl/Cmd+K
 * toggles (no conflict: the main search is not rendered on these routes).
 */
export function OmniverseSearch() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [indexReady, setIndexReady] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const results = useMemo<RealmSearchEntry[]>(
    () => (open && indexReady && query.trim() ? searchRealm(query, 30) : []),
    [open, indexReady, query],
  );

  const grouped = useMemo(() => {
    const groups = new Map<string, RealmSearchEntry[]>();
    for (const entry of results) {
      const list = groups.get(entry.category) ?? [];
      list.push(entry);
      groups.set(entry.category, list);
    }
    return Array.from(groups.entries());
  }, [results]);

  const flatVisual = useMemo(() => grouped.flatMap(([, entries]) => entries), [grouped]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const openSearch = () => {
    setOpen(true);
    if (!indexReady) {
      window.setTimeout(() => {
        buildRealmIndex();
        setIndexReady(true);
      }, 0);
    }
  };

  const navigate = (entry: RealmSearchEntry) => {
    close();
    router.push(entry.route);
  };

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        const target = event.target as HTMLElement | null;
        const inField =
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable);
        if (inField && target.id !== "omniverse-search-input") return;
        event.preventDefault();
        if (open) close();
        else openSearch();
        return;
      }
      if (event.key === "Escape" && open) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, indexReady]);

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (flatVisual.length > 0 ? (prev + 1) % flatVisual.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (flatVisual.length > 0 ? (prev - 1 + flatVisual.length) % flatVisual.length : 0));
    } else if (event.key === "Enter") {
      const entry = flatVisual[activeIndex] ?? flatVisual[0];
      if (entry) {
        event.preventDefault();
        navigate(entry);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  let flatCursor = -1;
  const realmCount = indexReady ? buildRealmIndex().length : 0;

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search the Omniverse"
        title="Search the Omniverse (Ctrl+K)"
        className="flex size-10 items-center justify-center border border-violet/50 text-violet-200 transition-all hover:border-cyan hover:text-cyan hover:shadow-[0_0_20px_rgba(139,92,246,0.35)]"
      >
        <Search aria-hidden="true" className="size-4" />
      </button>

      {mounted
        ? createPortal(
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  key="omniverse-search"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Search the Omniverse"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="fixed inset-0 z-[120] overflow-y-auto bg-black/80 backdrop-blur-sm"
                  onMouseDown={(event) => {
                    if (event.target === event.currentTarget) close();
                  }}
                >
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="mx-auto mt-[6svh] w-[min(42rem,94vw)] border border-violet/40 bg-black/95 shadow-[0_0_60px_rgba(139,92,246,0.18)] backdrop-blur-xl sm:mt-[10svh]"
                    style={{ marginBottom: "max(0px, env(safe-area-inset-bottom))" }}
                    onMouseDown={(event) => event.stopPropagation()}
                  >
                    <div className="flex items-center gap-3 border-b border-violet/25 px-4 py-3">
                      <Search aria-hidden="true" className="size-4 shrink-0 text-violet-300" />
                      <input
                        ref={inputRef}
                        id="omniverse-search-input"
                        type="text"
                        role="combobox"
                        aria-expanded={open}
                        aria-controls="omniverse-search-results"
                        aria-activedescendant={flatVisual[activeIndex] ? `os-result-${activeIndex}` : undefined}
                        aria-label="Search the Omniverse"
                        placeholder="search"
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="off"
                        spellCheck={false}
                        value={query}
                        onChange={(event) => {
                          setQuery(event.target.value);
                          setActiveIndex(0);
                        }}
                        onKeyDown={onInputKeyDown}
                        className="h-10 w-full bg-transparent text-base text-ink placeholder:text-dim focus:outline-none"
                      />
                      {query ? (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={() => {
                            setQuery("");
                            setActiveIndex(0);
                            inputRef.current?.focus();
                          }}
                          className="flex size-8 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-violet hover:text-violet-200"
                        >
                          <X aria-hidden="true" className="size-4" />
                        </button>
                      ) : null}
                      <kbd
                        aria-hidden="true"
                        className="hidden shrink-0 border border-line px-1.5 py-0.5 font-display text-[0.52rem] tracking-[0.14em] text-dim uppercase sm:block"
                      >
                        Esc
                      </kbd>
                    </div>

                    <div id="omniverse-search-results" role="listbox" aria-label="Omniverse search results" className="max-h-[54svh] overflow-y-auto">
                      {!indexReady ? (
                        <p className="animate-pulse-soft px-4 py-8 text-center font-display text-[0.62rem] tracking-[0.24em] text-violet-300 uppercase">
                          Indexing the Omniverse…
                        </p>
                      ) : !query.trim() ? (
                        <div className="px-4 py-5">
                          <p className="text-xs leading-relaxed text-muted">
                            {realmCount} realm records indexed — structures, entities, locations, phenomena,
                            objects, signals, observations and the PRESENCE storyline. Nothing from the main
                            archive is indexed here.
                          </p>
                          <p className="mt-4 font-display text-[0.55rem] tracking-[0.2em] uppercase text-violet-300">
                            Try searching
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {SUGGESTIONS.map((suggestion) => (
                              <button
                                key={suggestion}
                                type="button"
                                onClick={() => {
                                  setQuery(suggestion);
                                  setActiveIndex(0);
                                  inputRef.current?.focus();
                                }}
                                className="border border-violet/40 px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-cyan hover:text-cyan"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                          <p className="mt-4 font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">
                            Classifications: {(Object.keys(INDEPENDENCE_CLASSIFICATIONS) as (keyof typeof INDEPENDENCE_CLASSIFICATIONS)[]).join(" · ")}
                          </p>
                        </div>
                      ) : results.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                          <p className="text-sm text-ink">
                            No realm records match “<span className="text-violet-200">{query.trim()}</span>”.
                          </p>
                          <p className="mt-1 text-xs text-dim">
                            Try a designation (UST-001), a name, or a classification such as UNRESOLVED.
                          </p>
                        </div>
                      ) : (
                        grouped.map(([category, entries]) => (
                          <div key={category}>
                            <p className="sticky top-0 bg-black/95 px-4 pt-3 pb-1 font-display text-[0.55rem] tracking-[0.22em] uppercase text-violet-300 backdrop-blur-sm">
                              {category}
                            </p>
                            <ul>
                              {entries.map((entry) => {
                                flatCursor += 1;
                                const rowIndex = flatCursor;
                                const active = rowIndex === activeIndex;
                                return (
                                  <li key={`${entry.id}-${entry.route}`}>
                                    <button
                                      id={`os-result-${rowIndex}`}
                                      type="button"
                                      role="option"
                                      aria-selected={active}
                                      onMouseEnter={() => setActiveIndex(rowIndex)}
                                      onClick={() => navigate(entry)}
                                      className={cn(
                                        "block w-full border-l-2 px-4 py-2.5 text-left transition-colors",
                                        active ? "border-violet bg-violet/10" : "border-transparent hover:bg-violet/5",
                                      )}
                                    >
                                      <span className="flex items-baseline justify-between gap-3">
                                        <span className="min-w-0 truncate font-display text-sm text-ink">
                                          <Highlighted text={entry.title} query={query} />
                                        </span>
                                        <span className="shrink-0 font-display text-[0.58rem] tracking-[0.14em] text-dim">
                                          {entry.id}
                                        </span>
                                      </span>
                                      <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted">
                                        <Highlighted text={entry.description} query={query} />
                                      </span>
                                      <span className="mt-1.5 block">
                                        <IndependenceBadge classification={entry.independence} className="scale-90" />
                                      </span>
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        ))
                      )}
                    </div>

                    <p className="border-t border-violet/25 px-4 py-2 font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">
                      ↑↓ navigate · Enter opens · Esc closes · Ctrl/⌘ K toggles · Omniverse records only
                    </p>
                  </motion.div>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
