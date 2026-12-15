import type { Clearance, RecordStatus, Threat } from "@/lib/types";
import { cn } from "@/lib/utils";

const clearanceStyles: Record<Clearance, string> = {
  OPEN: "text-[#7df3c0] border-[#7df3c0]/40 bg-[#7df3c0]/5",
  RESTRICTED: "text-cyan border-cyan/40 bg-cyan/5",
  CLASSIFIED: "text-[#c8a4ff] border-[#c8a4ff]/40 bg-[#c8a4ff]/5",
  "TOP SECRET": "text-[#ff9bd5] border-[#ff9bd5]/40 bg-[#ff9bd5]/5",
  "EYES ONLY": "text-[#ff6b6b] border-[#ff6b6b]/40 bg-[#ff6b6b]/5",
};

const threatStyles: Record<Threat, string> = {
  MINIMAL: "text-[#7df3c0] border-[#7df3c0]/40",
  LOW: "text-[#a9f5c5] border-[#a9f5c5]/40",
  MODERATE: "text-cyan border-cyan/40",
  HIGH: "text-[#ffb37a] border-[#ffb37a]/40",
  SEVERE: "text-[#ff6b6b] border-[#ff6b6b]/40",
  UNKNOWN: "text-muted border-muted/40",
};

export function ClearanceBadge({ level, className }: { level: Clearance; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-0.5 font-display text-[0.6rem] tracking-[0.18em] uppercase",
        clearanceStyles[level],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1 rounded-full bg-current" />
      {level}
    </span>
  );
}

export function ThreatBadge({ threat, className }: { threat: Threat; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-0.5 font-display text-[0.6rem] tracking-[0.18em] uppercase",
        threatStyles[threat],
        className,
      )}
    >
      THREAT · {threat}
    </span>
  );
}

export function StatusPill({ status, className }: { status: RecordStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-display text-[0.6rem] tracking-[0.18em] uppercase text-muted",
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 animate-pulse-soft rounded-full bg-cyan" />
      {status}
    </span>
  );
}

export function DataChip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center border border-line px-2 py-0.5 text-[0.65rem] tracking-[0.1em] uppercase text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
