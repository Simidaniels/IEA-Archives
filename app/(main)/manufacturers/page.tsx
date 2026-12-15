import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { DataChip } from "@/components/ui/badges";
import { getRecord, recordHref, vessels } from "@/lib/data";
import { manufacturers } from "@/lib/data/manufacturers";

export const metadata: Metadata = {
  title: "Spacecraft Manufacturers",
  description:
    "The yards that built the fleet: Lumen photonic works, Solariith ceramic foundries, Kharvex bio-engineers, Shard composite yards and the Fleet Yards that integrate them all.",
};

export default function ManufacturersPage() {
  const unlinked = vessels.filter((vessel) => !vessel.manufacturerId);
  const linkedCount = vessels.length - unlinked.length;

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Manufacturers"
        eyebrow="Spacecraft engineering division"
        title="Manufacturers"
        description="Every hull in the Fleet Registry was built, grown, assembled or recovered somewhere. This database connects each yard to its civilisation or faction of origin, its specialities, and the vessels it actually produced."
        classification="RESTRICTED"
        meta={`${String(manufacturers.length).padStart(2, "0")} yards · ${linkedCount} vessels linked`}
      />

      <div className="mt-10 space-y-5">
        {manufacturers.map((manufacturer) => {
          const built = vessels.filter((vessel) => vessel.manufacturerId === manufacturer.id);
          const civ = manufacturer.civilizationId ? getRecord(manufacturer.civilizationId) : undefined;
          const faction = manufacturer.factionId ? getRecord(manufacturer.factionId) : undefined;
          const yard = manufacturer.shipyardLocationId ? getRecord(manufacturer.shipyardLocationId) : undefined;
          return (
            <article key={manufacturer.id} id={manufacturer.id} className="border border-line bg-abyss/60">
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-5">
                <div>
                  <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-dim">
                    {manufacturer.id} — {manufacturer.period}
                  </p>
                  <h2 className="mt-1 font-display text-xl text-ink">{manufacturer.name}</h2>
                  <p className="mt-1 text-xs text-muted">{manufacturer.specialty}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {manufacturer.notableClasses.map((shipClass) => (
                    <DataChip key={shipClass}>{shipClass}</DataChip>
                  ))}
                </div>
              </header>
              <div className="grid gap-5 p-5 lg:grid-cols-[1.2fr_0.8fr]">
                <div>
                  <p className="text-sm leading-[1.9] text-muted">{manufacturer.description}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line text-xs sm:grid-cols-4">
                    <div className="bg-void/70 p-3">
                      <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Status</dt>
                      <dd className="mt-1 text-ink">{manufacturer.status}</dd>
                    </div>
                    <div className="bg-void/70 p-3">
                      <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Civilisation</dt>
                      <dd className="mt-1">
                        {civ ? (
                          <Link href={recordHref(civ.type, civ.record.slug)} className="text-cyan hover:text-ink">
                            {civ.record.name}
                          </Link>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </dd>
                    </div>
                    <div className="bg-void/70 p-3">
                      <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Faction</dt>
                      <dd className="mt-1">
                        {faction ? (
                          <Link href={recordHref(faction.type, faction.record.slug)} className="text-cyan hover:text-ink">
                            {faction.record.name}
                          </Link>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </dd>
                    </div>
                    <div className="bg-void/70 p-3">
                      <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Shipyard</dt>
                      <dd className="mt-1">
                        {yard ? (
                          <Link href={recordHref(yard.type, yard.record.slug)} className="text-cyan hover:text-ink">
                            {yard.record.name}
                          </Link>
                        ) : (
                          <span className="text-muted">Unlocated</span>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <p className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-cyan/80">
                    Vessels ({built.length})
                  </p>
                  {built.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                      {built.map((vessel) => (
                        <li key={vessel.id}>
                          <Link
                            href={`/fleet/${vessel.slug}`}
                            className="group flex items-center justify-between gap-2 border border-line px-3 py-2 text-sm text-ink transition-colors hover:border-cyan/60 hover:text-cyan"
                          >
                            <span>
                              {vessel.name}
                              <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                                {vessel.vesselId} · {vessel.shipClass}
                              </span>
                            </span>
                            <ArrowUpRight aria-hidden="true" className="size-3.5 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      No registry hull currently carries this yard&apos;s attribution. The specialty is on
                      record for procurement purposes.
                    </p>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-10 max-w-3xl border-l border-line pl-4 text-xs leading-relaxed text-muted">
        The eight original Fleet Registry hulls (VSL-001–008) predate this database and retain their
        free-text builder strings (for example “I.E.A. Fleet Yards; Lumen refit”). Newer hulls carry
        manufacturer IDs. Hulls under seal — including the recovered Architect carrier — are listed under
        their attributed yards with the uncertainty preserved.
      </p>
    </div>
  );
}
