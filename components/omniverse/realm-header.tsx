import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { IndependenceBadge } from "./independence-badge";
import type { IndependenceClassification } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Realm-local page header: Omniverse-only breadcrumb trail
 * (OMNIVERSE → Section), never a link back to the main archive.
 */
export function RealmHeader({
  section,
  eyebrow,
  title,
  description,
  classification,
  meta,
}: {
  section: string;
  eyebrow: string;
  title: string;
  description: string;
  classification?: IndependenceClassification;
  meta?: string;
}) {
  return (
    <header className="border-b border-violet/25 pb-10">
      <nav aria-label="Breadcrumb" className="font-display text-[0.6rem] tracking-[0.2em] uppercase text-dim">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/omniverse" className="transition-colors hover:text-violet-200">
              Omniverse
            </Link>
          </li>
          <li className="flex items-center gap-2">
            <ChevronRight aria-hidden="true" className="size-3" />
            <span className="text-muted">{section}</span>
          </li>
        </ol>
      </nav>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className={cn("headline mt-4 text-4xl text-ink sm:text-5xl")}>{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-[1.9] text-muted sm:text-base">{description}</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          {classification ? <IndependenceBadge classification={classification} /> : null}
          {meta ? (
            <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">{meta}</p>
          ) : null}
        </div>
      </div>
    </header>
  );
}
