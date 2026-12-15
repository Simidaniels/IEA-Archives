import type { Clearance } from "@/lib/types";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ClearanceBadge } from "@/components/ui/badges";

interface PageHeaderProps {
  section: string;
  eyebrow: string;
  title: string;
  description: string;
  classification?: Clearance;
  meta?: string;
  children?: React.ReactNode;
}

/** Consistent header for Phase 2 system pages. */
export function PageHeader({ section, eyebrow, title, description, classification = "RESTRICTED", meta, children }: PageHeaderProps) {
  return (
    <header className="border-b border-line pb-10">
      <Breadcrumbs items={[{ label: section }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="headline mt-4 text-4xl text-ink sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-[1.9] text-muted sm:text-base">{description}</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <ClearanceBadge level={classification} />
          {meta ? <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">{meta}</p> : null}
        </div>
      </div>
      {children ? <div className="mt-8">{children}</div> : null}
    </header>
  );
}
