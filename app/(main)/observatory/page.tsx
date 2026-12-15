import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { ObservatoryDeck, type Observable } from "@/components/observatory/observatory-deck";
import { galaxies, getRecord } from "@/lib/data";

export const metadata: Metadata = {
  title: "Cosmic Observatory",
  description: "A cinematic observation deck for fictional galaxies, nebulae and dimensional formations in the I.E.A. archive.",
};

export default function ObservatoryPage() {
  const observables: Observable[] = galaxies.map((galaxy) => ({
    id: galaxy.id,
    slug: galaxy.slug,
    name: galaxy.name,
    region: galaxy.region,
    threat: galaxy.threat,
    summary: galaxy.summary,
    starSystems: galaxy.starSystems,
    civilizations: galaxy.civilizations.map((id) => getRecord(id)?.record.name ?? id),
    anomalies: galaxy.anomalies.map((id) => getRecord(id)?.record.name ?? id),
    image: galaxy.image,
    imageAlt: galaxy.imageAlt,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Cosmic Observatory"
        eyebrow="Observation deck"
        title="Cosmic observatory"
        description="A cinematic catalogue of catalogued galaxies and the phenomena registered within them. Select an observable to bring it into the field. The imagery is real astronomical photography; the places are fictional."
        classification="OPEN"
        meta="05 observables · deep field"
      />
      <div className="mt-10">
        <ObservatoryDeck galaxies={observables} />
      </div>
    </div>
  );
}
