import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmList, RealmParagraphs } from "@/components/omniverse/realm-article";
import { unexplainedPhenomena } from "@/lib/data/omniverse-archive";

export const metadata: Metadata = {
  title: "Unexplained Phenomena",
  description:
    "Events in the Omniverse that resist explanation: observation duplication, spatial absence, identity displacement, non-linear sequences and reality inconsistencies — most of them unresolved.",
};

export default function UnexplainedPhenomenaPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Discoveries"
        eyebrow="Unexplained phenomena"
        title="Unexplained phenomena"
        description="Events, not objects: duplications, absences, displacements and inconsistencies that happen to the expedition's records as much as to the environment. Each entry states its symptoms, its behaviour, and the contradiction it cannot resolve — because none of them can yet."
        classification="UNRESOLVED"
        meta={`${String(unexplainedPhenomena.length).padStart(2, "0")} phenomena under investigation`}
      />

      <div className="mt-8 space-y-5">
        {unexplainedPhenomena.map((phenomenon) => (
          <RealmArticle
            key={phenomenon.id}
            id={phenomenon.id}
            title={phenomenon.name}
            classification={phenomenon.classification}
            meta={[["Category", phenomenon.category]]}
            relatedIds={phenomenon.relatedIds}
          >
            <RealmList label="Symptoms" items={phenomenon.symptoms} />
            <RealmParagraphs paragraphs={[phenomenon.behaviour]} />
            <p className="mt-3 max-w-4xl border-l border-magenta/50 pl-3 text-xs leading-relaxed text-muted">
              <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-magenta">
                The contradiction:{" "}
              </span>
              {phenomenon.contradiction}
            </p>
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
