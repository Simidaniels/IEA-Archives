import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Coins, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { MarketBoard, type MarketRouteRow } from "@/components/markets/market-board";
import { getRecord } from "@/lib/data";
import { resources } from "@/lib/data/resources";
import { tradeRoutes } from "@/lib/data/trade";

export const metadata: Metadata = {
  title: "Markets & Trade",
  description:
    "A simulated market for the fictional multiverse: freight lanes, commodity indices, quotas and blockades. No real currency or payment is involved.",
};

function hash(seed: string): number {
  let value = 0;
  for (const character of seed) value = (value * 31 + character.charCodeAt(0)) % 9973;
  return value;
}

const RARITY_FACTOR: Record<string, number> = {
  COMMON: 0.9,
  "MODERATE": 1,
  UNCOMMON: 1.2,
  RARE: 1.8,
  "VERY RARE": 2.6,
  "STRATEGIC": 2.2,
  "RESTRICTED": 2.4,
  "UNIQUE": 3.4,
};

function nameOf(id: string): string {
  return getRecord(id)?.record.name ?? id;
}

export default function MarketsPage() {
  const rows: MarketRouteRow[] = tradeRoutes.map((route) => {
    const rarity = route.commodityIds.reduce((sum, id) => {
      const resource = resources.find((candidate) => candidate.id === id);
      const factor = resource ? RARITY_FACTOR[resource.rarity.toUpperCase()] ?? 1.1 : 1.1;
      return sum + factor;
    }, 0);
    const base = 120 + (hash(route.id) % 180) + Math.round(rarity * 60);
    return {
      id: route.id,
      name: route.name,
      from: nameOf(route.fromCityId),
      to: nameOf(route.toCityId),
      operator: nameOf(route.operatorFactionId),
      commodities: route.commodityIds.map(nameOf),
      risk: route.risk,
      status: route.status,
      basePrice: base,
    };
  });

  const commodityQuotes = resources.map((resource) => {
    const factor = RARITY_FACTOR[resource.rarity.toUpperCase()] ?? 1.1;
    return {
      id: resource.id,
      name: resource.name,
      rarity: resource.rarity,
      quote: 60 + (hash(resource.id) % 90) + Math.round(factor * 70),
      slug: resource.slug,
    };
  });

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Markets"
        eyebrow="Simulated commerce"
        title="Markets of the Continuum"
        description="Freight lanes, quotas and commodity indices across the Senate's trade space. This is a local simulation built from fictional data: prices are generated deterministically in your browser and are not connected to any real market."
        classification="RESTRICTED"
        meta="Simulation v1.0 - no real currency"
      >
        <div className="flex flex-wrap items-center gap-3 border border-magenta/30 bg-magenta/[0.03] px-4 py-3">
          <ShieldAlert aria-hidden="true" className="size-4 shrink-0 text-magenta" />
          <p className="text-xs leading-relaxed text-muted">
            <span className="text-ink">This is not a payment system.</span> There are no accounts,
            balances, purchases or transfers. Advancing a cycle changes numbers in local state only.
          </p>
        </div>
      </PageHeader>

      <section aria-labelledby="commodities-title" className="mt-10">
        <div className="flex items-center gap-3">
          <Coins aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="commodities-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Commodity reference board
          </h2>
        </div>
        <ul className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {commodityQuotes.map((commodity) => (
            <li key={commodity.id} className="bg-abyss/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{commodity.id}</p>
                  <h3 className="mt-1 font-display text-base text-ink">{commodity.name}</h3>
                </div>
                <span className="border border-line px-2 py-0.5 text-[0.55rem] uppercase tracking-[0.1em] text-muted">
                  {commodity.rarity}
                </span>
              </div>
              <p className="mt-3 font-display text-2xl text-cyan">{commodity.quote}</p>
              <p className="mt-1 font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">
                Reference units - simulated
              </p>
              <Link
                href={`/resources/${commodity.slug}`}
                className="group mt-3 inline-flex items-center gap-1.5 font-display text-[0.52rem] tracking-[0.16em] uppercase text-cyan/80 transition-colors hover:text-cyan"
              >
                Material record
                <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="lanes-title" className="mt-12">
        <div className="flex items-center justify-between gap-4">
          <h2 id="lanes-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Freight lanes
          </h2>
          <Link
            href="/senate"
            className="group inline-flex items-center gap-2 font-display text-[0.55rem] tracking-[0.18em] uppercase text-muted transition-colors hover:text-cyan"
          >
            Senate records
            <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-4">
          <MarketBoard rows={rows} />
        </div>
      </section>
    </div>
  );
}
