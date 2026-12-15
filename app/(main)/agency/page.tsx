import type { Metadata } from "next";
import Image from "next/image";
import { Fingerprint, Radar, ShieldCheck, Telescope, Users } from "lucide-react";
import { agencies } from "@/lib/agencies";
import { site } from "@/lib/site";
import { ClearanceBadge } from "@/components/ui/badges";
import { Reveal } from "@/components/ui/reveal";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export const metadata: Metadata = {
  title: "The Agency",
  description:
    "History, mandate, divisions, security classifications and leadership of the Interdimensional Exploration Agency.",
};

const mandates = [
  { icon: Telescope, title: "Discover", text: "Find alternate realities and confirm them against the baseline." },
  { icon: Radar, title: "Map", text: "Chart unknown dimensions and update the continuum index." },
  { icon: Fingerprint, title: "Investigate", text: "Study anomalies before they study us." },
  { icon: Users, title: "Contact", text: "Establish relations with civilizations where relations are possible." },
  { icon: ShieldCheck, title: "Contain", text: "Prevent catastrophic dimensional instability. The mandate that now consumes everything else." },
];

export default function AgencyPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <Breadcrumbs items={[{ label: "The Agency" }]} />

      <header className="mt-6 grid gap-10 border-b border-line pb-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow">Official organization file</p>
          <h1 className="headline mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl">
            Interdimensional <span className="text-gradient">Exploration Agency</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">
            Founded in 2847 after the Carrier Zero detection. The I.E.A. catalogues realities,
            investigates anomalies, negotiates contact and, since 2855, maintains a containment
            operation on the baseline border.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <ClearanceBadge level="RESTRICTED" />
            <span className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-dim">
              {site.agency} · {site.cycle}
            </span>
          </div>
        </div>
        <div className="relative aspect-[5/4] overflow-hidden border border-line">
          <Image
            src="/images/agency-operations.jpg"
            alt={agencies.operationsImageAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
            className="object-cover opacity-70"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/40" />
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 font-display text-[0.52rem] tracking-[0.2em] uppercase text-muted">
            <span>Directorate seal</span>
            <span className="text-cyan">Est. 2847</span>
          </div>
        </div>
      </header>

      {/* History */}
      <section aria-labelledby="history-title" className="mt-16 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow">Origin</p>
          <h2 id="history-title" className="headline mt-3 text-3xl text-ink">
            The founding discovery
          </h2>
        </div>
        <div className="space-y-5 text-sm leading-[1.9] text-muted sm:text-base">
          <p>
            In 2847, a narrow-band signal was detected originating from a reality that could not be
            registered against the baseline. It carried fragments of a continuum map and evidence
            that some realities were beginning to overlap. The signal was catalogued as
            <span className="text-ink"> ANO-004</span> and archived as <span className="text-ink">TRX-001</span>, Carrier Zero.
          </p>
          <p>
            The agency was chartered within the same cycle. Its first decade produced one ratified
            treaty, five catalogued realities and a growing suspicion that the signal had not been
            addressed to the agency at all, since the agency did not yet exist when it was sent.
          </p>
          <p>
            By 2855, the Overlap had exceeded its containment model and the Directorate had reclassified
            it as an active incident. The archive you are reading was opened to recruits in 2857.
          </p>
        </div>
      </section>

      {/* Mandates */}
      <section aria-labelledby="mandate-title" className="mt-20">
        <p className="eyebrow">Mandate</p>
        <h2 id="mandate-title" className="headline mt-3 text-3xl text-ink">
          Five standing objectives
        </h2>
        <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {mandates.map((mandate, i) => (
            <div key={mandate.title} className="bg-abyss/80 p-5">
              <div className="flex items-center justify-between">
                <mandate.icon aria-hidden="true" className="size-5 text-cyan" />
                <span className="font-display text-[0.55rem] tracking-[0.2em] text-dim">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-6 font-display text-sm tracking-[0.14em] uppercase text-ink">{mandate.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted">{mandate.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Divisions */}
      <section aria-labelledby="divisions-title" className="mt-20">
        <p className="eyebrow">Structure</p>
        <h2 id="divisions-title" className="headline mt-3 text-3xl text-ink">
          Exploration divisions
        </h2>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {agencies.divisions.map((division) => (
            <li key={division.code} className="grid gap-2 py-5 sm:grid-cols-[6rem_16rem_1fr] sm:items-baseline sm:gap-6">
              <span className="font-display text-[0.6rem] tracking-[0.22em] text-cyan">{division.code}</span>
              <h3 className="font-display text-sm text-ink">{division.name}</h3>
              <p className="text-xs leading-relaxed text-muted">{division.remit}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Classifications */}
      <section aria-labelledby="clearance-title" className="mt-20">
        <p className="eyebrow">Security</p>
        <h2 id="clearance-title" className="headline mt-3 text-3xl text-ink">
          Classification levels
        </h2>
        <div className="mt-8 overflow-x-auto border border-line">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-abyss/60 font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
                <th scope="col" className="px-4 py-3">Level</th>
                <th scope="col" className="px-4 py-3">Handling</th>
              </tr>
            </thead>
            <tbody>
              {agencies.classifications.map((item) => (
                <tr key={item.level} className="border-b border-line last:border-b-0">
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="font-display text-[0.6rem] tracking-[0.18em]" style={{ color: item.color }}>
                      {item.level}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs leading-relaxed text-muted">{item.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Leadership */}
      <section aria-labelledby="leadership-title" className="mt-20">
        <p className="eyebrow">Directorate</p>
        <h2 id="leadership-title" className="headline mt-3 text-3xl text-ink">
          Agency leadership
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {agencies.directorate.map((person, i) => (
            <Reveal key={person.name} delay={i * 0.03}>
              <article className="h-full border border-line bg-abyss/60 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">Officer {String(i + 1).padStart(2, "0")}</span>
                  <ClearanceBadge level={person.clearance as "EYES ONLY"} />
                </div>
                <h3 className="mt-4 font-display text-base text-ink">{person.name}</h3>
                <p className="mt-1 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">{person.role}</p>
                <p className="mt-3 text-xs leading-relaxed text-muted">{person.note}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section aria-labelledby="timeline-title" className="mt-20">
        <p className="eyebrow">Record</p>
        <h2 id="timeline-title" className="headline mt-3 text-3xl text-ink">
          Historical events
        </h2>
        <ol className="mt-8 border-l border-line">
          {agencies.timeline.map((item) => (
            <li key={item.year} className="relative pb-7 pl-6 last:pb-0">
              <span aria-hidden="true" className="absolute -left-[4.5px] top-1.5 size-2 rounded-full border border-cyan bg-void" />
              <span className="font-display text-[0.6rem] tracking-[0.22em] text-cyan">{item.year}</span>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted">{item.event}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
