import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { OmniverseHero } from "@/components/omniverse/omniverse-hero";
import { IndependenceBadge } from "@/components/omniverse/independence-badge";
import { UnwrittenLauncher } from "@/components/omniverse/unwritten-launcher";
import MirrorGate from "@/components/ui/MirrorGate";
import { INDEPENDENCE_CLASSIFICATIONS, realmMetrics } from "@/lib/omniverse";
import type { IndependenceClassification } from "@/lib/types";
import { presenceChapters, wayfarerArrival } from "@/lib/data/omniverse-archive";
import { realmRegions } from "@/lib/data/omniverse-realm";
import { unidentifiedEntities } from "@/lib/data/omniverse-realm";

export const metadata: Metadata = {
  title: "The Omniverse",
  description:
    "Beyond every universe, beyond every multiverse: an environment the I.E.A. cannot yet describe, containing structures, entities and phenomena that do not obey its models.",
};

export default async function OmniversePage({
  searchParams,
}: {
  searchParams: Promise<{ entry?: string }>;
}) {
  const { entry } = await searchParams;
  const metrics = realmMetrics();
  const tiles = [
    { label: "Unknown Structures", value: String(metrics.structures), note: "UST registry" },
    { label: "Unidentified Entities", value: String(metrics.entities), note: "UEN registry" },
    { label: "Unknown Locations", value: String(metrics.locations), note: "ULC registry" },
    { label: "Unexplained Phenomena", value: String(metrics.phenomena), note: "UPH registry" },
    { label: "Unresolved Records", value: String(metrics.unresolved), note: "Conflicting evidence" },
    { label: "Forbidden Records", value: String(metrics.forbidden), note: "Observation restricted" },
  ];

  return (
    <MirrorGate active={entry === "1"}>
      <OmniverseHero />
      <UnwrittenLauncher />

      {/* Concept */}
      <section aria-labelledby="omni-concept-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-14">
        <h2 id="omni-concept-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
          What the Omniverse is not
        </h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <p className="text-sm leading-[1.9] text-muted">
            The Omniverse is not a place containing multiverses, and it is not a structure the agency has
            mapped from a higher shelf. It may not be a single form of existence at all. Beyond the boundary
            the Wayfarer crossed, the working assumptions of the archive — space, time, identity, matter,
            causality — arrive damaged: instruments disagree politely, records contradict their own
            predecessors, and several exhibits document less what things are than that they were observed
            behaving as if they were.
          </p>
          <p className="text-sm leading-[1.9] text-muted">
            <span className="text-ink">The central principle of this archive:</span> the Omniverse does not
            have to make sense to the people exploring it. Some things are observed without being understood.
            Some discoveries contradict earlier discoveries and both are kept. Entities may have no names,
            origins or legible intentions. Most of what follows is unknown, and the registry says so wherever
            that is the finding. The only way back is EXIT OMNIVERSE.
          </p>
        </div>
        <div className="mt-8 grid gap-4 lg:grid-cols-1">
          <div className="border border-amber-400/25 bg-black/35 p-5">
            <p className="font-display text-[0.55rem] tracking-[0.24em] uppercase text-amber-300/90">Live Intelligence Structure</p>
            <h3 className="mt-2 font-display text-xl tracking-[0.12em] text-ink uppercase">Omniverse Core</h3>
            <p className="mt-2 text-sm leading-[1.8] text-muted">Observe the live holographic Core: a continuously animated intelligence structure rendered as a dedicated I.E.A. visual system.</p>
            <Link href="/omniverse/core" className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-amber-200 transition-colors hover:text-ink">Open Omniverse Core <ArrowRight aria-hidden="true" className="size-3.5" /></Link>
          </div>
        </div>
      </section>

      {/* Cosmology */}
      <section id="cosmology" aria-labelledby="omni-cosmology-title" className="scroll-mt-24 border-y border-violet/25 bg-black/50">
        <div className="mx-auto max-w-[1440px] px-[var(--gutter)] py-14">
          <h2 id="omni-cosmology-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Cosmology — six provisional regions
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-[1.9] text-muted">
            Not a hierarchy. A working geography of ignorance: where observation holds, where it thins, and
            where it stops being observation at all.
          </p>
          <ol className="mt-6 border-l border-violet/40">
            {realmRegions.map((region, index) => (
              <li key={region.id} className="relative pb-6 pl-6 last:pb-0">
                <span aria-hidden="true" className="absolute top-1.5 -left-[7px] size-3 rotate-45 border border-violet bg-black" />
                <p className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm tracking-[0.14em] text-ink uppercase">
                    {String(index + 1).padStart(2, "0")} • {region.name}
                    <span className="ml-2 text-[0.62rem] text-dim">{region.id}</span>
                  </span>
                  <IndependenceBadge classification={region.classification} />
                </p>
                <p className="mt-1 max-w-3xl text-sm leading-[1.9] text-muted">{region.description}</p>
                <p className="mt-1 text-xs text-dim">Status: {region.status}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Metrics (computed from realm datasets) */}
      <section aria-labelledby="omni-metrics-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-14">
        <h2 id="omni-metrics-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
          Realm intelligence metrics
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-[1.9] text-muted">
          Counted from this archive&apos;s own registries at load time. Most of the Omniverse is not in these
          numbers; the numbers are what the expedition has so far managed to notice.
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-3">
          {tiles.map((metric) => (
            <div key={metric.label} className="bg-black/70 p-4">
              <dt className="font-display text-[0.52rem] tracking-[0.18em] uppercase text-dim">{metric.label}</dt>
              <dd className="mt-1.5 font-display text-xl text-ink">{metric.value}</dd>
              <dd className="mt-0.5 text-[0.62rem] uppercase tracking-[0.14em] text-dim">{metric.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The Presence + Wayfarer */}
      <section aria-labelledby="omni-presence-title" className="border-y border-violet/25 bg-black/60">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-[var(--gutter)] py-14 lg:grid-cols-2">
          <div>
            <h2 id="omni-presence-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
              The Presence — an open question
            </h2>
            <p className="mt-4 font-display text-xl tracking-[0.18em] text-ink uppercase">
              “IT KNOWS YOU ARE HERE.”
            </p>
            <p className="mt-3 text-sm leading-[1.9] text-muted">
              The message may not have been transmitted. It may have appeared because the environment
              recognised an arrival. The archive cannot determine whether something is observing the
              vessel, the environment is reacting to observation, the message is a memory from an
              unrecorded expedition, the structure already knew the Wayfarer would arrive, or the message
              was never intended for the ship at all. None of these is established. All of them are filed.
            </p>
            <Link
              href="/omniverse/presence"
              className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
            >
              Open the Presence dossier
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
          <div className="border border-violet/30 bg-black/70 p-5">
            <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-violet-300">
              {wayfarerArrival.designation} — {wayfarerArrival.name}
            </p>
            <p className="mt-2 text-sm leading-[1.9] text-muted">{wayfarerArrival.crashReport}</p>
            <p className="mt-2 text-xs leading-relaxed text-dim">
              Recovery status: <span className="text-ink/85">{wayfarerArrival.recoveryStatus}</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-dim">
              Entities currently on file:{" "}
              <span className="text-ink/85">
                {unidentifiedEntities.slice(0, 3).map((e) => e.name).join(" • ")}…
              </span>
            </p>
            <Link
              href="/omniverse/arrival"
              className="mt-4 inline-flex items-center gap-1.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
            >
              Read the arrival record
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Classification system + storyline preview */}
      <section aria-labelledby="omni-class-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-14">
        <h3 className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
          Independent classification system
        </h3>
        <dl className="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(INDEPENDENCE_CLASSIFICATIONS) as IndependenceClassification[]).map((key) => {
            const meta = INDEPENDENCE_CLASSIFICATIONS[key];
            return (
              <div key={key} className="bg-black/70 p-4">
                <dt>
                  <IndependenceBadge classification={key} />
                </dt>
                <dd className="mt-2 text-xs leading-relaxed text-muted">{meta.description}</dd>
                <dd className="mt-1.5 text-[0.65rem] leading-relaxed text-dim">
                  <span className="uppercase tracking-[0.14em]">Access: </span>
                  {meta.access}
                </dd>
              </div>
            );
          })}
        </dl>

        <h3 className="mt-12 font-display text-xs tracking-[0.26em] uppercase text-cyan">
          The PRESENCE storyline — eight chapters
        </h3>
        <ol className="mt-4 border-l border-line">
          {presenceChapters.map((chapter) => (
            <li key={chapter.id} className="relative pb-5 pl-6 last:pb-0">
              <span aria-hidden="true" className="absolute top-1.5 -left-[7px] size-3 rotate-45 border border-violet bg-black" />
              <Link href={`/omniverse/storyline#${chapter.id}`} className="group">
                <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-violet-300">
                  {chapter.chapter}
                  {chapter.requiresDiscoveryId ? " • sealed" : ""}
                </span>
                <span className="mt-0.5 block font-display text-base text-ink transition-colors group-hover:text-violet-100">
                  {chapter.title}
                </span>
                <span className="mt-1 block max-w-3xl text-xs leading-relaxed text-muted">{chapter.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </MirrorGate>
  );
}
