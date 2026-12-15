import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmList, RealmParagraphs } from "@/components/omniverse/realm-article";
import { unidentifiedEntities } from "@/lib/data/omniverse-realm";

export const metadata: Metadata = {
  title: "Unidentified Entities",
  description:
    "Intelligences, patterns and presences in the Omniverse that do not resemble biological organisms — recorded by their effects, with unknowns stated as unknowns.",
};

export default function UnidentifiedEntitiesPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Discoveries"
        eyebrow="Unidentified entities"
        title="Unidentified entities"
        description="Forms of existence that do not resolve into organisms, persons or machines: non-local intelligences, self-replicating patterns, reality-responsive formations, distributed consciousnesses and observers without bodies. Abilities and origins are recorded only where evidence supports them."
        classification="UNCLASSIFIABLE"
        meta={`${String(unidentifiedEntities.length).padStart(2, "0")} entities on file`}
      />

      <div className="mt-8 space-y-5">
        {unidentifiedEntities.map((entity) => (
          <RealmArticle
            key={entity.id}
            id={entity.id}
            title={entity.name}
            classification={entity.classification}
            meta={[
              ["Designation", entity.designation],
              ["Form", entity.form],
              ["Threat assessment", entity.threatAssessment],
              ["Locations", entity.locations],
            ]}
            relatedIds={entity.relatedIds}
          >
            <RealmParagraphs paragraphs={[entity.characteristics, entity.behaviour]} />
            <div className="grid gap-5 sm:grid-cols-2">
              <RealmList label="Known appearances" items={entity.appearances} />
              <RealmList label="Observed effects" items={entity.observedEffects} />
            </div>
            <RealmList label="Related incidents" items={entity.incidents} />
            <RealmList label="Unknowns" items={entity.unknowns} />
            <RealmList label="Evidence" items={entity.evidence} />
            <p className="mt-4 max-w-4xl border-l border-violet/40 pl-3 text-xs leading-relaxed text-muted">
              <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-violet-300">
                Observation notes:{" "}
              </span>
              {entity.observationNotes}
            </p>
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
