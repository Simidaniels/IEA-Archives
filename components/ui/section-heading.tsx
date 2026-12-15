import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  className?: string;
}

export function SectionHeading({ eyebrow, title, description, href, linkLabel = "View archive", className }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6", className)}>
      <div className="max-w-2xl">
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h2 className="headline text-3xl text-ink sm:text-4xl lg:text-[2.75rem]">{title}</h2>
        {description ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{description}</p> : null}
      </div>
      {href ? (
        <Link
          href={href}
          className="group inline-flex items-center gap-2 font-display text-[0.68rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
        >
          {linkLabel}
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
