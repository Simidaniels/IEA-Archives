import type {
  Anomaly,
  ArchiveDoc,
  BlackArchiveRecord,
  Character,
  ChronicleEntry,
  City,
  Civilization,
  Conflict,
  CosmicEvent,
  EntityType,
  Expedition,
  Experiment,
  Faction,
  Galaxy,
  Gateway,
  LostWorld,
  Mission,
  Relic,
  Resource,
  Species,
  Station,
  Technology,
  ThreatRecord,
  Transmission,
  Universe,
  UnknownEntity,
  Vessel,
} from "@/lib/types";
import { universes } from "./universes";
import { galaxies } from "./galaxies";
import { civilizations } from "./civilizations";
import { anomalies } from "./anomalies";
import { missions } from "./missions";
import { archives } from "./archives";
import { transmissions } from "./transmissions";
import { characters } from "./characters";
import { factions } from "./factions";
import { gateways } from "./gateways";
import { events } from "./events";
import { threats } from "./threats";
import { chronicles } from "./chronicles";
import { species } from "./species";
import { cities } from "./cities";
import { technologies } from "./technology";
import { vessels } from "./vessels";
import { stations } from "./stations";
import { resources } from "./resources";
import { conflicts } from "./conflicts";
import { expeditions } from "./expeditions";
import { entities } from "./entities";
import { experiments } from "./experiments";
import { blackArchives } from "./black-archives";
import { relics } from "./relics";
import { lostWorlds } from "./lost-worlds";

export type AnyRecord =
  | Universe
  | Galaxy
  | Civilization
  | Anomaly
  | Mission
  | ArchiveDoc
  | Transmission
  | Character
  | Faction
  | Gateway
  | CosmicEvent
  | ThreatRecord
  | ChronicleEntry
  | Species
  | City
  | Technology
  | Vessel
  | Station
  | Resource
  | Conflict
  | Expedition
  | UnknownEntity
  | Experiment
  | BlackArchiveRecord
  | Relic
  | LostWorld;

export const collections: Record<EntityType, AnyRecord[]> = {
  universe: universes,
  galaxy: galaxies,
  civilization: civilizations,
  anomaly: anomalies,
  mission: missions,
  archive: archives,
  transmission: transmissions,
  character: characters,
  faction: factions,
  gateway: gateways,
  event: events,
  threat: threats,
  chronicle: chronicles,
  species,
  city: cities,
  technology: technologies,
  vessel: vessels,
  station: stations,
  resource: resources,
  conflict: conflicts,
  expedition: expeditions,
  entity: entities,
  experiment: experiments,
  blackarchive: blackArchives,
  relic: relics,
  lostworld: lostWorlds,
};

/** Human-friendly singular label for each entity type. */
export const entityLabels: Record<EntityType, string> = {
  universe: "Universe",
  galaxy: "Galaxy",
  civilization: "Civilization",
  anomaly: "Anomaly",
  mission: "Mission",
  archive: "Archive document",
  transmission: "Transmission",
  character: "Personnel",
  faction: "Faction",
  gateway: "Gateway",
  event: "Cosmic event",
  threat: "Threat record",
  chronicle: "Chronicle",
  species: "Species",
  city: "City",
  technology: "Technology",
  vessel: "Vessel",
  station: "Station",
  resource: "Resource",
  conflict: "Conflict",
  expedition: "Expedition",
  entity: "Unknown entity",
  experiment: "Experiment",
  blackarchive: "Black archive file",
  relic: "Relic",
  lostworld: "Lost world",
};

const index = new Map<string, { record: AnyRecord; type: EntityType }>();

for (const type of Object.keys(collections) as EntityType[]) {
  for (const record of collections[type]) {
    index.set(record.id, { record, type });
    index.set(record.slug, { record, type });
  }
}

/** Resolve a record by its ID (e.g. "UNI-001") or slug (e.g. "the-origin"). */
export function getRecord(key: string): { record: AnyRecord; type: EntityType } | undefined {
  return index.get(key);
}

/** Resolve a typed record, returning undefined if the type does not match. */
export function getTyped<T extends AnyRecord>(key: string, type: EntityType): T | undefined {
  const hit = index.get(key);
  if (!hit || hit.type !== type) return undefined;
  return hit.record as T;
}

/** Route for a record's detail page. */
export function recordHref(type: EntityType, slug: string): string {
  switch (type) {
    case "universe":
      return `/universes/${slug}`;
    case "galaxy":
      return `/galaxies/${slug}`;
    case "civilization":
      return `/civilizations/${slug}`;
    case "anomaly":
      return `/anomalies/${slug}`;
    case "mission":
      return `/missions/${slug}`;
    case "archive":
      return `/archives/${slug}`;
    case "transmission":
      return `/transmissions/${slug}`;
    case "character":
      return `/personnel/${slug}`;
    case "faction":
      return `/factions/${slug}`;
    case "gateway":
      return `/gateways/${slug}`;
    case "event":
      return `/events/${slug}`;
    case "threat":
      return `/threat-monitor/${slug}`;
    case "chronicle":
      return `/chronicles/${slug}`;
    case "species":
      return `/species/${slug}`;
    case "city":
      return `/cities/${slug}`;
    case "technology":
      return `/technology/${slug}`;
    case "vessel":
      return `/fleet/${slug}`;
    case "station":
      return `/stations/${slug}`;
    case "resource":
      return `/resources/${slug}`;
    case "conflict":
      return `/conflicts/${slug}`;
    case "expedition":
      return `/expeditions/${slug}`;
    case "entity":
      return `/entities/${slug}`;
    case "experiment":
      return `/research/${slug}`;
    case "blackarchive":
      return `/black-archives/${slug}`;
    case "relic":
      return `/relics/${slug}`;
    case "lostworld":
      return `/lost-worlds/${slug}`;
  }
}

/** All records of a given type, resolved as { record, type } entries. */
export function listRecords(type: EntityType): { record: AnyRecord; type: EntityType }[] {
  return collections[type].map((record) => ({ record, type }));
}

/** Cross-references made BY a record (outgoing relations). */
export function outgoing(record: AnyRecord): { record: AnyRecord; type: EntityType }[] {
  return record.relations
    .map((relation) => getRecord(relation.id))
    .filter((hit): hit is { record: AnyRecord; type: EntityType } => Boolean(hit));
}

/** Records that reference this record (incoming relations). */
export function incoming(record: AnyRecord): { record: AnyRecord; type: EntityType }[] {
  const hits: { record: AnyRecord; type: EntityType }[] = [];
  for (const type of Object.keys(collections) as EntityType[]) {
    for (const candidate of collections[type]) {
      if (candidate.relations.some((relation) => relation.id === record.id)) {
        hits.push({ record: candidate, type });
      }
    }
  }
  return hits;
}

export {
  universes,
  galaxies,
  civilizations,
  anomalies,
  missions,
  archives,
  transmissions,
  characters,
  factions,
  gateways,
  events,
  threats,
  chronicles,
  species,
  cities,
  technologies,
  vessels,
  stations,
  resources,
  conflicts,
  expeditions,
  entities,
  experiments,
  blackArchives,
  relics,
  lostWorlds,
};
