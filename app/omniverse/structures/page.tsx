import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmList, RealmParagraphs } from "@/components/omniverse/realm-article";
import { realmRegions, unknownStructures } from "@/lib/data/omniverse-realm";
import { unknownObjects } from "@/lib/data/omniverse-archive";

export const metadata: Metadata = {
  title: "Unknown Structures",
  description:
    "Massive formations and impossible architecture in the Omniverse: appearance, observation history, known and unknown properties, evidence.",
};

export default function UnknownStructuresPage() {
  const regionName = new Map(realmRegions.map((region) => [region.id, region.name]));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Discoveries"
        eyebrow="Unknown structures"
        title="Unknown structures"
        description="Formations that exist independently of observable space, purpose or — in several cases — consistent position. Each record separates what has been established from what remains unknown, and lists its evidence trail."
        classification="UNRESOLVED"
        meta={`${String(unknownStructures.length).padStart(2, "0")} structures · ${String(unknownObjects.length).padStart(2, "0")} unknown objects`}
      />

      <div className="mt-8 space-y-5">
        {unknownStructures.map((structure) => (
          <RealmArticle
            key={structure.id}
            id={structure.id}
            title={structure.name}
            classification={structure.classification}
            meta={[
              ["Designation", structure.designation],
              ["Region", regionName.get(structure.regionId) ?? structure.regionId],
            ]}
            relatedIds={structure.relatedIds}
          >
            <RealmParagraphs paragraphs={[structure.appearance]} />
            <RealmList label="Observation history" items={structure.observationHistory} />
            <div className="grid gap-5 sm:grid-cols-2">
              <RealmList label="Known properties" items={structure.knownProperties} />
              <RealmList label="Unknown properties" items={structure.unknownProperties} />
            </div>
            <RealmList label="Evidence" items={structure.evidence} />
          </RealmArticle>
        ))}
      </div>

      <h2 className="mt-14 font-display text-xs tracking-[0.26em] uppercase text-cyan">Unknown objects</h2>
      <p className="mt-3 max-w-3xl text-sm leading-[1.9] text-muted">
        Objects recovered or encountered in the realm whose nature is not established. They are not
        automatically technology: several may be formations, tools, living structures, or filings with
        mass. Proposed natures are labelled as proposals.
      </p>
      <div className="mt-5 space-y-5">
        {unknownObjects.map((object) => (
          <RealmArticle
            key={object.id}
            id={object.id}
            title={object.name}
            classification={object.classification}
            meta={[["Proposed natures", object.proposedNatures.join(" · ")]]}
            relatedIds={object.relatedIds}
          >
            <RealmParagraphs paragraphs={[object.description]} />
            <div className="grid gap-5 sm:grid-cols-2">
              <RealmList label="Established facts" items={object.establishedFacts} />
              <RealmList label="Unknowns" items={object.unknowns} />
            </div>
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
