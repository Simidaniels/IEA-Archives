import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { RealmArticle, RealmList, RealmParagraphs } from "@/components/omniverse/realm-article";
import { realmRegions, unknownLocations } from "@/lib/data/omniverse-realm";

export const metadata: Metadata = {
  title: "Unknown Locations",
  description:
    "Environments in the Omniverse that exist on their own terms: a plain with no horizon, a room larger inside, light that travels toward its source, a town of two records.",
};

export default function UnknownLocationsPage() {
  const regionName = new Map(realmRegions.map((region) => [region.id, region.name]));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Discoveries"
        eyebrow="Unknown locations"
        title="Unknown locations"
        description="Environments whose geography refuses consistency: interiors larger than exteriors, light travelling toward its source, landforms that file different dimensions for different observers. Each record states what is established, what is not, and where the observations live."
        classification="UNSTABLE"
        meta={`${String(unknownLocations.length).padStart(2, "0")} locations charted (provisionally)`}
      />

      <div className="mt-8 space-y-5">
        {unknownLocations.map((location) => (
          <RealmArticle
            key={location.id}
            id={location.id}
            title={location.name}
            classification={location.classification}
            meta={[
              ["Designation", location.designation],
              ["Region", regionName.get(location.regionId) ?? location.regionId],
            ]}
            relatedIds={location.relatedIds}
          >
            <RealmParagraphs paragraphs={[location.appearance]} />
            <div className="grid gap-5 sm:grid-cols-2">
              <RealmList label="Known properties" items={location.properties} />
              <RealmList label="Unknown properties" items={location.unknownProperties} />
            </div>
            <RealmList label="Observation records" items={location.observationRecords} />
          </RealmArticle>
        ))}
      </div>
    </div>
  );
}
