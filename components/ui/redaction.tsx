"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface RedactionProps {
  /** The hidden text, revealed on demand. */
  children: string;
  className?: string;
}

/**
 * A classified redaction block. The hidden text is revealed by the user,
 * and remains available to screen readers only after reveal.
 */
export function Redaction({ children, className }: RedactionProps) {
  const [revealed, setRevealed] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setRevealed((value) => !value)}
      aria-expanded={revealed}
      className={cn(
        "relative inline items-baseline text-left align-baseline transition-colors",
        revealed ? "text-ink" : "cursor-pointer bg-ink/85 text-transparent hover:bg-cyan/70",
        className,
      )}
    >
      <span className={revealed ? "" : "select-none"}>{children}</span>
      {!revealed ? <span className="sr-only">Redacted. Activate to reveal.</span> : null}
    </button>
  );
}
