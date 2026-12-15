import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ClearanceBadge, StatusPill, ThreatBadge } from "@/components/ui/badges";
import { RelatedRecords } from "@/components/ui/related-records";
import { TravelPortal } from "@/components/gateways/travel-portal";
import { gateways, getRecord, incoming, outgoing } from "@/lib/data";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return gateways.map((gateway) => ({ slug: gateway.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const gateway = gateways.find((candidate) => candidate.slug === slug);
  if (!gateway) return { title: "Gateways" };
  return { title: `${gateway.name} (${gateway.id})`, description: gateway.summary };
}

export default async function GatewayPage({ params }: Props) {
  const { slug } = await params;
  const gateway = gateways.find((candidate) => candidate.slug === slug);
  if (!gateway) notFound();

  const origin = getRecord(gateway.originUniverseId)?.record;
  const destination = getRecord(gateway.destinationUniverseId)?.record;
  const related = [...outgoing(gateway), ...incoming(gateway)];
  const destinationHref = destination ? `/universes/${destination.slug}` : "/universes";

  return (
    <article className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-8 pb-16">
      <Breadcrumbs items={[{ label: "Gateways", href: "/gateways" }, { label: gateway.name }]} />

      <header className="mt-6 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-[0.62rem] tracking-[0.26em] uppercase text-cyan">{gateway.id}</span>
          <span aria-hidden="true" className="text-dim">/</span>
          <span className="font-display text-[0.6rem] tracking-[0.22em] uppercase text-muted">Gateway</span>
          <ClearanceBadge level={gateway.classification} />
          <ThreatBadge threat={gateway.travelStatus === "OPEN" ? "LOW" : gateway.travelStatus === "UNSTABLE" || gateway.travelStatus === "SEALED" ? "SEVERE" : "UNKNOWN"} />
        </div>
        <h1 className="headline mt-4 text-4xl text-ink sm:text-5xl">{gateway.name}</h1>
        <p className="mt-2 font-display text-[0.62rem] tracking-[0.24em] uppercase text-muted">{gateway.designation}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <StatusPill status={gateway.status} />
          <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">Travel · {gateway.travelStatus}</span>
          <span className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">Discovered · {gateway.discovered}</span>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-14">
        <div className="min-w-0">
          <p className="text-lg leading-relaxed text-ink/90 sm:text-xl">{gateway.summary}</p>
          <div className="mt-8 space-y-5 border-l border-line pl-5 sm:pl-6">
            {gateway.body.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="text-sm leading-[1.9] text-muted">
                {paragraph}
              </p>
            ))}
          </div>

          <section aria-labelledby="gateway-telemetry" className="mt-10">
            <h2 id="gateway-telemetry" className="mb-4 flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
              <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Gateway telemetry
            </h2>
            <dl className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2">
              {[
                ["Gateway ID", gateway.gatewayId],
                ["Origin", origin?.name ?? gateway.originUniverseId],
                ["Destination", destination?.name ?? gateway.destinationUniverseId],
                ["Stability Rating", gateway.stability],
                ["Travel Status", gateway.travelStatus],
                ["Energy Classification", gateway.energyClass],
              ].map(([label, value]) => (
                <div key={label} className="bg-abyss/80 p-4">
                  <dt className="font-display text-[0.55rem] tracking-[0.2em] uppercase text-dim">{label}</dt>
                  <dd className="mt-1.5 text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="gateway-risks" className="mt-10">
            <h2 id="gateway-risks" className="mb-4 flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
              <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Known risks
            </h2>
            <ul className="space-y-2.5">
              {gateway.risks.map((risk) => (
                <li key={risk} className="flex gap-3 text-sm leading-relaxed text-muted">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-[#ffb37a]" />
                  {risk}
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="gateway-expeditions" className="mt-10">
            <h2 id="gateway-expeditions" className="mb-4 flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
              <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Historical expeditions
            </h2>
            <ul className="flex flex-wrap gap-2">
              {gateway.expeditions.map((expedition) => (
                <li key={expedition} className="border border-line px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.1em] text-muted">
                  {expedition}
                </li>
              ))}
            </ul>
          </section>

          <div className="mt-10">
            <TravelPortal
              gatewayId={gateway.gatewayId}
              gatewayName={gateway.name}
              status={gateway.travelStatus}
              originName={origin?.name ?? gateway.originUniverseId}
              destinationName={destination?.name ?? gateway.destinationUniverseId}
              destinationHref={destinationHref}
              stability={gateway.stability}
              risks={gateway.risks}
            />
          </div>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-abyss/60">
            <h2 className="border-b border-line px-4 py-3 font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Record metadata</h2>
            <dl className="divide-y divide-line">
              {gateway.meta.map((field) => (
                <div key={field.label} className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                  <dt className="font-display text-[0.52rem] tracking-[0.16em] uppercase text-dim">{field.label}</dt>
                  <dd className="text-right text-xs text-ink">{field.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>

      <RelatedRecords items={related} />
    </article>
  );
}
