import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Radio, ScanEye, ShieldAlert } from "lucide-react";
import { HeroHeadline } from "@/components/ui/hero-headline";
import { VoidBreachButton } from "@/components/ui/void-breach";
import { HeroPortal } from "@/components/ui/hero-portal";
import { StarField } from "@/components/ui/star-field";import { SignalWaveform } from "@/components/ui/signal-waveform";
import { RecordCard } from "@/components/ui/record-card";
import { RecordVisual } from "@/components/ui/record-visual";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/reveal";
import { ClearanceBadge, DataChip, StatusPill } from "@/components/ui/badges";
import { agencies } from "@/lib/agencies";
import { anomalies, civilizations, events, galaxies, missions, transmissions, universes } from "@/lib/data";

const stats = [
  { label: "Realities indexed", value: universes.length },
  { label: "Galaxies charted", value: galaxies.length },
  { label: "Civilizations logged", value: civilizations.length },
  { label: "Anomalies contained", value: anomalies.length },
];

const carrier = transmissions.find((item) => item.signalId === "TRX-001");
const featuredAnomalies = anomalies.slice(0, 4);
const activeMissions = missions.filter((mission) => mission.status === "ACTIVE" || mission.status === "CONTACT LOST");
const latestTransmissions = transmissions.slice(0, 4);

export default function HomePage() {
  const mission = missions.find((item) => item.id === "MIS-004") ?? missions[0];

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0" aria-hidden="true">
          <Image
            src="/images/hero-nebula.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,3,10,0.55)_0%,rgba(2,3,10,0.35)_40%,rgba(2,3,10,0.96)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_70%_40%,rgba(77,232,255,0.12),transparent_65%)]" />
        </div>
        <StarField className="absolute inset-0 h-full w-full opacity-70" />

        <div className="relative mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-[1440px] items-center gap-10 px-[var(--gutter)] py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:py-20">
          <div className="max-w-3xl">
            <p className="eyebrow flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 border border-line-strong px-2.5 py-1">
                <span aria-hidden="true" className="size-1.5 animate-pulse-soft rounded-full bg-magenta" />
                Interdimensional Exploration Agency
              </span>
              <span className="text-dim">Classified archive · Cycle 09</span>
            </p>
            <HeroHeadline />
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/universes"
                className="group inline-flex items-center justify-center gap-3 border border-cyan bg-cyan/10 px-6 py-3.5 font-display text-[0.68rem] tracking-[0.22em] uppercase text-cyan transition-all hover:bg-cyan hover:text-void hover:shadow-[0_0_32px_rgba(77,232,255,0.45)]"
              >
                EXPLORE THE MULTIVERSE
                <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <VoidBreachButton />
            </div>
            <dl className="mt-12 grid max-w-xl grid-cols-2 gap-px overflow-hidden border border-line bg-line sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-void/70 px-3 py-3 backdrop-blur-sm">
                  <dt className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">{stat.label}</dt>
                  <dd className="mt-1 font-display text-xl text-ink">{String(stat.value).padStart(2, "0")}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto hidden w-full max-w-[34rem] justify-self-center sm:block lg:justify-self-end">
            <HeroPortal />
          </div>
        </div>

        <div className="relative mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 border-t border-line px-[var(--gutter)] py-3 font-display text-[0.52rem] tracking-[0.24em] uppercase text-dim">
          <span>Recruit clearance · Tier 1</span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="size-1 animate-pulse-soft rounded-full bg-cyan" />
            Continuum monitoring active
          </span>
          <span>Baseline 0.0 / 0.0 / 0.0</span>
        </div>
      </section>

      {/* ---------------- AGENCY INTRO ---------------- */}
      <section aria-labelledby="agency-intro" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="eyebrow">The Agency</p>
            <h2 id="agency-intro" className="headline mt-4 text-3xl text-ink sm:text-4xl lg:text-[2.9rem]">
              A signal arrived from a reality that should not exist.
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-[1.9] text-muted sm:text-base">
              <p>
                In 2847, scientists detected an unidentified transmission carrying fragments of
                parallel realities and evidence that some of them were beginning to overlap. The
                Interdimensional Exploration Agency was founded to answer the only question that
                mattered: if reality can be doubled, what else can it do?
              </p>
              <p>
                What began as a mapping programme is now a containment operation. The archive you
                are reading is the agency’s working record, opened to new recruits at Cycle 09.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-2">
              <DataChip>Est. 2847</DataChip>
              <DataChip>05 exploration divisions</DataChip>
              <DataChip>Present crisis: the Overlap</DataChip>
            </div>
            <Link
              href="/agency"
              className="group mt-8 inline-flex items-center gap-2 font-display text-[0.64rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:text-ink"
            >
              Read the agency file
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden border border-line">
              <Image
                src="/images/agency-operations.jpg"
                alt={agencies.operationsImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover opacity-70"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <div>
                  <p className="font-display text-[0.55rem] tracking-[0.24em] uppercase text-cyan">Operations floor</p>
                  <p className="mt-1 text-xs text-muted">Containment Directorate · baseline office</p>
                </div>
                <ClearanceBadge level="TOP SECRET" />
              </div>
            </div>
            <div aria-hidden="true" className="absolute -bottom-3 -right-3 size-24 border-b border-r border-cyan/40" />
          </Reveal>
        </div>
      </section>

      {/* ---------------- FIRST MYSTERY ---------------- */}
      {carrier ? (
        <section aria-labelledby="mystery-title" className="border-y border-line bg-abyss/50">
          <div className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
              <Reveal>
                <p className="eyebrow flex items-center gap-2">
                  <Radio aria-hidden="true" className="size-3.5" />
                  Open mystery · Carrier Zero
                </p>
                <h2 id="mystery-title" className="headline mt-4 text-3xl text-ink sm:text-4xl">
                  The signal repeats a coordinate. Nobody has found the sender.
                </h2>
                <p className="mt-5 text-sm leading-[1.9] text-muted sm:text-base">
                  TRX-001 arrived in 2847. Its decoded body contains a partial map of continua, a
                  warning about realities beginning to overlap, and a coordinate matching the Void
                  Frontier. Its final 0.3 seconds have never been read.
                </p>
                <dl className="mt-7 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3">
                  {[
                    { k: "Signal", v: carrier.signalId },
                    { k: "Origin", v: "Unregistered" },
                    { k: "Translation", v: carrier.translationStatus.split(" (")[0] },
                  ].map((item) => (
                    <div key={item.k} className="bg-void/70 p-3">
                      <dt className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{item.k}</dt>
                      <dd className="mt-1 text-[0.68rem] text-ink">{item.v}</dd>
                    </div>
                  ))}
                </dl>
                <Link
                  href="/transmissions/carrier-zero"
                  className="group mt-7 inline-flex items-center gap-2 border border-line-strong px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] uppercase text-ink transition-all hover:border-cyan hover:text-cyan"
                >
                  Open the transmission
                  <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="hud-corners relative border border-line bg-void/80 p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-3 font-display text-[0.55rem] tracking-[0.22em] uppercase">
                    <span className="text-cyan">Signal monitor · TRX-001</span>
                    <span className="flex items-center gap-2 text-dim">
                      <span aria-hidden="true" className="size-1.5 animate-pulse-soft rounded-full bg-magenta" />
                      live capture
                    </span>
                  </div>
                  <SignalWaveform className="mt-4 h-32 w-full sm:h-40" />
                  <div className="mt-4 border-t border-line pt-4 font-mono text-[0.65rem] leading-relaxed text-muted">
                    <p className="text-cyan/80">&gt; 214.7 THz // narrow band // persistent</p>
                    <p>&gt; coordinate packet: GAL-005 · repeat · repeat</p>
                    <p className="text-magenta/80">&gt; final 0.3s: [UNREADABLE]</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------------- RECENT REALITIES ---------------- */}
      <section aria-labelledby="realities-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
        <SectionHeading
          eyebrow="Universe archive"
          title="Recently discovered realities"
          description="Each reality is catalogued by identifier, threat rating and the records that connect it to the rest of the archive."
          href="/universes"
          linkLabel="All universes"
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {universes.slice(0, 3).map((universe) => (
            <RecordCard key={universe.id} record={universe} type="universe" compact />
          ))}
        </div>
      </section>

      {/* ---------------- GALAXIES ---------------- */}
      <section aria-labelledby="galaxies-title" className="border-y border-line bg-abyss/40">
        <div className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
          <SectionHeading
            eyebrow="Deep survey"
            title="Featured galaxies"
            description="Catalogued across five realities, from the charter lanes of Andromeda Prime to the sparse dark of the Void Frontier."
            href="/galaxies"
            linkLabel="Galaxy index"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {galaxies.slice(0, 3).map((galaxy) => (
              <RecordCard key={galaxy.id} record={galaxy} type="galaxy" compact />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- ANOMALIES ---------------- */}
      <section aria-labelledby="anomalies-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
        <SectionHeading
          eyebrow="Containment register"
          title="Classified anomalies"
          description="Signals, fractures and entities under active investigation. Risk ratings are the agency's, not the anomaly's."
          href="/anomalies"
          linkLabel="Anomaly register"
        />
        <div className="mt-10 border border-line">
          {featuredAnomalies.map((anomaly, i) => (
            <Link
              key={anomaly.id}
              href={`/anomalies/${anomaly.slug}`}
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line px-4 py-4 transition-colors last:border-b-0 hover:bg-cyan/5 sm:grid-cols-[7rem_1fr_auto_auto] sm:px-6"
            >
              <span className="font-display text-[0.58rem] tracking-[0.18em] uppercase text-cyan/80">{anomaly.id}</span>
              <span className="min-w-0">
                <span className="block truncate font-display text-sm text-ink transition-colors group-hover:text-cyan">
                  {anomaly.name}
                </span>
                <span className="mt-1 block truncate text-[0.65rem] uppercase tracking-[0.14em] text-dim">
                  {anomaly.category}
                </span>
              </span>
              <span className="hidden sm:block">
                <ClearanceBadge level={anomaly.classification} />
              </span>
              <span className="flex items-center gap-3">
                <span className="hidden font-display text-[0.55rem] tracking-[0.16em] uppercase text-muted md:inline">
                  Risk · {anomaly.risk}
                </span>
                <span aria-hidden="true" className="font-display text-xs text-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <ArrowRight aria-hidden="true" className="size-4 text-dim transition-all group-hover:translate-x-0.5 group-hover:text-cyan" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- MISSIONS ---------------- */}
      <section aria-labelledby="missions-title" className="border-y border-line bg-abyss/40">
        <div className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
          <SectionHeading
            eyebrow="Operations"
            title="Active exploration missions"
            description="Field operations currently running, embargoed or unaccounted for."
            href="/missions"
            linkLabel="Mission archive"
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
            {mission ? (
              <Reveal className="h-full">
                <Link
                  href={`/missions/${mission.slug}`}
                  className="group hud-corners relative flex h-full flex-col justify-between overflow-hidden border border-line bg-void/70 p-6 transition-colors hover:border-line-strong sm:p-8"
                >
                  <div aria-hidden="true" className="absolute inset-0 opacity-25">
                    <RecordVisual
                      id={mission.id}
                      name={mission.name}
                      image={mission.image}
                      imageAlt={mission.imageAlt}
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="relative">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-[0.6rem] tracking-[0.22em] uppercase text-magenta">{mission.missionId}</span>
                      <StatusPill status={mission.status} />
                    </div>
                    <h3 className="mt-3 font-display text-2xl text-ink sm:text-3xl">{mission.name}</h3>
                    <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{mission.summary}</p>
                  </div>
                  <div className="relative mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 font-display text-[0.55rem] tracking-[0.18em] uppercase text-dim">
                    <span>Threat · {mission.threat}</span>
                    <span className="inline-flex items-center gap-2 text-cyan">
                      Open mission file
                      <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ) : null}
            <Reveal delay={0.1}>
              <ul className="flex h-full flex-col border border-line">
                {activeMissions.map((item) => (
                  <li key={item.id} className="border-b border-line last:border-b-0">
                    <Link href={`/missions/${item.slug}`} className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-violet/5">
                      <span className="min-w-0">
                        <span className="block font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">
                          {item.missionId} · {item.destinationId}
                        </span>
                        <span className="mt-1 block truncate text-sm text-ink transition-colors group-hover:text-violet">
                          {item.name}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <StatusPill status={item.status} />
                        <ArrowRight aria-hidden="true" className="size-4 text-dim transition-all group-hover:translate-x-0.5 group-hover:text-violet" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- COSMIC EVENTS ---------------- */}
      <section aria-labelledby="events-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
        <SectionHeading
          eyebrow="Event feed"
          title="Recent cosmic events"
          description="The multiverse is not static. These are the incidents, recurrences and exchanges currently moving through the register."
          href="/events"
          linkLabel="Event register"
        />
        <ul className="mt-10 grid gap-px border border-line bg-line lg:grid-cols-3">
          {events.slice(0, 3).map((event) => (
            <li key={event.id} className="bg-void/80">
              <Link href={`/events/${event.slug}`} className="group flex h-full flex-col p-5 transition-colors hover:bg-magenta/5 sm:p-6">
                <div className="flex items-center justify-between gap-3 font-display text-[0.52rem] tracking-[0.18em] uppercase">
                  <span className="text-magenta/90">{event.id} · {event.discovered}</span>
                  <span className="text-dim">{event.eventClass}</span>
                </div>
                <h3 className="mt-4 font-display text-lg leading-snug text-ink transition-colors group-hover:text-magenta">{event.name}</h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted">{event.summary}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5 font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">
                  <span>Threat · {event.threat}</span>
                  <ArrowUpRight aria-hidden="true" className="size-3.5 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-magenta" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- TRANSMISSIONS ---------------- */}
      <section aria-labelledby="transmissions-title" className="mx-auto max-w-[1440px] px-[var(--gutter)] py-20 sm:py-24">
        <SectionHeading
          eyebrow="Signal intercepts"
          title="Latest transmissions"
          description="Messages received from realities that are not always willing to be identified."
          href="/transmissions"
          linkLabel="All transmissions"
        />
        <ul className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2">
          {latestTransmissions.map((trx) => (
            <li key={trx.id} className="bg-void/80">
              <Link href={`/transmissions/${trx.slug}`} className="group flex h-full items-start justify-between gap-4 p-5 transition-colors hover:bg-cyan/5">
                <span className="min-w-0">
                  <span className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.2em] uppercase">
                    <ScanEye aria-hidden="true" className="size-3.5 text-cyan/70" />
                    <span className="text-cyan/90">{trx.signalId}</span>
                    <span className="text-dim">· {trx.origin}</span>
                  </span>
                  <span className="mt-2 block font-display text-base text-ink transition-colors group-hover:text-cyan">
                    {trx.name}
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-muted">{trx.translationStatus}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------- CLOSING ---------------- */}
      <section aria-labelledby="closing-title" className="relative overflow-hidden border-t border-line">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_50%,rgba(139,92,246,0.16),transparent_70%)]" />
        <div className="relative mx-auto max-w-[1440px] px-[var(--gutter)] py-24 text-center">
          <ShieldAlert aria-hidden="true" className="mx-auto size-6 text-cyan/70" />
          <h2 id="closing-title" className="headline mx-auto mt-5 max-w-2xl text-3xl text-ink sm:text-4xl">
            The archive is open. The mystery is not.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-muted">
            Start with a reality. Follow its references. Somewhere in the cross-index, a coordinate
            appears more often than it should.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/universes"
              className="inline-flex items-center gap-2 border border-cyan px-6 py-3 font-display text-[0.64rem] tracking-[0.2em] uppercase text-cyan transition-all hover:bg-cyan hover:text-void"
            >
              Begin exploration <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/agency"
              className="inline-flex items-center gap-2 px-6 py-3 font-display text-[0.64rem] tracking-[0.2em] uppercase text-muted transition-colors hover:text-ink"
            >
              Read the charter
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
