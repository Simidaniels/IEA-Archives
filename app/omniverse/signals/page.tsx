import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmParagraphs } from "@/components/omniverse/realm-article";
import { signalRecords } from "@/lib/data/omniverse-archive";

export const metadata: Metadata = {
  title: "Signal Records",
  description:
    "Transmissions and signal phenomena from the Omniverse: harmonic exchanges, pre-dated replies, held notes, routing tables for receivers that do not exist, and the rest.",
};

export default function SignalRecordsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Investigations"
        eyebrow="Signal records"
        title="Signal records"
        description="What the expedition has received, on every channel it operates and several it does not. The signals are patient, structured and — in one case — addressed to the future. Reliability is stated per record; content that remains sealed is noted as sealed."
        classification="UNRESOLVED"
        meta={`${String(signalRecords.length).padStart(2, "0")} signal records`}
      />

      <div className="mt-8 space-y-5">
        {signalRecords.map((signal) => (
          <RealmArticle
            key={signal.id}
            id={signal.id}
            title={signal.title}
            classification={signal.classification}
            meta={[
              ["Reliability", signal.reliability],
              ["Date", signal.date],
            ]}
            relatedIds={signal.relatedIds}
          >
            <p className="text-sm leading-[1.9] text-ink/90">{signal.summary}</p>
            <RealmParagraphs paragraphs={[signal.detail]} />
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
