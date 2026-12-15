import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AnyRecord } from "@/lib/data";
import { entityLabels, recordHref } from "@/lib/data";
import type { EntityType } from "@/lib/types";

interface RelatedRecordsProps {
  items: { record: AnyRecord; type: EntityType }[];
  limit?: number;
}

/** Cross-references shown at the bottom of a detail page. */
export function RelatedRecords({ items, limit = 8 }: RelatedRecordsProps) {
  const unique = items.filter(
    (item, index, all) => all.findIndex((other) => other.record.id === item.record.id) === index,
  );
  if (unique.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="mt-16 border-t border-line pt-10">
      <div className="flex items-center justify-between gap-4">
        <h2 id="related-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
          Cross-References
        </h2>
        <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
          {unique.length} linked records
        </span>
      </div>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {unique.slice(0, limit).map(({ record, type }) => (
          <li key={record.id}>
            <Link
              href={recordHref(type, record.slug)}
              className="group flex h-full items-start justify-between gap-3 border border-line bg-abyss/50 p-4 transition-colors hover:border-line-strong"
            >
              <span>
                <span className="block font-display text-[0.55rem] tracking-[0.22em] uppercase text-dim">
                  {record.id} · {entityLabels[type]}
                </span>
                <span className="mt-1.5 block text-sm text-ink transition-colors group-hover:text-cyan">{record.name}</span>
              </span>
              <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-dim transition-all group-hover:translate-x-0.5 group-hover:text-cyan" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
