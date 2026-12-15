import { cn } from "@/lib/utils";

/** Original I.E.A. monogram: a nested aperture with a horizon rule. */
export function AgencyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" role="img" aria-label="Interdimensional Exploration Agency mark" className={cn("size-9", className)}>
      <defs>
        <linearGradient id="iea-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4de8ff" />
          <stop offset="55%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#e14fd0" />
        </linearGradient>
      </defs>
      <path d="M20 2 36 11v18L20 38 4 29V11Z" fill="none" stroke="url(#iea-mark)" strokeWidth="1.4" />
      <circle cx="20" cy="20" r="8.5" fill="none" stroke="url(#iea-mark)" strokeWidth="1.2" opacity="0.85" />
      <ellipse cx="20" cy="20" rx="12.5" ry="4.2" fill="none" stroke="url(#iea-mark)" strokeWidth="0.9" opacity="0.7" transform="rotate(-28 20 20)" />
      <circle cx="20" cy="20" r="1.8" fill="#4de8ff" />
      <path d="M8 20h4M28 20h4" stroke="url(#iea-mark)" strokeWidth="1" />
    </svg>
  );
}
