import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CaseFileView } from "@/components/cases/case-file-view";
import { caseFiles } from "@/lib/data/case-files";
import { getRecord, recordHref } from "@/lib/data";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return caseFiles.map((caseFile) => ({ slug: caseFile.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const caseFile = caseFiles.find((candidate) => candidate.slug === slug);
  if (!caseFile) return { title: "Case Files" };
  return { title: `${caseFile.caseId}: ${caseFile.title}`, description: caseFile.summary };
}

export default async function CaseFilePage({ params }: Props) {
  const { slug } = await params;
  const caseFile = caseFiles.find((candidate) => candidate.slug === slug);
  if (!caseFile) notFound();

  const personnel = caseFile.assignedPersonnel.flatMap((id) => {
    const record = getRecord(id)?.record;
    return record ? [{ id: record.id, name: record.name, slug: record.slug }] : [];
  });
  const documents = caseFile.documentIds.flatMap((id) => {
    const hit = getRecord(id);
    if (!hit) return [];
    return [{ id: hit.record.id, slug: hit.record.slug, name: hit.record.name, href: recordHref(hit.type, hit.record.slug) }];
  });
  const location = getRecord(caseFile.locationId)?.record;

  return (
    <article className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-8 pb-16">
      <Breadcrumbs items={[{ label: "Case Files", href: "/case-files" }, { label: caseFile.caseId }]} />
      <header className="mt-6 border-b border-line pb-8">
        <p className="font-display text-[0.62rem] tracking-[0.26em] uppercase text-magenta">{caseFile.caseId}</p>
        <h1 className="headline mt-3 text-4xl text-ink sm:text-5xl">{caseFile.title}</h1>
        <p className="mt-2 font-display text-[0.6rem] tracking-[0.22em] uppercase text-muted">
          {location?.name ?? caseFile.locationId} · {caseFile.status}
        </p>
        <p className="mt-4 max-w-3xl text-sm leading-[1.9] text-muted sm:text-base">{caseFile.summary}</p>
      </header>
      <CaseFileView caseFile={caseFile} personnel={personnel} documents={documents} />
    </article>
  );
}
