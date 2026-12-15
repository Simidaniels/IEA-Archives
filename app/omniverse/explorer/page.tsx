import type { Metadata } from "next";
import { RealmHeader } from "@/components/omniverse/realm-header";
import {
  RealmExplorer,
  type RealmNode,
  type RealmRegionNode,
} from "@/components/omniverse/realm-explorer";
import { realmLink } from "@/lib/omniverse";
import {
  realmRegions,
  unidentifiedEntities,
  unknownLocations,
  unknownStructures,
} from "@/lib/data/omniverse-realm";
import { unexplainedPhenomena, unknownCollectives, unknownObjects } from "@/lib/data/omniverse-archive";
import type { IndependenceClassification } from "@/lib/types";

export const metadata: Metadata = {
  title: "Omniverse Explorer",
  description:
    "Navigate the independent Omniverse by its cosmology regions: anchored structures and locations on the graph, unanchored entities and phenomena by search — with obscured records dimmed and unresolved connections dashed.",
};

function obscured(classification: IndependenceClassification): boolean {
  return classification === "UNOBSERVED" || classification === "FORBIDDEN";
}

function node(
  id: string,
  kind: string,
  title: string,
  classification: IndependenceClassification,
  summary: string,
  regionId: string | null,
  regionName: string,
): RealmNode {
  const link = realmLink(id);
  return {
    id,
    kind,
    title,
    classification,
    summary,
    href: link?.href ?? "/omniverse",
    regionId,
    regionName,
    obscured: obscured(classification),
  };
}

export default function RealmExplorerPage() {
  const regions: RealmRegionNode[] = realmRegions.map((region) => ({
    id: region.id,
    name: region.name,
    classification: region.classification,
    description: region.description,
    status: region.status,
    records: [
      ...unknownStructures
        .filter((s) => s.regionId === region.id)
        .map((s) => node(s.id, "Unknown structure", s.name, s.classification, s.appearance, region.id, region.name)),
      ...unknownLocations
        .filter((l) => l.regionId === region.id)
        .map((l) => node(l.id, "Unknown location", l.name, l.classification, l.appearance, region.id, region.name)),
    ],
  }));

  const unanchored: RealmNode[] = [
    ...unidentifiedEntities.map((e) =>
      node(e.id, "Unidentified entity", e.name, e.classification, e.characteristics, null, "Unanchored"),
    ),
    ...unexplainedPhenomena.map((p) =>
      node(p.id, "Unexplained phenomenon", p.name, p.classification, p.behaviour, null, "Unanchored"),
    ),
    ...unknownObjects.map((o) => node(o.id, "Unknown object", o.name, o.classification, o.description, null, "Unanchored")),
    ...unknownCollectives.map((c) =>
      node(c.id, "Unknown collective", c.name, c.classification, c.description, null, "Unanchored"),
    ),
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Omniverse Explorer"
        eyebrow="Independent exploration system"
        title="Omniverse Explorer"
        description="The realm as currently understood — which is to say, partially. Six provisional regions ring an unmapped core; anchored structures and locations plot around their regions; entities, phenomena, objects and collectives have no stable position and are reached by search and list. Dimmed dashed nodes are obscured records. Nothing here links outside the Omniverse."
        classification="UNRESOLVED"
        meta="Incomplete by design · no complete map exists"
      />
      <div className="mt-8">
        <RealmExplorer regions={regions} unanchored={unanchored} />
      </div>
    </div>
  );
}
