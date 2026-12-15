import { OMNI_CLASSIFICATIONS } from "@/lib/omniverse";
import type { OmniverseClassification } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Visual indicator for the unified Omniverse classification system. */
export function ClassificationBadge({
  classification,
  className,
}: {
  classification: OmniverseClassification;
  className?: string;
}) {
  const meta = OMNI_CLASSIFICATIONS[classification];
  return (
    <span
      title={`${meta.label} — ${meta.description} Access: ${meta.access}`}
      className={cn(
        "inline-flex items-center gap-1.5 border border-line bg-void/60 px-2 py-1 font-display text-[0.55rem] tracking-[0.16em] uppercase",
        meta.textClass,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dotClass)} />
      {meta.label}
    </span>
  );
}
