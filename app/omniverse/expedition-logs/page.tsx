import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmParagraphs } from "@/components/omniverse/realm-article";
import { expeditionLogs } from "@/lib/data/omniverse-archive";

export const metadata: Metadata = {
  title: "Expedition Logs",
  description:
    "The Wayfarer's expedition logs from the Omniverse: landing, first survey, the margins, the wall, the memory, and the standing orders.",
};

export default function ExpeditionLogsPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Investigations"
        eyebrow="Expedition logs"
        title="Expedition logs"
        description="IEA-EXPLORER-01 'The Wayfarer', from landing field to standing orders. The logs are the expedition's own words — including the entries it no longer believes it wrote, filed without amendment."
        classification="PARTIALLY UNDERSTOOD"
        meta={`${String(expeditionLogs.length).padStart(2, "0")} log sections`}
      />

      <div className="mt-8 space-y-5">
        {expeditionLogs.map((log) => (
          <RealmArticle
            key={log.id}
            id={log.id}
            title={log.title}
            classification={log.classification}
            meta={[["Cycle", log.cycle]]}
            relatedIds={log.relatedIds}
          >
            <p className="text-sm leading-[1.9] text-ink/90">{log.summary}</p>
            <RealmParagraphs paragraphs={[log.detail]} />
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
