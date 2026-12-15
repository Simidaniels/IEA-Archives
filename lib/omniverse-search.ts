import { searchEntries, type SearchEntry } from "@/lib/search";
import { realmLink } from "@/lib/omniverse";
import {
  realmRegions,
  unidentifiedEntities,
  unknownLocations,
  unknownStructures,
} from "@/lib/data/omniverse-realm";
import {
  expeditionLogs,
  observationRecords,
  presenceChapters,
  signalRecords,
  unexplainedPhenomena,
  unknownCollectives,
  unknownObjects,
  wayfarerArrival,
} from "@/lib/data/omniverse-archive";
import type { IndependenceClassification } from "@/lib/types";

/**
 * Omniverse-only search index. Built exclusively from the independent realm
 * datasets — nothing here can return a main-archive record, by construction
 * (there is no path from this builder to `collections`).
 */
export interface RealmSearchEntry extends SearchEntry {
  independence: IndependenceClassification;
}

let cached: RealmSearchEntry[] | null = null;

export function buildRealmIndex(): RealmSearchEntry[] {
  if (cached) return cached;

  const byKey = new Map<string, RealmSearchEntry>();
  const push = (
    id: string,
    title: string,
    category: string,
    description: string,
    classification: IndependenceClassification,
    status: string | undefined,
    keywords: string,
  ) => {
    const link = realmLink(id);
    if (!link) return;
    const key = `${id}|${link.href}`;
    if (byKey.has(key)) return;
    byKey.set(key, {
      id,
      title,
      category,
      description,
      classification,
      status,
      route: link.href,
      independence: classification,
      nameLower: title.toLowerCase(),
      idLower: id.toLowerCase(),
      keywordsLower: keywords.toLowerCase(),
      descriptionLower: description.toLowerCase(),
    });
  };

  for (const region of realmRegions) {
    push(region.id, region.name, "Cosmology region", region.description, region.classification, region.status, region.description);
  }
  for (const record of unknownStructures) {
    push(record.id, record.name, "Unknown structure", record.appearance, record.classification, record.designation, `${record.knownProperties.join(" ")} ${record.unknownProperties.join(" ")} ${record.evidence.join(" ")} ${record.observationHistory.join(" ")}`);
  }
  for (const record of unidentifiedEntities) {
    push(record.id, record.name, "Unidentified entity", record.characteristics, record.classification, record.form, `${record.behaviour} ${record.observedEffects.join(" ")} ${record.unknowns.join(" ")} ${record.incidents.join(" ")}`);
  }
  for (const record of unknownLocations) {
    push(record.id, record.name, "Unknown location", record.appearance, record.classification, record.designation, `${record.properties.join(" ")} ${record.unknownProperties.join(" ")} ${record.observationRecords.join(" ")}`);
  }
  for (const record of unexplainedPhenomena) {
    push(record.id, record.name, "Unexplained phenomenon", record.behaviour, record.classification, record.category, `${record.symptoms.join(" ")} ${record.contradiction}`);
  }
  for (const record of unknownObjects) {
    push(record.id, record.name, "Unknown object", record.description, record.classification, record.proposedNatures.join(" / "), `${record.establishedFacts.join(" ")} ${record.unknowns.join(" ")}`);
  }
  for (const record of unknownCollectives) {
    push(record.id, record.name, "Unknown collective", record.description, record.classification, undefined, `${record.organisationEvidence} ${record.communication} ${record.uncertainties.join(" ")}`);
  }
  for (const record of observationRecords) {
    push(record.id, record.title, "Observation record", record.summary, record.classification, record.reliability, `${record.detail} ${record.source} ${record.date}`);
  }
  for (const record of expeditionLogs) {
    push(record.id, record.title, "Expedition log", record.summary, record.classification, record.cycle, record.detail);
  }
  for (const record of signalRecords) {
    push(record.id, record.title, "Signal record", record.summary, record.classification, record.reliability, `${record.detail} ${record.date}`);
  }
  for (const chapter of presenceChapters) {
    push(chapter.id, `${chapter.chapter} — ${chapter.title}`, "PRESENCE storyline", chapter.summary, chapter.requiresDiscoveryId ? "UNRESOLVED" : "OBSERVED", chapter.chapter, `${chapter.body.join(" ")} ${chapter.evidence.join(" ")}`);
  }
  push(
    "WAYFARER",
    `${wayfarerArrival.designation} — ${wayfarerArrival.name}`,
    "Arrival record",
    wayfarerArrival.crashReport,
    "OBSERVED",
    wayfarerArrival.recoveryStatus,
    `${wayfarerArrival.crossingHistory.join(" ")} ${wayfarerArrival.damageAssessment.join(" ")} ${wayfarerArrival.firstObservations.join(" ")} ${wayfarerArrival.message}`,
  );

  cached = Array.from(byKey.values());
  return cached;
}

export function searchRealm(rawQuery: string, limit = 30): RealmSearchEntry[] {
  const index = buildRealmIndex();
  return searchEntries(index, rawQuery, limit) as RealmSearchEntry[];
}
