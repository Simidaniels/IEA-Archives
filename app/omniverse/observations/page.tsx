import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmParagraphs } from "@/components/omniverse/realm-article";
import { observationRecords } from "@/lib/data/omniverse-archive";
import { realmRegions } from "@/lib/data/omniverse-realm";

export const metadata: Metadata = {
  title: "Observation Records",
  description:
    "Expedition observation records from the Omniverse: surveys, acoustic measurements, census readings and the observations that stopped.",
};

export default function ObservationRecordsPage() {
  const regionName = new Map(realmRegions.map((region) => [region.id, region.name]));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Investigations"
        eyebrow="Observation records"
        title="Observation records"
        description="What the expedition's instruments and crew recorded, in the order they recorded it — including the surveys that contradict each other and the one that was suspended. Reliability is stated per record; nothing here has been reconciled into a tidier story."
        classification="UNRESOLVED"
        meta={`${String(observationRecords.length).padStart(2, "0")} records on file`}
      />

      <div className="mt-8 space-y-5">
        {observationRecords.map((record) => (
          <RealmArticle
            key={record.id}
            id={record.id}
            title={record.title}
            classification={record.classification}
            meta={[
              ["Reliability", record.reliability],
              ["Date", record.date],
              ["Source", record.source],
              ["Region", regionName.get(record.regionId) ?? record.regionId],
            ]}
            relatedIds={record.relatedIds}
          >
            <p className="text-sm leading-[1.9] text-ink/90">{record.summary}</p>
            <RealmParagraphs paragraphs={[record.detail]} />
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
