import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { entityLabels, recordHref } from "@/lib/data";
import type { CardRecord } from "@/lib/explore";
import type { EntityType } from "@/lib/types";
import { ClearanceBadge } from "./badges";
import { RecordVisual } from "./record-visual";
import { cn } from "@/lib/utils";

interface RecordCardProps {
  record: CardRecord;
  type: EntityType;
  className?: string;
  priority?: boolean;
  compact?: boolean;
}

/** Reusable archive card for every entity type. */
export function RecordCard({ record, type, className, priority = false, compact = false }: RecordCardProps) {
  return (
    <Link
      href={recordHref(type, record.slug)}
      className={cn(
        "group relative flex flex-col overflow-hidden border border-line bg-abyss/70 transition-colors duration-300 hover:border-line-strong",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden", compact ? "aspect-[16/9]" : "aspect-[4/3]")}>
        <RecordVisual
          id={record.id}
          name={record.name}
          image={record.image}
          imageAlt={record.imageAlt}
          kind={record.visualKind}
          subtype={record.visualSubtype}
          priority={priority}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="opacity-75 transition duration-700 group-hover:scale-[1.04] group-hover:opacity-95"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/20 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
          <span className="font-display text-[0.6rem] tracking-[0.22em] text-cyan/90 uppercase">{record.id}</span>
          <ClearanceBadge level={record.classification} />
        </div>
        <span className="absolute bottom-3 left-3 font-display text-[0.58rem] tracking-[0.25em] text-muted uppercase">
          {entityLabels[type]}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <h3 className="flex items-start justify-between gap-3 font-display text-base leading-snug text-ink transition-colors group-hover:text-cyan">
          {record.name}
          <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
        </h3>
        <p className="line-clamp-3 text-xs leading-relaxed text-muted">{record.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[0.6rem] tracking-[0.14em] uppercase text-dim">
          <span>{record.status}</span>
          <span className="min-w-0 truncate text-right">{record.designation}</span>
        </div>
      </div>
    </Link>
  );
}
