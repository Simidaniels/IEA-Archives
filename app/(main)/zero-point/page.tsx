import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, Lock, Telescope } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { ClearanceBadge } from "@/components/ui/badges";
import { getRecord, recordHref, blackArchives, expeditions, experiments } from "@/lib/data";
import { zeroPointFiles, zeroPointTimeline } from "@/lib/data/zero-point";
import { zeroPointEvidence } from "@/lib/data/zero-point-evidence";
import { EvidenceArchive, type EvidenceArchiveItem } from "@/components/ui/evidence-archive";

export const metadata: Metadata = {
  title: "The Zero Point Investigation",
  description:
    "A standalone I.E.A. investigation into the datum the entire multiverse archive is measured from, and the evidence that the datum has moved.",
};

export default function ZeroPointPage() {
  const evidenceItems: EvidenceArchiveItem[] = zeroPointEvidence.map((evidence) => ({
    id: evidence.id,
    title: evidence.title,
    category: evidence.category,
    classification: evidence.classification,
    reliability: evidence.reliability,
    status: evidence.status,
    summary: evidence.summary,
    description: evidence.description,
    source: evidence.source,
    location: evidence.location,
    date: evidence.date,
    zeroPointConnection: evidence.zeroPointConnection,
    requiresDiscoveryId: evidence.requiresDiscoveryId ?? null,
    linked: evidence.linkedIds.flatMap((id) => {
      const hit = getRecord(id);
      return hit ? [{ id, name: hit.record.name, href: recordHref(hit.type, hit.record.slug) }] : [];
    }),
  }));

  const unresolvedExpeditions = expeditions.filter(
    (expedition) =>
      expedition.status === "CONTACT LOST" ||
      !expedition.investigationStatus.startsWith("RECOVERED"),
  );
  const secretResearch = experiments.filter((experiment) => experiment.technologyIds.includes("TECH-001"));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Zero Point"
        eyebrow="Datum investigation"
        title="The Zero Point"
        description="Every reality in the archive is indexed against a coordinate the agency calls the Zero Point. The coordinate was adopted in eleven minutes from a signal nobody has explained, and a routine recalculation found that it had moved."
        classification="EYES ONLY"
        meta="Working group file - 06 findings - open"
      />

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-3">
        <div className="bg-abyss/80 p-4">
          <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">Datum</p>
          <p className="mt-1 text-sm text-ink">0.0 / 0.0 / 0.0</p>
          <p className="mt-1 text-[0.62rem] uppercase tracking-[0.14em] text-dim">never directly observed</p>
        </div>
        <div className="bg-abyss/80 p-4">
          <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">Measured drift</p>
          <p className="mt-1 text-sm text-ink">0.4 mm</p>
          <p className="mt-1 text-[0.62rem] uppercase tracking-[0.14em] text-dim">2854 - classified</p>
        </div>
        <div className="bg-abyss/80 p-4">
          <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">Files</p>
          <p className="mt-1 text-sm text-ink">{String(zeroPointFiles.length).padStart(2, "0")} findings</p>
          <p className="mt-1 text-[0.62rem] uppercase tracking-[0.14em] text-dim">one recommendation unsent</p>
        </div>
      </div>

      <section aria-labelledby="timeline-title" className="mt-12">
        <div className="flex items-center gap-3">
          <Compass aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="timeline-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Investigation timeline
          </h2>
        </div>
        <ol className="mt-5 border-l border-line">
          {zeroPointTimeline.map((entry) => (
            <li key={entry.year} className="relative pb-6 pl-6 last:pb-0">
              <span aria-hidden="true" className="absolute top-1.5 -left-1.5 size-3 rotate-45 border border-cyan bg-void" />
              <p className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">{entry.year}</p>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">{entry.entry}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="files-title" className="mt-14">
        <div className="flex items-center gap-3">
          <Telescope aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="files-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Findings
          </h2>
        </div>
        <div className="mt-5 space-y-5">
          {zeroPointFiles.map((file) => (
            <article key={file.id} id={file.id} className="border border-line bg-abyss/60">
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-5">
                <div>
                  <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-dim">
                    {file.id} - {file.era}
                  </p>
                  <h3 className="mt-1 font-display text-xl text-ink">{file.title}</h3>
                </div>
                <ClearanceBadge level={file.classification} />
              </header>
              <div className="p-5">
                <p className="text-sm leading-[1.9] text-ink/90">{file.summary}</p>
                <div className="mt-4 space-y-3 border-l border-line pl-4">
                  {file.body.map((paragraph) => (
                    <p key={paragraph.slice(0, 40)} className="text-sm leading-[1.9] text-muted">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                  <div>
                    <p className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-cyan/80">
                      Supporting evidence
                    </p>
                    <ul className="mt-2 space-y-2">
                      {file.evidence.map((item) => (
                        <li key={item} className="flex gap-2 text-xs leading-relaxed text-muted">
                          <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-cyan/70" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-cyan/80">
                      Linked records
                    </p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {file.linkedIds.map((id) => {
                        const hit = getRecord(id);
                        if (!hit) {
                          return (
                            <li key={id} className="border border-line px-2 py-1 text-[0.62rem] text-dim">
                              {id}
                            </li>
                          );
                        }
                        return (
                          <li key={id}>
                            <Link
                              href={recordHref(hit.type, hit.record.slug)}
                              className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/50 hover:text-cyan"
                            >
                              {hit.record.name}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="zp-evidence-title" className="mt-14">
        <div className="flex items-center gap-3">
          <Compass aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="zp-evidence-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Evidence archive
          </h2>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-[1.9] text-muted">
          Twelve evidence records spanning dimensional readings, contradictory documents, recovered artefacts
          and forbidden discoveries. Sealed records open when their gating discovery is unlocked — through
          the travel simulator, the scanner, case files or the archive itself. Progression is the point:
          the thread is assembled by the investigator, not handed over.
        </p>
        <div className="mt-5">
          <EvidenceArchive items={evidenceItems} />
        </div>
      </section>

      <section aria-labelledby="zp-missing-title" className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Compass aria-hidden="true" className="size-4 text-cyan" />
            <h2 id="zp-missing-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
              Missing expeditions
            </h2>
          </div>
          <Link
            href="/missing-expeditions"
            className="inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
          >
            Full investigation archive
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {unresolvedExpeditions.map((expedition) => (
            <li key={expedition.id}>
              <Link
                href={`/expeditions/${expedition.slug}`}
                className="group block h-full border border-line bg-abyss/60 p-4 transition-colors hover:border-cyan/50"
              >
                <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
                  {expedition.id} · {expedition.status}
                </span>
                <span className="mt-1.5 block font-display text-base text-ink transition-colors group-hover:text-cyan">
                  {expedition.name}
                </span>
                <span className="mt-1 block text-xs leading-relaxed text-muted">{expedition.summary}</span>
                <span className="mt-2 block text-[0.65rem] uppercase tracking-[0.14em] text-dim">
                  {expedition.investigationStatus}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="zp-secret-title" className="mt-14">
        <div className="flex items-center gap-3">
          <Lock aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="zp-secret-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Secret research records
          </h2>
        </div>
        <p className="mt-3 max-w-3xl text-sm leading-[1.9] text-muted">
          The agency&apos;s own sealed research touches the Zero Point thread more often than its public
          records admit — Reality Engine investigations, suppressed gateway experiments and files whose
          classification exceeds their contents. The Black Archive holdings and the Reality Engine
          programme are listed here because the thread runs through them.
        </p>
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="border border-line bg-abyss/60 p-5">
            <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-cyan/80">
              Black archive holdings
            </p>
            <ul className="mt-3 space-y-2">
              {blackArchives.map((file) => (
                <li key={file.id}>
                  <Link
                    href={`/black-archives/${file.slug}`}
                    className="group flex items-baseline justify-between gap-2 text-sm text-ink transition-colors hover:text-cyan"
                  >
                    <span>
                      {file.name}
                      <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">{file.fileId}</span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-line bg-abyss/60 p-5">
            <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-cyan/80">
              Reality Engine programme (R-1)
            </p>
            <ul className="mt-3 space-y-2">
              {secretResearch.map((experiment) => (
                <li key={experiment.id}>
                  <Link
                    href={`/research/${experiment.slug}`}
                    className="group flex items-baseline justify-between gap-2 text-sm text-ink transition-colors hover:text-cyan"
                  >
                    <span>
                      {experiment.name}
                      <span className="ml-2 text-[0.62rem] uppercase tracking-[0.14em] text-dim">
                        {experiment.experimentId} · {experiment.division}
                      </span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 text-dim transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              The agency was not an innocent bystander in its own founding. Evidence ZPE-009 and ZPE-012
              remain sealed pending discovery — by design.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-line bg-void/50 p-5">
        <p className="max-w-2xl text-xs leading-relaxed text-muted">
          The Zero Point is a fictional mystery in a fictional archive. The 0.4 mm drift is a
          narrative detail, not a measurement of anything real.{" "}
          <span className="inline-flex items-center gap-1 text-dim">
            <Lock aria-hidden="true" className="size-3" /> Working-group recommendation not sent.
          </span>
        </p>
        <Link
          href="/black-archives"
          className="group inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
        >
          Black archives
          <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
