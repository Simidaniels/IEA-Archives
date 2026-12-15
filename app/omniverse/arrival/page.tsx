import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { wayfarerArrival } from "@/lib/data/omniverse-archive";

export const metadata: Metadata = {
  title: "The Arrival — IEA-EXPLORER-01",
  description:
    "The Wayfarer's crossing record: wormhole traversal, dimensional instability, crash report, damage assessment and first observations in the Omniverse.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 border border-violet/25 bg-black/60 p-5">
      <h2 className="font-display text-[0.62rem] tracking-[0.26em] uppercase text-violet-300">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function ArrivalPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="The Arrival"
        eyebrow="Wayfarer expedition record"
        title={`${wayfarerArrival.designation} — ${wayfarerArrival.name}`}
        description="The crossing, filed by the expedition that survived it: hyperdrive achieved and lost, a wormhole traversed, instability fought, a crash landed — and a message waiting on the far side. The vessel is not flight-ready. Nothing about its condition has been upgraded since the day it happened."
        meta="Arrival record · damaged vessel · recovery ongoing"
      />

      <blockquote className="mt-8 border border-violet/40 bg-black/80 px-5 py-6 text-center">
        <p className="font-display text-xl tracking-[0.3em] text-ink uppercase sm:text-2xl">
          {wayfarerArrival.message}
        </p>
        <cite className="mt-2 block font-mono text-[0.62rem] tracking-[0.2em] text-dim uppercase not-italic">
          Received at crossing terminus · source unidentified · see The Presence
        </cite>
      </blockquote>

      <Section title="Crossing history">
        <ol className="space-y-2.5">
          {wayfarerArrival.crossingHistory.map((entry, index) => (
            <li key={entry.slice(0, 40)} className="flex gap-3 text-sm leading-[1.9] text-muted">
              <span className="font-display text-[0.62rem] text-violet-300">{String(index + 1).padStart(2, "0")}</span>
              <span>{entry}</span>
            </li>
          ))}
        </ol>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Wormhole traversal">
          <p className="text-sm leading-[1.9] text-muted">{wayfarerArrival.wormholeTraversal}</p>
        </Section>
        <Section title="Dimensional instability">
          <p className="text-sm leading-[1.9] text-muted">{wayfarerArrival.dimensionalInstability}</p>
        </Section>
      </div>

      <Section title="Crash report">
        <p className="text-sm leading-[1.9] text-muted">{wayfarerArrival.crashReport}</p>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Damage assessment">
          <ul className="space-y-2">
            {wayfarerArrival.damageAssessment.map((item) => (
              <li key={item.slice(0, 40)} className="flex gap-2 text-sm leading-relaxed text-muted">
                <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-magenta/80" />
                {item}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Navigation failure & recovery">
          <p className="text-sm leading-[1.9] text-muted">{wayfarerArrival.navigationFailure}</p>
          <p className="mt-3 text-sm leading-[1.9] text-ink/85">
            <span className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">Recovery status: </span>
            {wayfarerArrival.recoveryStatus}
          </p>
        </Section>
      </div>

      <Section title="First observations">
        <ul className="space-y-2">
          {wayfarerArrival.firstObservations.map((item) => (
            <li key={item.slice(0, 40)} className="flex gap-2 text-sm leading-relaxed text-muted">
              <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-cyan" />
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-dim">
          The vessel remains in the Known Boundary, damaged and under repair with local assistance. Its
          condition is reflected throughout this archive: instruments are provisional, charts are dated,
          and several records in this destination were filed from a ship that cannot leave.
        </p>
      </Section>
    </div>
  );
}
