"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Rocket } from "lucide-react";

/**
 * Permanent floating launcher for THE WAYFARER expedition.
 * Rendered only by the main archive layout (`app/(main)/layout.tsx`), so it
 * appears throughout the archive but never inside the Omniverse (which has
 * its own layout) or inside the simulator itself (its own route/layout).
 */
export function FlightLauncher() {
  const pathname = usePathname();
  if (pathname === "/flight-simulator") return null;

  return (
    <Link
      href="/flight-simulator"
      aria-label="Begin Expedition — THE WAYFARER, an I.E.A. interdimensional expedition"
      className="group fixed z-40 [bottom:calc(1rem+env(safe-area-inset-bottom))] [right:calc(1rem+env(safe-area-inset-right))]"
    >
      <span className="relative flex size-14 items-center justify-center rounded-full border border-cyan/60 bg-abyss/85 shadow-[0_0_22px_rgba(77,232,255,0.18)] backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-cyan group-hover:shadow-[0_0_30px_rgba(77,232,255,0.35)] group-focus-visible:scale-105 sm:size-16">
        {/* slow orbital ring */}
        <span aria-hidden="true" className="flight-launcher-orbit absolute -inset-1.5 rounded-full border border-dashed border-cyan/35">
          <span className="absolute -top-0.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_8px_#4de8ff]" />
        </span>
        <span
          aria-hidden="true"
          className="absolute -inset-1.5 rounded-full border border-cyan/10 transition-colors group-hover:border-cyan/25"
        />
        <Rocket
          aria-hidden="true"
          className="size-6 text-cyan transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
        <span
          aria-hidden="true"
          className="absolute right-1 top-1 size-1.5 animate-pulse-soft rounded-full bg-cyan"
        />
      </span>
      <span
        role="tooltip"
        className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap border border-line bg-void/90 px-3 py-2 font-display text-[0.55rem] tracking-[0.22em] text-cyan uppercase opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        BEGIN EXPEDITION
      </span>
    </Link>
  );
}
