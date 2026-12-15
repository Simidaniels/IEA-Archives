import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FolderLock } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { ClearanceBadge } from "@/components/ui/badges";
import { caseFiles } from "@/lib/data/case-files";

export const metadata: Metadata = {
  title: "Classified Case Files",
  description: "Interconnected I.E.A. investigations into the multiverse's larger mysteries, with evidence that unlocks as discoveries are made.",
};

export default function CaseFilesPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Case Files"
        eyebrow="Classified intelligence"
        title="Classified case files"
        description="Investigations that do not fit a single anomaly, mission or universe. Evidence is sealed until the required discovery is logged in your explorer record, so a case reads differently the second time."
        classification="TOP SECRET"
        meta="03 cases · evidence-gated"
      />

      <ul className="mt-10 grid gap-5 lg:grid-cols-3">
        {caseFiles.map((caseFile) => (
          <li key={caseFile.id}>
            <Link href={`/case-files/${caseFile.slug}`} className="group flex h-full flex-col border border-line bg-abyss/60 p-5 transition-colors hover:border-line-strong sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-magenta">{caseFile.caseId}</span>
                <ClearanceBadge level={caseFile.classification} />
              </div>
              <FolderLock aria-hidden="true" className="mt-8 size-5 text-cyan/70" />
              <h2 className="mt-3 font-display text-xl text-ink transition-colors group-hover:text-cyan">{caseFile.title}</h2>
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted">{caseFile.summary}</p>
              <div className="mt-auto flex items-center justify-between gap-2 pt-5 font-display text-[0.52rem] tracking-[0.16em] uppercase text-dim">
                <span>{caseFile.status}</span>
                <span>{caseFile.evidence.length} evidence</span>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 font-display text-[0.55rem] tracking-[0.18em] uppercase text-cyan/80">
                Open dossier
                <ArrowUpRight aria-hidden="true" className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
