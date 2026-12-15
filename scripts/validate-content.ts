/**
 * Content integrity check: every cross-reference in the fictional archive must
 * resolve to a real record of the declared type.
 *
 * Run with: npm run validate
 */
import { collections, getRecord } from "../lib/data";
import { caseFiles } from "../lib/data/case-files";
import { storyChapters } from "../lib/data/story";
import { discoveries } from "../lib/data/discoveries";
import { scanRegions } from "../lib/data/scans";
import { languages } from "../lib/data/languages";
import {
  tradeRoutes,
  senateVotes,
  senateTreaties,
} from "../lib/data/trade";
import { zeroPointFiles } from "../lib/data/zero-point";
import { manufacturers } from "../lib/data/manufacturers";
import { zeroPointEvidence } from "../lib/data/zero-point-evidence";
import {
  higherDimensions,
  multiverseClusters,
  omniversalAnomalies,
  omniversalEntities,
  omniverseChapters,
  originRealities,
  outerVoidRecords,
} from "../lib/data/omniverse";
import {
  realmRegions,
  unidentifiedEntities,
  unknownLocations,
  unknownStructures,
} from "../lib/data/omniverse-realm";
import {
  expeditionLogs,
  observationRecords,
  presenceChapters,
  signalRecords,
  unexplainedPhenomena,
  unknownCollectives,
  unknownObjects,
} from "../lib/data/omniverse-archive";
import type { EntityType } from "../lib/types";

const errors: string[] = [];
const seen = new Set<string>();

function requireRef(owner: string, id: string, expected?: EntityType): void {
  const hit = getRecord(id);
  if (!hit) {
    errors.push(`${owner}: unresolved reference "${id}"`);
    return;
  }
  if (expected && hit.type !== expected) {
    errors.push(`${owner}: "${id}" is a ${hit.type}, expected ${expected}`);
  }
}

for (const type of Object.keys(collections) as EntityType[]) {
  for (const record of collections[type]) {
    if (seen.has(record.id)) errors.push(`Duplicate record ID: ${record.id}`);
    seen.add(record.id);

    for (const relation of record.relations) {
      requireRef(record.id, relation.id, relation.type);
    }

    if (type === "universe" && "galaxyIds" in record) {
      record.galaxyIds.forEach((id) => requireRef(record.id, id, "galaxy"));
      record.civilizations.forEach((id) => requireRef(record.id, id, "civilization"));
      record.anomalies.forEach((id) => requireRef(record.id, id, "anomaly"));
    }
    if (type === "galaxy" && "starSystems" in record) {
      record.civilizations.forEach((id) => requireRef(record.id, id, "civilization"));
      record.anomalies.forEach((id) => requireRef(record.id, id, "anomaly"));
    }
    if (type === "civilization" && "homeUniverseId" in record) {
      requireRef(record.id, record.homeUniverseId, "universe");
      requireRef(record.id, record.galaxyId, "galaxy");
    }
    if (type === "mission" && "destinationId" in record) {
      requireRef(record.id, record.destinationId);
    }
    if (type === "gateway" && "originUniverseId" in record) {
      requireRef(record.id, record.originUniverseId, "universe");
      requireRef(record.id, record.destinationUniverseId, "universe");
    }
    if (type === "event" && "eventId" in record) {
      requireRef(record.id, record.locationId);
      record.missionIds.forEach((id) => requireRef(record.id, id, "mission"));
      record.factionIds.forEach((id) => requireRef(record.id, id, "faction"));
      record.anomalyIds.forEach((id) => requireRef(record.id, id, "anomaly"));
    }
    if (type === "threat" && "threatId" in record) {
      requireRef(record.id, record.locationId);
    }
    if (type === "chronicle" && "linkedIds" in record) {
      for (const id of record.linkedIds) {
        if (id.startsWith("CASE-")) {
          if (!caseFiles.some((caseFile) => caseFile.id === id)) errors.push(`${record.id}: unresolved case reference "${id}"`);
        } else {
          requireRef(record.id, id);
        }
      }
    }

    /* Phase 3: expanded universe datasets. */
    if (type === "species" && "speciesId" in record) {
      requireRef(record.id, record.homeUniverseId, "universe");
      requireRef(record.id, record.galaxyId, "galaxy");
      if (record.homeworldId) requireRef(record.id, record.homeworldId, "city");
      record.civilizationIds.forEach((id) => requireRef(record.id, id, "civilization"));
      if (record.languageId && !languages.some((language) => language.id === record.languageId)) {
        errors.push(`${record.id}: unknown language "${record.languageId}"`);
      }
    }
    if (type === "city" && "cityId" in record) {
      requireRef(record.id, record.universeId, "universe");
      requireRef(record.id, record.galaxyId, "galaxy");
      record.dominantSpecies.forEach((id) => requireRef(record.id, id, "species"));
      record.conflicts.forEach((id) => requireRef(record.id, id, "conflict"));
      record.missionIds.forEach((id) => requireRef(record.id, id, "mission"));
      record.factionIds.forEach((id) => requireRef(record.id, id, "faction"));
    }
    if (type === "technology" && "techId" in record) {
      if (record.inventorCivilizationId) requireRef(record.id, record.inventorCivilizationId, "civilization");
    }
    if (type === "vessel" && "shipClass" in record) {
      requireRef(record.id, record.originCivilizationId, "civilization");
      if (record.manufacturerId && !manufacturers.some((manufacturer) => manufacturer.id === record.manufacturerId)) {
        errors.push(`${record.id}: unknown manufacturer "${record.manufacturerId}"`);
      }
      if (record.operatorFactionId) requireRef(record.id, record.operatorFactionId, "faction");
    }
    if (type === "station" && "stationId" in record) {
      requireRef(record.id, record.locationId);
    }
    if (type === "resource" && "resourceId" in record) {
      record.civilizationIds.forEach((id) => requireRef(record.id, id, "civilization"));
    }
    if (type === "conflict" && "conflictId" in record) {
      record.locations.forEach((id) => requireRef(record.id, id));
      record.factionIds.forEach((id) => requireRef(record.id, id, "faction"));
      record.technologyIds.forEach((id) => requireRef(record.id, id, "technology"));
    }
    if (type === "expedition" && "expeditionId" in record) {
      requireRef(record.id, record.vesselId, "vessel");
      record.crew.forEach((id) => requireRef(record.id, id, "character"));
      requireRef(record.id, record.destinationId);
      if (record.lastTransmissionId) requireRef(record.id, record.lastTransmissionId, "transmission");
      record.anomalyIds.forEach((id) => requireRef(record.id, id, "anomaly"));
      for (const id of record.caseFileIds) {
        if (!caseFiles.some((caseFile) => caseFile.id === id)) errors.push(`${record.id}: unresolved case reference "${id}"`);
      }
    }
    if (type === "entity" && "entityId" in record) {
      record.anomalyIds.forEach((id) => requireRef(record.id, id, "anomaly"));
    }
    if (type === "experiment" && "experimentId" in record) {
      record.team.forEach((id) => requireRef(record.id, id, "character"));
      record.technologyIds.forEach((id) => requireRef(record.id, id, "technology"));
    }
    if (type === "blackarchive" && "fileId" in record) {
      for (const id of record.relatedIds) {
        if (id.startsWith("CASE-")) {
          if (!caseFiles.some((caseFile) => caseFile.id === id)) errors.push(`${record.id}: unresolved case reference "${id}"`);
        } else {
          requireRef(record.id, id);
        }
      }
      for (const id of record.caseFileIds) {
        if (!caseFiles.some((caseFile) => caseFile.id === id)) errors.push(`${record.id}: unresolved case reference "${id}"`);
      }
    }
    if (type === "relic" && "relicId" in record) {
      if (!record.structure || !record.material || !record.recoveryDate || !record.storageFacility) {
        errors.push(`${record.id}: relic missing required provenance/physical fields`);
      }
      if (record.discoveryLocationId) requireRef(record.id, record.discoveryLocationId);
      if (record.originalCivilizationId) requireRef(record.id, record.originalCivilizationId, "civilization");
      if (record.recoveryExpeditionId) requireRef(record.id, record.recoveryExpeditionId, "expedition");
    }
    if (type === "lostworld" && "lostWorldId" in record) {
      requireRef(record.id, record.galaxyId, "galaxy");
      requireRef(record.id, record.universeId, "universe");
      if (record.previousCivilizationId) requireRef(record.id, record.previousCivilizationId, "civilization");
      record.nativeSpeciesIds.forEach((id) => requireRef(record.id, id, "species"));
      record.anomalyIds.forEach((id) => requireRef(record.id, id, "anomaly"));
      record.expeditionIds.forEach((id) => requireRef(record.id, id, "expedition"));
    }
  }
}

const caseIds = new Set<string>();
for (const caseFile of caseFiles) {
  if (caseIds.has(caseFile.id)) errors.push(`Duplicate case ID: ${caseFile.id}`);
  caseIds.add(caseFile.id);
  requireRef(caseFile.id, caseFile.locationId);
  caseFile.assignedPersonnel.forEach((id) => requireRef(caseFile.id, id, "character"));
  caseFile.anomalyIds.forEach((id) => requireRef(caseFile.id, id, "anomaly"));
  caseFile.missionIds.forEach((id) => requireRef(caseFile.id, id, "mission"));
  caseFile.factionIds.forEach((id) => requireRef(caseFile.id, id, "faction"));
  caseFile.documentIds.forEach((id) => requireRef(caseFile.id, id));
  for (const evidence of caseFile.evidence) {
    if (evidence.requires && !discoveries.some((discovery) => discovery.id === evidence.requires)) {
      errors.push(`${caseFile.id}/${evidence.id}: unknown discovery requirement "${evidence.requires}"`);
    }
    if (evidence.documentId) requireRef(`${caseFile.id}/${evidence.id}`, evidence.documentId);
  }
}

const chapterIds = new Set(storyChapters.map((chapter) => chapter.id));
for (const chapter of storyChapters) {
  for (const choice of chapter.choices) {
    if (choice.nextChapterId && !chapterIds.has(choice.nextChapterId)) {
      errors.push(`${chapter.id}/${choice.id}: unknown next chapter "${choice.nextChapterId}"`);
    }
    choice.reveals.forEach((id) => {
      if (!discoveries.some((discovery) => discovery.id === id)) errors.push(`${chapter.id}/${choice.id}: unknown reveal "${id}"`);
    });
  }
}

for (const discovery of discoveries) {
  const { condition } = discovery;
  if (condition.type === "chapter" && !chapterIds.has(condition.target)) errors.push(`${discovery.id}: unknown chapter "${condition.target}"`);
  if (condition.type === "scan" && !scanRegions.some((region) => region.id === condition.target)) errors.push(`${discovery.id}: unknown scan region "${condition.target}"`);
  if (condition.type === "case" && !caseFiles.some((caseFile) => caseFile.evidence.some((evidence) => evidence.id === condition.target))) {
    errors.push(`${discovery.id}: unknown evidence "${condition.target}"`);
  }
  if (condition.type === "journey" && getRecord(condition.target)?.type !== "gateway") {
    errors.push(`${discovery.id}: journey target "${condition.target}" is not a gateway`);
  }
}

for (const region of scanRegions) requireRef(region.id, region.universeId, "universe");
for (const language of languages) requireRef(language.id, language.civilizationId, "civilization");

/* Trade, senate and the Zero Point thread are standalone datasets. */
const standaloneIds = new Set<string>();
for (const route of tradeRoutes) {
  if (standaloneIds.has(route.id)) errors.push(`Duplicate standalone ID: ${route.id}`);
  standaloneIds.add(route.id);
  requireRef(route.id, route.fromCityId, "city");
  requireRef(route.id, route.toCityId, "city");
  route.commodityIds.forEach((id) => requireRef(route.id, id, "resource"));
  requireRef(route.id, route.operatorFactionId, "faction");
}
for (const vote of senateVotes) {
  if (standaloneIds.has(vote.id)) errors.push(`Duplicate standalone ID: ${vote.id}`);
  standaloneIds.add(vote.id);
  for (const id of [...vote.for, ...vote.against, ...vote.abstained]) requireRef(vote.id, id);
}
for (const treaty of senateTreaties) {
  if (standaloneIds.has(treaty.id)) errors.push(`Duplicate standalone ID: ${treaty.id}`);
  standaloneIds.add(treaty.id);
  for (const party of treaty.parties) {
    if (party !== "I.E.A.") requireRef(treaty.id, party);
  }
}
for (const file of zeroPointFiles) {
  if (standaloneIds.has(file.id)) errors.push(`Duplicate standalone ID: ${file.id}`);
  standaloneIds.add(file.id);
  file.linkedIds.forEach((id) => requireRef(file.id, id));
}
for (const manufacturer of manufacturers) {
  if (standaloneIds.has(manufacturer.id)) errors.push(`Duplicate standalone ID: ${manufacturer.id}`);
  standaloneIds.add(manufacturer.id);
  if (manufacturer.civilizationId) requireRef(manufacturer.id, manufacturer.civilizationId, "civilization");
  if (manufacturer.factionId) requireRef(manufacturer.id, manufacturer.factionId, "faction");
  if (manufacturer.shipyardLocationId) requireRef(manufacturer.id, manufacturer.shipyardLocationId);
}
for (const evidence of zeroPointEvidence) {
  if (standaloneIds.has(evidence.id)) errors.push(`Duplicate standalone ID: ${evidence.id}`);
  standaloneIds.add(evidence.id);
  evidence.personnelIds.forEach((id) => requireRef(evidence.id, id, "character"));
  evidence.expeditionIds.forEach((id) => requireRef(evidence.id, id, "expedition"));
  evidence.technologyIds.forEach((id) => requireRef(evidence.id, id, "technology"));
  evidence.civilizationIds.forEach((id) => requireRef(evidence.id, id, "civilization"));
  evidence.caseFileIds.forEach((id) => {
    if (!caseFiles.some((caseFile) => caseFile.id === id)) errors.push(`${evidence.id}: unresolved case reference "${id}"`);
  });
  evidence.linkedIds.forEach((id) => requireRef(evidence.id, id));
  if (evidence.requiresDiscoveryId && !discoveries.some((discovery) => discovery.id === evidence.requiresDiscoveryId)) {
    errors.push(`${evidence.id}: unknown discovery requirement "${evidence.requiresDiscoveryId}"`);
  }
}

/* Omniverse datasets are standalone: their IDs are valid link targets too. */
const omniIds = new Set<string>([
  ...multiverseClusters.map((cluster) => cluster.id),
  ...higherDimensions.map((dimension) => dimension.id),
  ...omniversalEntities.map((entity) => entity.id),
  ...omniversalAnomalies.map((anomaly) => anomaly.id),
  ...originRealities.map((origin) => origin.id),
  ...outerVoidRecords.map((record) => record.id),
  ...omniverseChapters.map((chapter) => chapter.id),
]);
function requireRefAnywhere(owner: string, id: string): void {
  if (omniIds.has(id)) return;
  requireRef(owner, id);
}
const omniSeen = new Set<string>();
function trackOmniId(id: string): void {
  if (omniSeen.has(id) || standaloneIds.has(id)) errors.push(`Duplicate Omniverse ID: ${id}`);
  omniSeen.add(id);
}
const clusterByUniverse = new Map<string, string>();
for (const cluster of multiverseClusters) {
  trackOmniId(cluster.id);
  for (const universeId of cluster.containedUniverseIds) {
    requireRef(cluster.id, universeId, "universe");
    const existing = clusterByUniverse.get(universeId);
    if (existing) errors.push(`${universeId}: assigned to both ${existing} and ${cluster.id}`);
    clusterByUniverse.set(universeId, cluster.id);
  }
  cluster.relatedAnomalyIds.forEach((id) => requireRef(cluster.id, id, "anomaly"));
  cluster.relatedEntityIds.forEach((id) => requireRefAnywhere(cluster.id, id));
  cluster.linkedIds.forEach((id) => requireRefAnywhere(cluster.id, id));
}
for (const type of Object.keys(collections) as EntityType[]) {
  if (type !== "universe") continue;
  for (const record of collections[type]) {
    if (!clusterByUniverse.has(record.id)) errors.push(`${record.id}: universe not assigned to any multiverse cluster`);
  }
}
for (const dimension of higherDimensions) {
  trackOmniId(dimension.id);
  dimension.linkedIds.forEach((id) => requireRefAnywhere(dimension.id, id));
}
for (const entity of omniversalEntities) {
  trackOmniId(entity.id);
  entity.civilizationIds.forEach((id) => requireRef(entity.id, id, "civilization"));
  entity.linkedIds.forEach((id) => requireRefAnywhere(entity.id, id));
}
for (const anomaly of omniversalAnomalies) {
  trackOmniId(anomaly.id);
  anomaly.affectedUniverseIds.forEach((id) => requireRef(anomaly.id, id, "universe"));
  anomaly.caseFileIds.forEach((id) => {
    if (!caseFiles.some((caseFile) => caseFile.id === id)) errors.push(`${anomaly.id}: unresolved case reference "${id}"`);
  });
  anomaly.linkedIds.forEach((id) => requireRefAnywhere(anomaly.id, id));
}
for (const origin of originRealities) {
  trackOmniId(origin.id);
  origin.linkedIds.forEach((id) => requireRefAnywhere(origin.id, id));
}
for (const record of outerVoidRecords) {
  trackOmniId(record.id);
  record.linkedIds.forEach((id) => requireRefAnywhere(record.id, id));
  if (record.requiresDiscoveryId && !discoveries.some((discovery) => discovery.id === record.requiresDiscoveryId)) {
    errors.push(`${record.id}: unknown discovery requirement "${record.requiresDiscoveryId}"`);
  }
}
const omniChapterIds = new Set(omniverseChapters.map((chapter) => chapter.id));
for (const chapter of omniverseChapters) {
  trackOmniId(chapter.id);
  if (chapter.nextChapterId && !omniChapterIds.has(chapter.nextChapterId)) {
    errors.push(`${chapter.id}: unknown next chapter "${chapter.nextChapterId}"`);
  }
  chapter.linkedIds.forEach((id) => requireRefAnywhere(chapter.id, id));
  if (chapter.requiresDiscoveryId && !discoveries.some((discovery) => discovery.id === chapter.requiresDiscoveryId)) {
    errors.push(`${chapter.id}: unknown discovery requirement "${chapter.requiresDiscoveryId}"`);
  }
}

/* Independent realm: every cross-reference must resolve INSIDE the realm. */
const realmIds = new Set<string>([
  ...realmRegions.map((region) => region.id),
  ...unknownStructures.map((record) => record.id),
  ...unidentifiedEntities.map((record) => record.id),
  ...unknownLocations.map((record) => record.id),
  ...unexplainedPhenomena.map((record) => record.id),
  ...unknownObjects.map((record) => record.id),
  ...unknownCollectives.map((record) => record.id),
  ...observationRecords.map((record) => record.id),
  ...expeditionLogs.map((record) => record.id),
  ...signalRecords.map((record) => record.id),
  ...presenceChapters.map((record) => record.id),
]);
const realmSeen = new Set<string>();
function requireRealmRef(owner: string, id: string): void {
  if (!realmIds.has(id)) errors.push(`${owner}: reference "${id}" escapes the Omniverse realm`);
}
function trackRealmId(id: string): void {
  if (realmSeen.has(id) || seen.has(id)) errors.push(`Duplicate realm/collection ID: ${id}`);
  realmSeen.add(id);
}
const realmRegionIds = new Set(realmRegions.map((region) => region.id));
for (const region of realmRegions) trackRealmId(region.id);
for (const record of unknownStructures) {
  trackRealmId(record.id);
  if (!realmRegionIds.has(record.regionId)) errors.push(`${record.id}: unknown region "${record.regionId}"`);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of unidentifiedEntities) {
  trackRealmId(record.id);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of unknownLocations) {
  trackRealmId(record.id);
  if (!realmRegionIds.has(record.regionId)) errors.push(`${record.id}: unknown region "${record.regionId}"`);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of unexplainedPhenomena) {
  trackRealmId(record.id);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of unknownObjects) {
  trackRealmId(record.id);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of unknownCollectives) {
  trackRealmId(record.id);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of observationRecords) {
  trackRealmId(record.id);
  if (!realmRegionIds.has(record.regionId)) errors.push(`${record.id}: unknown region "${record.regionId}"`);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of expeditionLogs) {
  trackRealmId(record.id);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
for (const record of signalRecords) {
  trackRealmId(record.id);
  record.relatedIds.forEach((id) => requireRealmRef(record.id, id));
}
const presenceIds = new Set(presenceChapters.map((chapter) => chapter.id));
for (const chapter of presenceChapters) {
  trackRealmId(chapter.id);
  if (chapter.nextChapterId && !presenceIds.has(chapter.nextChapterId)) {
    errors.push(`${chapter.id}: unknown next chapter "${chapter.nextChapterId}"`);
  }
  chapter.linkedIds.forEach((id) => requireRealmRef(chapter.id, id));
  if (chapter.requiresDiscoveryId && !discoveries.some((discovery) => discovery.id === chapter.requiresDiscoveryId)) {
    errors.push(`${chapter.id}: unknown discovery requirement "${chapter.requiresDiscoveryId}"`);
  }
}

const recordCount = [...seen].length;
if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(`Content validation passed: ${recordCount} records, ${caseFiles.length} case files, ${storyChapters.length} story chapters, ${discoveries.length} discoveries.`);
