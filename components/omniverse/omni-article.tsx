import type { ReactNode } from "react";
import Link from "next/link";
import { ClassificationBadge } from "./classification-badge";
import { omniRecordLink } from "@/lib/omniverse";
import type { OmniverseClassification } from "@/lib/types";

/** Shared dossier shell for Omniverse records: identity, classification, body, cross-references. */
export function OmniArticle({
  id,
  title,
  classification,
  meta,
  linkedIds,
  children,
}: {
  id: string;
  title: string;
  classification: OmniverseClassification;
  meta?: [string, string][];
  linkedIds?: string[];
  children: ReactNode;
}) {
  const links = (linkedIds ?? []).flatMap((linkedId) => {
    const resolved = omniRecordLink(linkedId);
    return resolved ? [{ id: linkedId, ...resolved }] : [];
  });

  return (
    <article id={id} className="scroll-mt-36 border border-line bg-abyss/60">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-5">
        <div>
          <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-dim">{id}</p>
          <h3 className="mt-1 font-display text-xl text-ink">{title}</h3>
        </div>
        <ClassificationBadge classification={classification} />
      </header>
      <div className="p-5">
        {meta && meta.length > 0 ? (
          <dl className="mb-4 grid grid-cols-2 gap-px border border-line bg-line text-xs lg:grid-cols-4">
            {meta.map(([label, value]) => (
              <div key={label} className="bg-void/70 p-3">
                <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                <dd className="mt-1 leading-relaxed text-ink/90">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children}
        {links.length > 0 ? (
          <div className="mt-4">
            <p className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-cyan/80">Linked records</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {links.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/50 hover:text-cyan"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function OmniParagraphs({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-3">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 48)} className="max-w-4xl text-sm leading-[1.9] text-muted">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
