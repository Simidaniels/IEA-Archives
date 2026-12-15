import type { ReactNode } from "react";
import Link from "next/link";
import { IndependenceBadge } from "./independence-badge";
import { realmLink } from "@/lib/omniverse";
import type { IndependenceClassification } from "@/lib/types";

/**
 * Dossier shell for independent-realm records. Linked-record chips resolve
 * through `realmLink` only — a main-archive ID renders nothing here, by
 * construction.
 */
export function RealmArticle({
  id,
  title,
  classification,
  meta,
  relatedIds,
  children,
}: {
  id: string;
  title: string;
  classification: IndependenceClassification;
  meta?: [string, string][];
  relatedIds?: string[];
  children: ReactNode;
}) {
  const links = (relatedIds ?? []).flatMap((relatedId) => {
    const resolved = realmLink(relatedId);
    return resolved ? [{ id: relatedId, ...resolved }] : [];
  });

  return (
    <article id={id} className="scroll-mt-36 border border-violet/25 bg-black/70">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-violet/20 p-5">
        <div>
          <p className="font-display text-[0.52rem] tracking-[0.22em] uppercase text-dim">{id}</p>
          <h3 className="mt-1 font-display text-xl text-ink">{title}</h3>
        </div>
        <IndependenceBadge classification={classification} />
      </header>
      <div className="p-5">
        {meta && meta.length > 0 ? (
          <dl className="mb-4 grid grid-cols-2 gap-px border border-violet/20 bg-violet/10 text-xs lg:grid-cols-4">
            {meta.map(([label, value]) => (
              <div key={label} className="bg-black/70 p-3">
                <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                <dd className="mt-1 leading-relaxed text-ink/90">{value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children}
        {links.length > 0 ? (
          <div className="mt-4">
            <p className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-violet-300">Linked realm records</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {links.map((link) => (
                <li key={link.id}>
                  <Link
                    href={link.href}
                    className="border border-violet/30 px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/60 hover:text-cyan"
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

export function RealmParagraphs({ paragraphs }: { paragraphs: string[] }) {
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

export function RealmList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="mt-3">
      <p className="font-display text-[0.55rem] tracking-[0.18em] uppercase text-violet-300">{label}</p>
      <ul className="mt-1.5 space-y-1.5">
        {items.map((item) => (
          <li key={item.slice(0, 48)} className="flex gap-2 text-xs leading-relaxed text-muted">
            <span aria-hidden="true" className="mt-1.5 size-1 shrink-0 rounded-full bg-violet-300/80" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
