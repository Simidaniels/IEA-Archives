import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { chronicles } from "@/lib/data";

export const metadata: Metadata = {
  title: "Chronicles of Existence",
  description: "The historical timeline of the multiverse archive, from the first recorded anomaly to the opening of the archive.",
};

const eras = ["Pre-Agency", "Founding", "Containment"] as const;

export default function ChroniclesPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Chronicles"
        eyebrow="Historical archive"
        title="Chronicles of Existence"
        description="A timeline assembled from inherited records, Directorate decisions and one entry the agency wrote itself. Entries before 2847 are sourced from documents with a uniform redaction pattern."
        classification="OPEN"
        meta="09 entries · three eras"
      >
        <nav aria-label="Chronicle eras" className="flex flex-wrap gap-2">
          {eras.map((era) => (
            <a key={era} href={`#era-${era.toLowerCase()}`} className="border border-line px-3 py-1.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-muted transition-colors hover:border-cyan hover:text-cyan">
              {era}
            </a>
          ))}
        </nav>
      </PageHeader>

      <div className="mt-12 space-y-14">
        {eras.map((era) => {
          const entries = chronicles.filter((entry) => entry.era === era);
          if (entries.length === 0) return null;
          return (
            <section key={era} id={`era-${era.toLowerCase()}`} aria-labelledby={`era-title-${era.toLowerCase()}`} className="scroll-mt-28">
              <div className="flex items-center gap-4">
                <h2 id={`era-title-${era.toLowerCase()}`} className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
                  {era}
                </h2>
                <span className="h-px flex-1 bg-line" />
                <span className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">{entries.length} entries</span>
              </div>
              <ol className="mt-6 border-l border-line">
                {entries.map((entry) => (
                  <li key={entry.id} className="relative pb-8 pl-6 last:pb-0 sm:pl-8">
                    <span aria-hidden="true" className="absolute -left-[5px] top-1.5 size-2.5 rounded-full border border-cyan bg-void" />
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="font-display text-sm tracking-[0.2em] text-cyan">{entry.year}</span>
                      <h3 className="font-display text-lg text-ink">{entry.name}</h3>
                      <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{entry.id}</span>
                    </div>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{entry.summary}</p>
                    <Link href={`/chronicles/${entry.slug}`} className="group mt-2 inline-flex items-center gap-1.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80 transition-colors hover:text-cyan">
                      Read entry
                      <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
