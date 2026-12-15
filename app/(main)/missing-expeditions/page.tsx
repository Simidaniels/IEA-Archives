import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { RecordCard } from "@/components/ui/record-card";
import { expeditions } from "@/lib/data";
import { toExplorerItems } from "@/lib/explore-data";

export const metadata: Metadata = {
  title: "Missing Expeditions",
  description:
    "Open investigations into expeditions that did not return, returned changed, or are contradicted by their own records — including the Zero Point thread expeditions.",
};

const HOMEWORLD_NOTE =
  "This archive gathers every unresolved expedition record. Recovered expeditions with closed investigations stay in the Expeditions archive; anything the agency still cannot close is filed here.";

/** Expeditions whose investigations remain open or whose crews did not return complete. */
function isUnresolved(investigationStatus: string, status: string): boolean {
  if (status === "CONTACT LOST") return true;
  if (investigationStatus.startsWith("RECOVERED")) return false;
  return /SEALED|QUARANTINED|CLASSIFIED|^OPEN/.test(investigationStatus);
}

export default function MissingExpeditionsPage() {
  const unresolvedIds = new Set(
    expeditions.filter((expedition) => isUnresolved(expedition.investigationStatus, expedition.status)).map((e) => e.id),
  );
  const items = toExplorerItems("expedition").filter((item) => unresolvedIds.has(item.id));
  const contactLost = expeditions.filter((e) => unresolvedIds.has(e.id) && e.status === "CONTACT LOST").length;

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Missing Expeditions"
        eyebrow="Open investigations"
        title="Missing expeditions"
        description="Crews that did not return, returned changed, or are contradicted by their own records. Several of these files connect to the Zero Point investigation; the connections are marked where the evidence supports them and left blank where it does not."
        classification="CLASSIFIED"
        meta={`${String(items.length).padStart(2, "0")} open files · ${contactLost} contact lost`}
      />

      <p className="mt-6 max-w-3xl border-l border-cyan/50 pl-4 text-sm leading-[1.9] text-muted">
        {HOMEWORLD_NOTE}
      </p>

      <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <li key={item.id}>
            <RecordCard record={item} type="expedition" className="h-full" />
          </li>
        ))}
      </ul>

      <div className="mt-10 border border-line bg-void/50 p-5">
        <p className="max-w-3xl text-xs leading-relaxed text-muted">
          Expedition records are fictional agency files. Where two records of the same expedition disagree —
          on counts, dates or outcomes — both versions are preserved, per archive policy. The Zero Point
          thread (datums, nine-minute intervals, manifest discrepancies) recurs across these files and is
          investigated on the Zero Point page.
        </p>
      </div>
    </div>
  );
}
