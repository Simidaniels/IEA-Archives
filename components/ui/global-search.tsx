"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { buildSearchIndex, searchEntries, SUGGESTED_SEARCHES, type SearchEntry } from "@/lib/search";
import { cn } from "@/lib/utils";

/** Highlight exact query-token occurrences inside a piece of text. */
function Highlighted({ text, query }: { text: string; query: string }) {
  const tokens = Array.from(new Set(query.toLowerCase().split(/\s+/).filter((t) => t.length > 0)));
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
      <mark key={`m-${index}`} className="rounded-sm bg-cyan/25 px-0.5 text-cyan">
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) nodes.push(<span key="t-end">{text.slice(cursor)}</span>);
  return <>{nodes}</>;
}

/**
 * Global search trigger + overlay. The trigger replaces the former featured
 * Transmissions button in the site header (the Transmissions page itself is
 * untouched and reachable via navigation groups). Indexing is lazy: the
 * central index is built from the existing datasets on first open, so the
 * header pays nothing until search is used.
 */
export function GlobalSearch() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  /* Portal target only exists on the client; server snapshot stays false so
     hydration matches, then the portal mounts without a mismatch. */
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const results = useMemo(
    () => (open && index && query.trim() ? searchEntries(index, query, 30) : []),
    [open, index, query],
  );

  const grouped = useMemo(() => {
    const groups = new Map<string, SearchEntry[]>();
    for (const entry of results) {
      const list = groups.get(entry.category) ?? [];
      list.push(entry);
      groups.set(entry.category, list);
    }
    return Array.from(groups.entries());
  }, [results]);

  const flatVisual = useMemo(() => grouped.flatMap(([, entries]) => entries), [grouped]);
  const categoryCount = useMemo(
    () => (index ? new Set(index.map((entry) => entry.category)).size : 0),
    [index],
  );

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIndex(0);
  };

  const openSearch = () => {
    setOpen(true);
    if (!index) {
      window.setTimeout(() => setIndex(buildSearchIndex()), 0);
    }
  };

  const navigate = (entry: SearchEntry) => {
    close();
    router.push(entry.route);
  };

  /* Body scroll lock while open; restored on close/unmount. */
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  /* Ctrl/Cmd+K toggles; Escape closes. Other focused fields keep their keys. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        const target = event.target as HTMLElement | null;
        const inField =
          target &&
          (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
        if (inField && target.id !== "global-search-input") return;
        event.preventDefault();
        if (open) close();
        else openSearch();
        return;
      }
      if (event.key === "Escape" && open) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // openSearch/close are stable enough for this listener's lifetime via deps below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (flatVisual.length > 0 ? (prev + 1) % flatVisual.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        flatVisual.length > 0 ? (prev - 1 + flatVisual.length) % flatVisual.length : 0,
      );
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

  return (
    <>
      <button
        type="button"
        onClick={openSearch}
        aria-label="Search"
        title="Search (Ctrl+K)"
        className="flex size-10 items-center justify-center border border-line-strong text-ink transition-all hover:border-cyan hover:text-cyan hover:shadow-[0_0_20px_rgba(77,232,255,0.25)]"
      >
        <Search aria-hidden="true" className="size-4" />
      </button>

      {mounted
        ? createPortal(
            <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key="global-search"
              role="dialog"
              aria-modal="true"
              aria-label="Global search"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduced ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-[120] overflow-y-auto bg-black/75 backdrop-blur-sm"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) close();
              }}
            >
              <motion.div
                initial={reduced ? false : { opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto mt-[6svh] w-[min(42rem,94vw)] border border-cyan/30 bg-void/95 shadow-[0_0_60px_rgba(77,232,255,0.12)] backdrop-blur-xl sm:mt-[10svh]"
                style={{ marginBottom: "max(0px, env(safe-area-inset-bottom))" }}
                onMouseDown={(event) => event.stopPropagation()}
              >
                <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                  <Search aria-hidden="true" className="size-4 shrink-0 text-cyan" />
                  <input
                    ref={inputRef}
                    id="global-search-input"
                    type="text"
                    role="combobox"
                    aria-expanded={open}
                    aria-controls="global-search-results"
                    aria-activedescendant={flatVisual[activeIndex] ? `gs-result-${activeIndex}` : undefined}
                    aria-label="Search the archive"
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
                      className="flex size-8 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-magenta hover:text-magenta"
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

                <div id="global-search-results" role="listbox" aria-label="Search results" className="max-h-[54svh] overflow-y-auto">
                  {!index ? (
                    <p className="animate-pulse-soft px-4 py-8 text-center font-display text-[0.62rem] tracking-[0.24em] text-cyan/80 uppercase">
                      Indexing the archive…
                    </p>
                  ) : !query.trim() ? (
                    <div className="px-4 py-5">
                      <p className="text-xs leading-relaxed text-muted">
                        {index.length} records indexed across {categoryCount} categories — universes,
                        species, technologies, vessels, cases, relics, lost worlds, the Omniverse and more.
                      </p>
                      <p className="mt-4 font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">
                        Try searching
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {SUGGESTED_SEARCHES.map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            onClick={() => {
                              setQuery(suggestion);
                              setActiveIndex(0);
                              inputRef.current?.focus();
                            }}
                            className="border border-line px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-cyan hover:text-cyan"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : results.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                      <p className="text-sm text-ink">
                        No records match “<span className="text-cyan">{query.trim()}</span>”.
                      </p>
                      <p className="mt-1 text-xs text-dim">
                        Try a name, an ID (for example TECH-001), or different keywords.
                      </p>
                    </div>
                  ) : (
                    grouped.map(([category, entries]) => (
                      <div key={category}>
                        <p className="sticky top-0 bg-void/95 px-4 pt-3 pb-1 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan/80 backdrop-blur-sm">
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
                                  id={`gs-result-${rowIndex}`}
                                  type="button"
                                  role="option"
                                  aria-selected={active}
                                  onMouseEnter={() => setActiveIndex(rowIndex)}
                                  onClick={() => navigate(entry)}
                                  className={cn(
                                    "block w-full border-l-2 px-4 py-2.5 text-left transition-colors",
                                    active ? "border-cyan bg-cyan/10" : "border-transparent hover:bg-cyan/5",
                                  )}
                                >
                                  <span className="flex items-baseline justify-between gap-3">
                                    <span className="min-w-0 truncate font-display text-sm text-ink">
                                      <Highlighted text={entry.title} query={query} />
                                    </span>
                                    <span className="shrink-0 font-display text-[0.58rem] tracking-[0.14em] text-dim">
                                      {entry.id.startsWith("PAGE:") ? "SECTION" : entry.id}
                                    </span>
                                  </span>
                                  <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted">
                                    <Highlighted text={entry.description} query={query} />
                                  </span>
                                  {(entry.classification || entry.status) && (
                                    <span className="mt-1 block text-[0.58rem] uppercase tracking-[0.16em] text-dim">
                                      {[entry.classification, entry.status].filter(Boolean).join(" · ")}
                                    </span>
                                  )}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))
                  )}
                </div>

                <p className="border-t border-line px-4 py-2 font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">
                  ↑↓ navigate · Enter opens · Esc closes · Ctrl/⌘ K toggles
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
