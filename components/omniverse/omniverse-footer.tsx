import Link from "next/link";
import { VoidExitButton } from "./void-exit";
import { OMNI_ROOT, realmMetrics } from "@/lib/omniverse";

const DISCOVERIES_LINKS = [
  { href: "/omniverse/structures", label: "Unknown Structures" },
  { href: "/omniverse/entities", label: "Unidentified Entities" },
  { href: "/omniverse/locations", label: "Unknown Locations" },
  { href: "/omniverse/phenomena", label: "Unexplained Phenomena" },
] as const;

const INVESTIGATION_LINKS = [
  { href: "/omniverse/observations", label: "Observation Records" },
  { href: "/omniverse/expedition-logs", label: "Expedition Logs" },
  { href: "/omniverse/signals", label: "Signal Records" },
  { href: "/omniverse/unresolved", label: "Unresolved Cases" },
] as const;

const RESTRICTED_LINKS = [
  { href: "/omniverse/presence", label: "The Presence" },
  { href: "/omniverse/other-arrival", label: "The Other Arrival" },
  { href: "/omniverse/forbidden", label: "Forbidden Observations" },
] as const;

function FooterColumn({ title, links }: { title: string; links: readonly { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <p className="font-display text-[0.55rem] tracking-[0.26em] text-violet uppercase">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link href={link.href} className="text-sm text-muted transition-colors hover:text-cyan">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Dedicated Omniverse footer â€” rendered only by the Omniverse layout.
 * Every link stays inside the realm; the only way out is EXIT OMNIVERSE.
 * Status figures are computed from the independent datasets.
 */
export function OmniverseFooter() {
  const metrics = realmMetrics();
  const statusRows: [string, string][] = [
    ["Mapping status", "INCOMPLETE"],
    ["Cosmology regions", `${metrics.regions} provisional`],
    ["Unknown structures", String(metrics.structures)],
    ["Unidentified entities", String(metrics.entities)],
    ["Unknown locations", String(metrics.locations)],
    ["Unresolved records", String(metrics.unresolved)],
    ["Forbidden records", String(metrics.forbidden)],
    ["Complete map", "UNKNOWN"],
  ];

  return (
    <footer className="relative overflow-hidden border-t border-violet/30 bg-black">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_0%,rgba(139,92,246,0.10),transparent_70%)]"
      />
      <div className="relative mx-auto grid max-w-[1440px] gap-10 px-[var(--gutter)] py-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.8fr_0.8fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5">
            <span aria-hidden="true" className="size-2.5 rotate-45 bg-violet shadow-[0_0_12px_rgba(139,92,246,0.9)]" />
            <span className="font-display text-base tracking-[0.3em] text-ink uppercase">{OMNI_ROOT.name}</span>
          </p>
          <p className="mt-2 font-display text-[0.52rem] tracking-[0.3em] text-violet-200/80 uppercase">
            {OMNI_ROOT.tagline}
          </p>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-dim">
            Not a place. Not a structure that consents to be one. An environment where the instruments
            disagree more often than the sky does â€” catalogued here, understood nowhere, and exited only
            deliberately.
          </p>
          <div className="mt-5">
            <VoidExitButton variant="footer" />
          </div>
        </div>

        <FooterColumn title="Discoveries" links={DISCOVERIES_LINKS} />
        <FooterColumn title="Investigations" links={INVESTIGATION_LINKS} />
        <FooterColumn title="Restricted" links={RESTRICTED_LINKS} />

        <div>
          <p className="font-display text-[0.55rem] tracking-[0.26em] text-violet uppercase">Observation status</p>
          <dl className="mt-3 space-y-2">
            {statusRows.map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3 border-b border-violet/15 pb-1.5 text-xs">
                <dt className="text-dim">{label}</dt>
                <dd className="text-right font-display text-[0.65rem] tracking-[0.12em] text-ink/90 uppercase">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/omniverse/explorer" className="text-muted transition-colors hover:text-cyan">
                Omniverse Explorer
              </Link>
            </li>
            <li>
              <Link href="/omniverse/storyline" className="text-muted transition-colors hover:text-cyan">
                The PRESENCE storyline
              </Link>
            </li>
            <li>
              <Link href="/omniverse/arrival" className="text-muted transition-colors hover:text-cyan">
                The Arrival record
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="relative border-t border-violet/20">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-[var(--gutter)] py-3 font-display text-[0.52rem] tracking-[0.24em] uppercase text-dim">
          <span>Archive status: Incomplete</span>
          <span>Mapping: Unverified</span>
          <span>Observation status: Active</span>
          <span aria-hidden="true" className="hidden md:inline">
            No coordinates Â· No known physics
          </span>
        </div>
      </div>
    </footer>
  );
}

