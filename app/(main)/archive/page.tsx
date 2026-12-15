import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";

export const metadata: Metadata = {
  title: "Archive Directory",
  description: "Every collection, instrument and system in the I.E.A. multiverse archive, in one directory.",
};

const COLLECTIONS = [
  { href: "/universes", label: "Universes", note: "Catalogued realities" },
  { href: "/galaxies", label: "Galaxies", note: "Deep-survey records" },
  { href: "/civilizations", label: "Civilizations", note: "Contact register" },
  { href: "/anomalies", label: "Anomalies", note: "Containment register" },
  { href: "/missions", label: "Missions", note: "Operations archive" },
  { href: "/archives", label: "Archives", note: "Document vault" },
  { href: "/transmissions", label: "Transmissions", note: "Signal intercepts" },
  { href: "/factions", label: "Factions", note: "Political register" },
  { href: "/gateways", label: "Gateways", note: "Dimensional travel network" },
  { href: "/events", label: "Cosmic Events", note: "Event register" },
  { href: "/chronicles", label: "Chronicles", note: "Historical timeline" },
  { href: "/personnel", label: "Personnel", note: "Agency directory" },
];

const SYSTEMS = [
  { href: "/multiverse-map", label: "Multiverse Map", note: "Continuum navigator" },
  { href: "/case-files", label: "Classified Case Files", note: "Evidence-gated investigations" },
  { href: "/storyline", label: "The Ninth Line", note: "Branching interactive narrative" },
  { href: "/threat-monitor", label: "Threat Monitor", note: "Surveillance interface" },
  { href: "/observatory", label: "Cosmic Observatory", note: "Observation deck" },
  { href: "/scanner", label: "Reality Scanner", note: "Survey instrument" },
  { href: "/decoder", label: "Signal Decoder", note: "Technical workstation" },
  { href: "/translator", label: "Alien Translator", note: "Linguistic analysis" },
  { href: "/explorer", label: "Explorer Identity", note: "Your local record" },
  { href: "/agency", label: "The Agency", note: "Organisation file" },
];

export default function ArchiveDirectoryPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Archive"
        eyebrow="Directory"
        title="Archive directory"
        description="Every catalogued collection, instrument and agency system in one place. Cross-references connect records across the entire multiverse."
        classification="RESTRICTED"
        meta="12 collections · 10 systems"
      />

      <section aria-labelledby="directory-collections" className="mt-12">
        <h2 id="directory-collections" className="flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
          <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Collections
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLLECTIONS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="group flex items-center justify-between gap-3 border border-line bg-abyss/50 px-4 py-3.5 transition-colors hover:border-line-strong">
                <span>
                  <span className="block font-display text-sm text-ink transition-colors group-hover:text-cyan">{item.label}</span>
                  <span className="mt-0.5 block text-[0.62rem] uppercase tracking-[0.14em] text-dim">{item.note}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="size-4 text-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="directory-systems" className="mt-14">
        <h2 id="directory-systems" className="flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-magenta">
          <span aria-hidden="true" className="h-px w-6 bg-magenta/60" /> Interactive systems
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEMS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="group flex items-center justify-between gap-3 border border-line bg-abyss/50 px-4 py-3.5 transition-colors hover:border-line-strong">
                <span>
                  <span className="block font-display text-sm text-ink transition-colors group-hover:text-magenta">{item.label}</span>
                  <span className="mt-0.5 block text-[0.62rem] uppercase tracking-[0.14em] text-dim">{item.note}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="size-4 text-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-magenta" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
