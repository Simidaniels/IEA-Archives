import type { Metadata } from "next";
import Link from "next/link";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmParagraphs } from "@/components/omniverse/realm-article";
import { realmLink } from "@/lib/omniverse";
import { signalRecords, unknownObjects } from "@/lib/data/omniverse-archive";
import { unknownStructures as structures } from "@/lib/data/omniverse-realm";

export const metadata: Metadata = {
  title: "The Other Arrival",
  description:
    "Evidence suggesting the Wayfarer was not the first vessel to cross into the Omniverse — prepared harbours, unsent letters, future-addressed signals, and a second horizon approaching back.",
};

const EVIDENCE_IDS = ["UOB-002", "UST-008", "SIG-004", "OBS-008"] as const;

export default function OtherArrivalPage() {
  const secondHorizon = structures.find((s) => s.id === "UST-008");
  const unsentLetters = unknownObjects.find((o) => o.id === "UOB-002");
  const futureSignals = signalRecords.find((s) => s.id === "SIG-004");

  return (
    <div className="mx-auto max-w-[1100px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Restricted"
        eyebrow="The Other Arrival"
        title="The Other Arrival"
        description="Evidence suggests the Wayfarer may not have been the first vessel to cross into this environment. No previous expedition is recorded anywhere in the expedition's own records. The evidence does not say who arrived before it. It says the environment was ready."
        classification="FORBIDDEN"
        meta="Sealed synthesis · arrival evidence"
      />

      <section className="mt-8 space-y-4">
        <p className="text-sm leading-[1.9] text-muted">
          Four exhibits carry the argument, and the archivist presents them in ascending order of discomfort:
          letters addressed to berths not yet assigned (UOB-002); routing tables for receivers that do not
          exist yet (SIG-004); a second ring at the survey limit approaching at a matching rate (UST-008);
          and an observation suspended because the instruments began returning the expedition&apos;s own
          approach vector, from the other side (OBS-008).
        </p>
        <p className="text-sm leading-[1.9] text-muted">
          None of the four establishes a predecessor. Together they describe a place that keeps arrangements —
          harbours, mail, mirrors — for arrivals it has already hosted or confidently expects. The
          expedition&apos;s position, minuted in Cycle 09, is that the distinction does not currently matter
          and may never be available to matter. The sealed inventory (OVD-006 in the legacy Outer Void file)
          remains gated behind the Null Signature discovery (DSC-017); this page does not summarise it.
        </p>
      </section>

      <div className="mt-8 space-y-5">
        {unsentLetters ? (
          <RealmArticle id={unsentLetters.id} title={unsentLetters.name} classification={unsentLetters.classification} relatedIds={unsentLetters.relatedIds}>
            <RealmParagraphs paragraphs={[unsentLetters.description]} />
          </RealmArticle>
        ) : null}
        {futureSignals ? (
          <RealmArticle id={futureSignals.id} title={futureSignals.title} classification={futureSignals.classification} relatedIds={futureSignals.relatedIds}>
            <p className="text-sm leading-[1.9] text-ink/90">{futureSignals.summary}</p>
            <RealmParagraphs paragraphs={[futureSignals.detail]} />
          </RealmArticle>
        ) : null}
        {secondHorizon ? (
          <RealmArticle id={secondHorizon.id} title={secondHorizon.name} classification={secondHorizon.classification} relatedIds={secondHorizon.relatedIds}>
            <RealmParagraphs paragraphs={[secondHorizon.appearance]} />
          </RealmArticle>
        ) : null}
      </div>

      <p className="mt-6 text-xs leading-relaxed text-dim">
        Who or what arrived before the Wayfarer is not established anywhere in this archive, and this page
        does not speculate beyond its exhibits. Related:{" "}
        {EVIDENCE_IDS.map((id) => {
          const link = realmLink(id);
          return link ? (
            <Link key={id} href={link.href} className="mr-2 text-cyan underline underline-offset-4 hover:text-ink">
              {link.name} ({id})
            </Link>
          ) : null;
        })}
      </p>
    </div>
  );
}
