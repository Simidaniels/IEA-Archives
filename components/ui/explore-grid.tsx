"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { FacetConfig, ExplorerItem } from "@/lib/explore";
import { RecordCard } from "./record-card";
import { cn } from "@/lib/utils";

interface ExploreGridProps {
  items: ExplorerItem[];
  facets: FacetConfig[];
  searchPlaceholder?: string;
  emptyLabel?: string;
}

/**
 * Searchable, filterable archive grid shared by every collection page.
 * All filtering happens locally on already-loaded archive data.
 */
export function ExploreGrid({ items, facets, searchPlaceholder = "Search the archive…", emptyLabel = "No records match this query." }: ExploreGridProps) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<Record<string, string | null>>({});

  const facetValues = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const facet of facets) {
      map[facet.key] = Array.from(new Set(items.map((item) => item.facets[facet.key]).filter((v): v is string => Boolean(v)))).sort();
    }
    return map;
  }, [items, facets]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const facetMatch = facets.every((facet) => {
        const value = active[facet.key];
        return !value || item.facets[facet.key] === value;
      });
      if (!facetMatch) return false;
      if (!q) return true;
      const haystack = [item.id, item.name, item.designation, item.summary, item.status, ...item.tags].join(" ").toLowerCase();
      return haystack.includes(q);
    });
  }, [items, query, active, facets]);

  const hasActive = query.length > 0 || Object.values(active).some(Boolean);

  const reset = () => {
    setQuery("");
    setActive({});
  };

  return (
    <div>
      <div className="border border-line bg-abyss/60 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative flex flex-1 items-center">
            <span className="sr-only">Search records</span>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 size-4 text-dim" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={searchPlaceholder}
              className="h-11 w-full border border-line bg-void/60 pl-10 pr-4 text-sm text-ink placeholder:text-dim focus:border-cyan focus:outline-none"
            />
          </label>
          {hasActive ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-11 items-center justify-center gap-2 border border-line px-4 font-display text-[0.62rem] tracking-[0.18em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan"
            >
              <X aria-hidden="true" className="size-3.5" /> Reset
            </button>
          ) : null}
        </div>

        {facets.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
            {facets.map((facet) => (
              <fieldset key={facet.key} className="flex flex-wrap items-center gap-2">
                <legend className="sr-only">{facet.label}</legend>
                <span className="mr-1 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-dim">
                  <SlidersHorizontal aria-hidden="true" className="size-3" />
                  {facet.label}
                </span>
                {facetValues[facet.key]?.map((value) => {
                  const selected = active[facet.key] === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setActive((prev) => ({ ...prev, [facet.key]: selected ? null : value }))}
                      className={cn(
                        "border px-2.5 py-1 text-[0.62rem] tracking-[0.08em] uppercase transition-colors",
                        selected ? "border-cyan bg-cyan/10 text-cyan" : "border-line text-muted hover:border-line-strong hover:text-ink",
                      )}
                    >
                      {value}
                    </button>
                  );
                })}
              </fieldset>
            ))}
          </div>
        ) : null}

        <p aria-live="polite" className="mt-4 font-display text-[0.58rem] tracking-[0.2em] uppercase text-dim">
          {filtered.length} of {items.length} records visible
        </p>
      </div>

      {filtered.length > 0 ? (
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.id}>
              <RecordCard record={item} type={item.type} className="h-full" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 border border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-xs tracking-[0.22em] uppercase text-muted">{emptyLabel}</p>
          <button type="button" onClick={reset} className="mt-4 text-xs text-cyan underline underline-offset-4">
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
