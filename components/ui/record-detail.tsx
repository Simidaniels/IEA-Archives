import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { AnyRecord } from "@/lib/data";
import { entityLabels } from "@/lib/data";
import type { DetailSection } from "@/lib/detail";
import type { EntityType, Threat } from "@/lib/types";
import { ClearanceBadge, DataChip, StatusPill, ThreatBadge } from "./badges";
import { Breadcrumbs } from "./breadcrumbs";
import { RelatedRecords } from "./related-records";
import { RecordVisual } from "./record-visual";
import { SignalWaveform } from "./signal-waveform";
import { Redaction } from "./redaction";
import { SealedDossier } from "@/components/universes/sealed-dossier";
import type { VisualKind } from "./specimen-visual";

interface RecordDetailProps {
  record: AnyRecord;
  type: EntityType;
  sections: DetailSection[];
  related: { record: AnyRecord; type: EntityType }[];
  backHref: string;
  backLabel: string;
  threat?: Threat;
  /** When present, the body and sections stay sealed until these discoveries. */
  sealed?: { requires: string[] };
}

function visualFor(record: AnyRecord, type: EntityType): { kind?: VisualKind; subtype?: string } {
  if (type === "species" && "category" in record) return { kind: "species", subtype: record.category };
  if (type === "city" && "locationType" in record) return { kind: "city", subtype: record.locationType };
  if (type === "vessel" && "shipClass" in record) return { kind: "vessel", subtype: record.shipClass };
  if (type === "station" && "stationClass" in record) return { kind: "station", subtype: record.stationClass };
  return {};
}

function DossierBody({ record, type, sections }: Pick<RecordDetailProps, "record" | "type" | "sections">) {
  return (
    <>
      {type === "transmission" ? (
        <div className="mt-8 border border-line bg-void/60 p-4">
          <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan/80">
            Recovered waveform — {record.id}
          </p>
          <SignalWaveform className="mt-3 h-24 w-full" amplitude={0.8} />
        </div>
      ) : null}

      <div className="mt-8 space-y-5 border-l border-line pl-5 sm:pl-6">
        {record.body.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="text-sm leading-[1.9] text-muted">
            {paragraph}
          </p>
        ))}
      </div>

      <div className="mt-12 space-y-10">
        {sections.map((section) => (
          <section key={section.title} aria-labelledby={`section-${section.title.replaceAll(" ", "-").toLowerCase()}`}>
            <h2
              id={`section-${section.title.replaceAll(" ", "-").toLowerCase()}`}
              className="mb-4 flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan"
            >
              <span aria-hidden="true" className="h-px w-6 bg-cyan/60" />
              {section.title}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mb-3 text-sm leading-[1.9] text-muted">
                {paragraph}
              </p>
            ))}
            {section.redacted ? (
              <div className="border border-line bg-void/60 p-4">
                <p className="mb-3 font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">
                  Excerpt redacted — select the bar to declassify
                </p>
                <p className="text-sm leading-relaxed text-ink">
                  <Redaction>{section.redacted}</Redaction>
                </p>
              </div>
            ) : null}
            {section.fields ? (
              <dl className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
                {section.fields.map((field) => (
                  <div key={field.label} className="bg-abyss/80 p-4">
                    <dt className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">{field.label}</dt>
                    <dd className="mt-1.5 text-sm text-ink">{field.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {section.list ? (
              <ul className="space-y-2.5">
                {section.list.map((entry) => (
                  <li key={entry} className="flex gap-3 text-sm leading-relaxed text-muted">
                    <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-cyan/70" />
                    {entry}
                  </li>
                ))}
              </ul>
            ) : null}
            {section.links ? (
              <ul className="grid gap-2 sm:grid-cols-2">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex h-full flex-col gap-1 border border-line bg-abyss/50 px-4 py-3 transition-colors hover:border-cyan/50"
                    >
                      <span className="font-display text-[0.7rem] tracking-[0.08em] text-ink transition-colors group-hover:text-cyan">
                        {link.label}
                      </span>
                      {link.note ? (
                        <span className="text-[0.65rem] uppercase tracking-[0.12em] text-dim">{link.note}</span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}

/** Shared dossier template used by every detail route. */
export function RecordDetail({
  record,
  type,
  sections,
  related,
  backHref,
  backLabel,
  threat,
  sealed,
}: RecordDetailProps) {
  const visual = visualFor(record, type);

  return (
    <article className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-8 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Breadcrumbs items={[{ label: backLabel, href: backHref }, { label: record.name }]} />
        <Link
          href={backHref}
          className="group inline-flex items-center gap-2 font-display text-[0.6rem] tracking-[0.2em] uppercase text-muted transition-colors hover:text-cyan"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          Return to index
        </Link>
      </div>

      <header className="relative mt-6 overflow-hidden border border-line">
        <div className="relative h-[16rem] sm:h-[22rem] lg:h-[26rem]">
          <RecordVisual
            id={record.id}
            name={record.name}
            image={record.image}
            imageAlt={record.imageAlt}
            kind={visual.kind}
            subtype={visual.subtype}
            priority
            sizes="100vw"
            variant="hero"
            className="opacity-60"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-void via-void/40 to-void/10" />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan/60 to-transparent" />
        </div>
        <div className="relative -mt-24 px-5 pb-6 sm:-mt-28 sm:px-8 sm:pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-[0.62rem] tracking-[0.26em] uppercase text-cyan">{record.id}</span>
            <span aria-hidden="true" className="text-dim">/</span>
            <span className="font-display text-[0.6rem] tracking-[0.22em] uppercase text-muted">
              {entityLabels[type]}
            </span>
            <ClearanceBadge level={record.classification} className="ml-1" />
            {threat ? <ThreatBadge threat={threat} /> : null}
          </div>
          <h1 className="headline mt-4 max-w-4xl text-4xl text-ink sm:text-5xl lg:text-6xl">{record.name}</h1>
          <p className="mt-3 font-display text-[0.62rem] tracking-[0.24em] uppercase text-muted">{record.designation}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <StatusPill status={record.status} />
            <span className="font-display text-[0.58rem] tracking-[0.2em] uppercase text-dim">
              First recorded — {record.discovered}
            </span>
          </div>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div className="min-w-0">
          <p className="text-lg leading-relaxed text-ink/90 sm:text-xl">{record.summary}</p>

          {sealed ? (
            <SealedDossier requires={sealed.requires}>
              <DossierBody record={record} type={type} sections={sections} />
            </SealedDossier>
          ) : (
            <DossierBody record={record} type={type} sections={sections} />
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-abyss/60">
            <h2 className="border-b border-line px-4 py-3 font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">
              Record Metadata
            </h2>
            <dl className="divide-y divide-line">
              {record.meta.map((field) => (
                <div key={field.label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                  <dt className="font-display text-[0.52rem] tracking-[0.16em] uppercase text-dim">{field.label}</dt>
                  <dd className="text-right text-xs text-ink">{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border border-line p-4">
            <h2 className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Index Tags</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {record.tags.map((tag) => (
                <DataChip key={tag}>{tag}</DataChip>
              ))}
            </div>
          </div>

          <div className="border border-line p-4">
            <h2 className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Outgoing Links</h2>
            <ul className="mt-3 space-y-2">
              {record.relations.map((relation) => (
                <li key={`${relation.type}-${relation.id}`} className="text-xs leading-relaxed text-muted">
                  <span className="text-ink">{relation.id}</span>
                  {relation.note ? <span> — {relation.note}</span> : null}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <RelatedRecords items={related} />
    </article>
  );
}
