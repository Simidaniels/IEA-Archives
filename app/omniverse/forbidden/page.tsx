import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmParagraphs } from "@/components/omniverse/realm-article";
import {
  observationRecords,
  unexplainedPhenomena,
  unknownObjects,
} from "@/lib/data/omniverse-archive";
import { unknownLocations, unknownStructures } from "@/lib/data/omniverse-realm";

export const metadata: Metadata = {
  title: "Forbidden Observations",
  description:
    "Realm records under standing restriction: the Second Horizon Ring, the Edge That Recedes, the Second Horizon Fragment, and the suspended long-baseline survey.",
};

export default function ForbiddenObservationsPage() {
  const forbiddenStructures = unknownStructures.filter((s) => s.classification === "FORBIDDEN");
  const forbiddenLocations = unknownLocations.filter((l) => l.classification === "FORBIDDEN");
  const forbiddenObjects = unknownObjects.filter((o) => o.classification === "FORBIDDEN");
  const forbiddenObservations = observationRecords.filter((o) => o.classification === "FORBIDDEN");
  const forbiddenPhenomena = unexplainedPhenomena.filter((p) => p.classification === "FORBIDDEN");

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Restricted"
        eyebrow="Forbidden observations"
        title="Forbidden observations"
        description="Records the expedition is barred from pursuing: approach to the Outer Unknown is prohibited, interaction with the Second Horizon Fragment is suspended, and the long-baseline survey was stopped by its own instruments. Summaries below are the maximum the standing orders permit."
        classification="FORBIDDEN"
        meta="Standing prohibition · summaries only"
      />

      <div className="mt-8 space-y-5">
        {forbiddenStructures.map((structure) => (
          <RealmArticle key={structure.id} id={structure.id} title={structure.name} classification={structure.classification} relatedIds={structure.relatedIds}>
            <RealmParagraphs paragraphs={[structure.appearance]} />
            <p className="mt-2 max-w-4xl text-xs leading-relaxed text-magenta/90">
              Observation suspended by expedition order. Known properties are on file in the Unknown
              Structures registry; pursuit is forbidden.
            </p>
          </RealmArticle>
        ))}
        {forbiddenLocations.map((location) => (
          <RealmArticle key={location.id} id={location.id} title={location.name} classification={location.classification} relatedIds={location.relatedIds}>
            <RealmParagraphs paragraphs={[location.appearance]} />
            <p className="mt-2 max-w-4xl text-xs leading-relaxed text-magenta/90">
              Approach prohibited under standing orders (WFL-06). The Edge That Recedes is approached by
              instruments only, and the instruments report it receding at matching speed.
            </p>
          </RealmArticle>
        ))}
        {forbiddenObjects.map((object) => (
          <RealmArticle key={object.id} id={object.id} title={object.name} classification={object.classification} relatedIds={object.relatedIds}>
            <RealmParagraphs paragraphs={[object.description]} />
            <p className="mt-2 max-w-4xl text-xs leading-relaxed text-magenta/90">
              Stored unexamined beyond inventory photographs. Interaction forbidden pending review that has
              not been scheduled.
            </p>
          </RealmArticle>
        ))}
        {forbiddenObservations.map((observation) => (
          <RealmArticle
            key={observation.id}
            id={observation.id}
            title={observation.title}
            classification={observation.classification}
            meta={[
              ["Reliability", observation.reliability],
              ["Date", observation.date],
              ["Source", observation.source],
            ]}
            relatedIds={observation.relatedIds}
          >
            <p className="text-sm leading-[1.9] text-ink/90">{observation.summary}</p>
            <p className="mt-2 max-w-4xl text-xs leading-relaxed text-magenta/90">
              Survey suspended by expedition order (OBS-008). Full detail is retained in the observation
              record; pursuit of its subject is forbidden.
            </p>
          </RealmArticle>
        ))}
        {forbiddenPhenomena.map((phenomenon) => (
          <RealmArticle key={phenomenon.id} id={phenomenon.id} title={phenomenon.name} classification={phenomenon.classification} relatedIds={phenomenon.relatedIds}>
            <RealmParagraphs paragraphs={[phenomenon.behaviour]} />
          </RealmArticle>
        ))}
      </div>

      <p className="mt-8 max-w-3xl border-l border-magenta/50 pl-4 text-xs leading-relaxed text-muted">
        Forbidden is a behavioural classification, not a quality judgement: these are among the best-attested
        records in the realm. The prohibition is on approach and interaction, because the expedition&apos;s
        experience is that the region answers approach — accurately, politely, and in advance.
      </p>
    </div>
  );
}
