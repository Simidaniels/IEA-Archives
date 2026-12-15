import Link from "next/link";
import { featuredNav, homeNav, navGroups, site } from "@/lib/site";
import { AgencyMark } from "./agency-mark";

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-line bg-abyss/60">
      <div className="mx-auto max-w-[1440px] px-[var(--gutter)]">
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Column 1 — I.E. */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <AgencyMark className="size-9" />
              <div>
                <p className="font-display text-sm tracking-[0.24em] text-ink">I.E.A.</p>
                <p className="mt-1 font-display text-[0.55rem] tracking-[0.26em] text-dim uppercase">Multiverse Archive</p>
              </div>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-muted">
              The Interdimensional Exploration Agency archives what has been found beyond the
              baseline: realities, galaxies, civilizations, anomalies and the missions that
              brought them into the record.
            </p>
            <p className="mt-3 font-display text-[0.55rem] leading-relaxed tracking-[0.2em] text-dim uppercase">
              Est. 2847 · Cycle 09 / 2857
            </p>
          </div>

          {/* Column 2 — Explore */}
          <details open>
            <summary className="block text-[0.7rem] text-cyan uppercase tracking-[0.32em] font-display cursor-pointer p-0 m-0">Explore</summary>
            <ul className="space-y-2 mt-2">
              <li>
                <Link
                  href="/"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/universes"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Universes
                </Link>
              </li>
              <li>
                <Link
                  href="/galaxies"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Galaxies
                </Link>
              </li>
              <li>
                <Link
                  href="/multiverse-map"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Multiverse Map
                </Link>
              </li>
              <li>
                <Link
                  href="/civilizations"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Civilizations
                </Link>
              </li>
              <li>
                <Link
                  href="/species"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Species
                </Link>
              </li>
              <li>
                <Link
                  href="/cities"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Cities &amp; Settlements
                </Link>
              </li>
              <li>
                <Link
                  href="/gateways"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Gateways
                </Link>
              </li>
              <li>
                <Link
                  href="/stations"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Stations
                </Link>
              </li>
            </ul>
          </details>

          {/* Column 3 — Agency Operations */}
          <details open>
            <summary className="block text-[0.7rem] text-cyan uppercase tracking-[0.32em] font-display cursor-pointer p-0 m-0">Agency Operations</summary>
            <ul className="space-y-2 mt-2">
              <li>
                <Link
                  href="/agency"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  The Agency
                </Link>
              </li>
              <li>
                <Link
                  href="/personnel"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Personnel
                </Link>
              </li>
              <li>
                <Link
                  href="/missions"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Missions
                </Link>
              </li>
              <li>
                <Link
                  href="/expeditions"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Expeditions
                </Link>
              </li>
              <li>
                <Link
                  href="/conflicts"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Conflicts
                </Link>
              </li>
              <li>
                <Link
                  href="/fleet"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Fleet Registry
                </Link>
              </li>
              <li>
                <Link
                  href="/research"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Research &amp; Development
                </Link>
              </li>
              <li>
                <Link
                  href="/expedition-builder"
                  className="text-xs text-muted transition-colors hover-text-cyan"
                >
                  Expedition Builder
                </Link>
              </li>
            </ul>
          </details>

          {/* Column 4 — Intelligence & Archives */}
          <details open>
            <summary className="block text-[0.7rem] text-cyan uppercase tracking-[0.32em] font-display cursor-pointer p-0 m-0">Intelligence &amp; Archives</summary>
            <ul className="space-y-2 mt-2">
              <li>
                <Link
                  href="/anomalies"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Anomalies
                </Link>
              </li>
              <li>
                <Link
                  href="/case-files"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Case Files
                </Link>
              </li>
              <li>
                <Link
                  href="/entities"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Unknown Entities
                </Link>
              </li>
              <li>
                <Link
                  href="/chronicles"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Chronicles
                </Link>
              </li>
              <li>
                <Link
                  href="/technology"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Technology
                </Link>
              </li>
              <li>
                <Link
                  href="/zero-point"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  The Zero Point
                </Link>
              </li>
              <li>
                <Link
                  href="/black-archives"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Black Archives
                </Link>
              </li>
              <li>
                <Link
                  href="/threat-monitor"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Threat Monitor
                </Link>
              </li>
              <li>
                <Link
                  href="/storyline"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Storyline
                </Link>
              </li>
              <li>
                <Link
                  href="/transmissions"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Transmissions
                </Link>
              </li>
            </ul>
          </details>

          {/* Column 5 — Systems & Tools */}
          <details open>
            <summary className="block text-[0.7rem] text-cyan uppercase tracking-[0.32em] font-display cursor-pointer p-0 m-0">Systems &amp; Tools</summary>
            <ul className="space-y-2 mt-2">
              <li>
                <Link
                  href="/scanner"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Reality Scanner
                </Link>
              </li>
              <li>
                <Link
                  href="/incident-simulator"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Incident Simulator
                </Link>
              </li>
              <li>
                <Link
                  href="/flight-simulator"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  THE WAYFARER
                </Link>
              </li>
              <li>
                <Link
                  href="/decoder"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Signal Decoder
                </Link>
              </li>
              <li>
                <Link
                  href="/translator"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Alien Translator
                </Link>
              </li>
              <li>
                <Link
                  href="/observatory"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Observatory
                </Link>
              </li>
              <li>
                <Link
                  href="/resources"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Resources
                </Link>
              </li>
              <li>
                <Link
                  href="/markets"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Markets &amp; Trade
                </Link>
              </li>
              <li>
                <Link
                  href="/archive"
                  className="text-xs text-muted transition-colors hover:text-cyan"
                >
                  Archive Index
                </Link>
              </li>
            </ul>
          </details>
        </div>

        {/* Classification Notice — separate panel beneath main columns */}
        <div className="mt-8 border-t border-line pt-8">
          <p className="eyebrow mb-2">Classification Notice</p>
          <div className="border border-line p-4 font-display text-[0.55rem] leading-relaxed tracking-[0.18em] text-dim uppercase">
            <p className="text-magenta">Recruit clearance · Tier 1</p>
            <p className="mt-2">
              This archive is a work of fiction. All realities, civilizations, missions and
              signals are invented. Unauthorised belief in them is not a security violation.
            </p>
            <p className="mt-2 text-muted">Cycle 09 · 2857 · File status: open to recruits</p>
          </div>
        </div>
      </div>

      {/* Bottom legal bar */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 font-display text-[0.52rem] tracking-[0.22em] text-dim uppercase">
        <p>© Interdimensional Exploration Agency · Fictional archive</p>
        <p className="flex items-center gap-3">
          <span className="inline-block size-1.5 animate-pulse-soft rounded-full bg-cyan" />
          Continuum monitoring active
        </p>
      </div>
    </footer>
  );
}
