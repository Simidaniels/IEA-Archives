import type { EntityType } from "@/lib/types";
import type { ReactNode } from "react";
import { collections } from "@/lib/data";
import { facetConfig, toExplorerItems } from "@/lib/explore-data";
import { ExploreGrid } from "@/components/ui/explore-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ClearanceBadge, DataChip } from "@/components/ui/badges";

interface CollectionViewProps {
  type: EntityType;
  sectionLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  statement?: string;
  tags?: string[];
  visual?: ReactNode;
}

/** Shared index page for every archive collection. */
export function CollectionView({ type, sectionLabel, eyebrow, title, description, statement, tags, visual }: CollectionViewProps) {
  const items = toExplorerItems(type);
  const facets = facetConfig(type);
  const total = collections[type].length;

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <Breadcrumbs items={[{ label: sectionLabel }]} />

      <header className="mt-6 grid gap-8 border-b border-line pb-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="headline mt-4 text-4xl text-ink sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-[1.9] text-muted sm:text-base">{description}</p>
          {statement ? (
            <p className="mt-5 border-l border-cyan/50 pl-4 font-display text-[0.62rem] leading-relaxed tracking-[0.16em] uppercase text-cyan/80">
              {statement}
            </p>
          ) : null}
        </div>
        <dl className="grid grid-cols-2 gap-px border border-line bg-line">
          <div className="bg-abyss/80 p-4">
            <dt className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Records</dt>
            <dd className="mt-1 font-display text-2xl text-ink">{String(total).padStart(2, "0")}</dd>
          </div>
          <div className="bg-abyss/80 p-4">
            <dt className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">Access</dt>
            <dd className="mt-2"><ClearanceBadge level="RESTRICTED" /></dd>
          </div>
          {tags?.length ? (
            <div className="col-span-2 flex flex-wrap gap-1.5 bg-abyss/80 p-4">
              {tags.map((tag) => (
                <DataChip key={tag}>{tag}</DataChip>
              ))}
            </div>
          ) : null}
        </dl>
      </header>

      {visual ? <div className="mt-10">{visual}</div> : null}

      <div className="mt-10">
        <ExploreGrid items={items} facets={facets} searchPlaceholder={`Search ${sectionLabel.toLowerCase()}…`} />
      </div>
    </div>
  );
}
