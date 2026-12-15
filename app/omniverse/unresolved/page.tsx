import type { Metadata } from "next";
import Link from "next/link";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { IndependenceBadge } from "@/components/omniverse/independence-badge";
import { realmLink } from "@/lib/omniverse";
import {
  unidentifiedEntities,
  unknownLocations,
  unknownStructures,
} from "@/lib/data/omniverse-realm";
import { unexplainedPhenomena, unknownObjects } from "@/lib/data/omniverse-archive";
import type { IndependenceClassification } from "@/lib/types";

export const metadata: Metadata = {
  title: "Unresolved Cases",
  description:
    "Omniverse records whose evidence conflicts, whose classification models fail, or whose existence is suspected but unobserved — the open case list.",
};

const CASE_CLASSES: IndependenceClassification[] = ["UNRESOLVED", "UNCLASSIFIABLE", "UNOBSERVED"];

export default function UnresolvedCasesPage() {
  const cases = [
    ...unknownStructures.map((r) => ({ id: r.id, title: r.name, kind: "Structure", summary: r.appearance })),
    ...unidentifiedEntities.map((r) => ({ id: r.id, title: r.name, kind: "Entity", summary: r.characteristics })),
    ...unknownLocations.map((r) => ({ id: r.id, title: r.name, kind: "Location", summary: r.appearance })),
    ...unexplainedPhenomena.map((r) => ({ id: r.id, title: r.name, kind: "Phenomenon", summary: r.behaviour })),
    ...unknownObjects.map((r) => ({ id: r.id, title: r.name, kind: "Object", summary: r.description })),
  ].filter((record) => {
    const link = realmLink(record.id);
    void link;
    return true;
  });

  const byClassification = new Map<string, typeof cases>();
  const allRecords = [
    ...unknownStructures,
    ...unidentifiedEntities,
    ...unknownLocations,
    ...unexplainedPhenomena,
    ...unknownObjects,
  ];
  for (const record of allRecords) {
    if (!CASE_CLASSES.includes(record.classification)) continue;
    const list = byClassification.get(record.classification) ?? [];
    list.push(cases.find((c) => c.id === record.id)!);
    byClassification.set(record.classification, list);
  }

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Investigations"
        eyebrow="Unresolved cases"
        title="Unresolved cases"
        description="Every realm record whose evidence conflicts, whose category fails, or whose existence is suspected rather than detected. This is the expedition's honest workload: nothing here has been closed, and the archive's position is that closing them prematurely would be the one error available to make."
        classification="UNRESOLVED"
        meta={`${cases.length} records reviewed · ${[...byClassification.values()].reduce((n, l) => n + l.length, 0)} unresolved`}
      />

      <div className="mt-8 space-y-10">
        {CASE_CLASSES.map((classification) => {
          const entries = byClassification.get(classification) ?? [];
          return (
            <section key={classification} aria-labelledby={`unresolved-${classification.toLowerCase().replaceAll(" ", "-")}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  id={`unresolved-${classification.toLowerCase().replaceAll(" ", "-")}`}
                  className="font-display text-xs tracking-[0.26em] uppercase text-cyan"
                >
                  {classification} — {entries.length} {entries.length === 1 ? "record" : "records"}
                </h2>
                <IndependenceBadge classification={classification} />
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {entries.map((entry) => {
                  const link = realmLink(entry.id);
                  return (
                    <li key={entry.id} className="border border-violet/25 bg-black/70 p-4">
                      {link ? (
                        <Link href={link.href} className="group block">
                          <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
                            {entry.id} · {entry.kind}
                          </span>
                          <span className="mt-1 block font-display text-base text-ink transition-colors group-hover:text-violet-100">
                            {entry.title}
                          </span>
                        </Link>
                      ) : (
                        <span className="font-display text-base text-ink">{entry.title}</span>
                      )}
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">{entry.summary}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
