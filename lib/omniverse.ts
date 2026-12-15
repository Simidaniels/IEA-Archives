import type { IndependenceClassification, OmniverseClassification } from "@/lib/types";
import { getRecord, recordHref } from "@/lib/data";
import {
  higherDimensions,
  multiverseClusters,
  omniversalAnomalies,
  omniversalEntities,
  omniverseChapters,
  originRealities,
  outerVoidRecords,
} from "@/lib/data/omniverse";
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

/**
 * Unified Omniverse classification system. Labels are operational, not
 * decorative: each class carries a description and an access behaviour that
 * the Omniverse pages honour (sealed records, unverified metrics, gated
 * chapters).
 */
export const OMNI_CLASSIFICATIONS: Record<
  OmniverseClassification,
  { label: string; description: string; dotClass: string; textClass: string; access: string }
> = {
  DOCUMENTED: {
    label: "Documented",
    description: "Recorded by the I.E.A. in the archive registries.",
    dotClass: "bg-cyan",
    textClass: "text-cyan",
    access: "Open to readers with archive access.",
  },
  VERIFIED: {
    label: "Verified",
    description: "Confirmed through independent observations.",
    dotClass: "bg-emerald-300",
    textClass: "text-emerald-300",
    access: "Open; cited as established in-universe.",
  },
  THEORETICAL: {
    label: "Theoretical",
    description: "Predicted through scientific evidence; not directly observed.",
    dotClass: "bg-violet",
    textClass: "text-violet-300",
    access: "Open, presented as theory with uncertainties stated.",
  },
  UNCHARTED: {
    label: "Uncharted",
    description: "Believed to exist but not explored.",
    dotClass: "bg-amber-300",
    textClass: "text-amber-200",
    access: "Open summary; details marked as inference.",
  },
  UNSTABLE: {
    label: "Unstable",
    description: "Exhibits inconsistent reality structures.",
    dotClass: "bg-magenta",
    textClass: "text-magenta",
    access: "Open with hazard warnings; measurements may not repeat.",
  },
  INACCESSIBLE: {
    label: "Inaccessible",
    description: "Cannot currently be reached.",
    dotClass: "bg-dim",
    textClass: "text-dim",
    access: "Summary only; no access route is offered.",
  },
  CLASSIFIED: {
    label: "Classified",
    description: "Restricted information.",
    dotClass: "bg-red-400",
    textClass: "text-red-300",
    access: "Redacted until the gating discovery is unlocked.",
  },
  UNKNOWN: {
    label: "Unknown",
    description: "Existence or properties remain unexplained.",
    dotClass: "bg-ink/60",
    textClass: "text-ink/70",
    access: "Fragmentary records only; unknowns stated as unknowns.",
  },
};

export const OMNI_ROOT = {
  id: "OMN-000",
  name: "The Omniverse",
  tagline: "The totality of existence",
  observationStatus: "ACTIVE",
} as const;

/** Section anchor routes for Omniverse datasets. */
const OMNI_ROUTES: [readonly { id: string }[], string][] = [
  [multiverseClusters, "/omniverse/clusters"],
  [higherDimensions, "/omniverse/dimensions"],
  [omniversalEntities, "/omniverse/entities"],
  [omniversalAnomalies, "/omniverse/anomalies"],
  [originRealities, "/omniverse/origins"],
  [outerVoidRecords, "/omniverse/outer-void"],
  [omniverseChapters, "/omniverse/storyline"],
];

const omniNameById = new Map<string, { name: string; href: string }>();
for (const [records, route] of OMNI_ROUTES) {
  for (const record of records) {
    const name = "name" in record ? String(record.name) : "title" in record ? String(record.title) : record.id;
    omniNameById.set(record.id, { name, href: `${route}#${record.id}` });
  }
}

/** Resolve any archive or Omniverse ID to a display name and link. */
export function omniRecordLink(id: string): { name: string; href: string } | null {
  const omni = omniNameById.get(id);
  if (omni) return omni;
  const hit = getRecord(id);
  if (hit) return { name: hit.record.name, href: recordHref(hit.type, hit.record.slug) };
  return null;
}

/**
 * Independent Omniverse classification system. Evidence-based only:
 * OBSERVED means instruments/crew detected it; UNOBSERVED means inferred
 * from effects; FORBIDDEN means observation itself is restricted.
 */
export const INDEPENDENCE_CLASSIFICATIONS: Record<
  IndependenceClassification,
  { label: string; description: string; dotClass: string; textClass: string; access: string }
> = {
  OBSERVED: {
    label: "Observed",
    description: "Directly detected by expedition instruments or crew.",
    dotClass: "bg-cyan",
    textClass: "text-cyan",
    access: "Open record.",
  },
  "PARTIALLY UNDERSTOOD": {
    label: "Partially understood",
    description: "Some properties established; the rest remain open.",
    dotClass: "bg-emerald-300",
    textClass: "text-emerald-300",
    access: "Open; unknowns stated alongside knowns.",
  },
  UNRESOLVED: {
    label: "Unresolved",
    description: "Evidence exists, but explanations conflict.",
    dotClass: "bg-amber-300",
    textClass: "text-amber-200",
    access: "Open; contradictions preserved, not reconciled.",
  },
  UNSTABLE: {
    label: "Unstable",
    description: "Observation changes over time or by observer.",
    dotClass: "bg-magenta",
    textClass: "text-magenta",
    access: "Open with instability warnings.",
  },
  "NON-LOCAL": {
    label: "Non-local",
    description: "Cannot be assigned a stable location.",
    dotClass: "bg-violet",
    textClass: "text-violet-300",
    access: "Open; location fields describe effects, not positions.",
  },
  UNCLASSIFIABLE: {
    label: "Unclassifiable",
    description: "Existing classification models fail on this record.",
    dotClass: "bg-ink/60",
    textClass: "text-ink/70",
    access: "Open; the failure of the model is the finding.",
  },
  UNOBSERVED: {
    label: "Unobserved",
    description: "Existence is suspected but not directly detected.",
    dotClass: "bg-dim",
    textClass: "text-dim",
    access: "Inferred summaries only.",
  },
  FORBIDDEN: {
    label: "Forbidden",
    description: "Observation or interaction restricted by standing order.",
    dotClass: "bg-red-400",
    textClass: "text-red-300",
    access: "Summary only; approach prohibited.",
  },
};

/** Realm-only routes for every independent dataset record. */
const REALM_ROUTES: [readonly { id: string }[], string][] = [
  [unknownStructures, "/omniverse/structures"],
  [unidentifiedEntities, "/omniverse/entities"],
  [unknownLocations, "/omniverse/locations"],
  [unexplainedPhenomena, "/omniverse/phenomena"],
  [unknownObjects, "/omniverse/structures"],
  [unknownCollectives, "/omniverse/unwritten"],
  [observationRecords, "/omniverse/observations"],
  [expeditionLogs, "/omniverse/expedition-logs"],
  [signalRecords, "/omniverse/signals"],
  [presenceChapters, "/omniverse/storyline"],
];

const realmNameById = new Map<string, { name: string; href: string }>();
realmNameById.set("WAYFARER", { name: wayfarerArrival.name, href: "/omniverse/arrival" });
for (const [records, route] of REALM_ROUTES) {
  for (const record of records) {
    const name =
      "name" in record ? String(record.name) : "title" in record ? String(record.title) : record.id;
    realmNameById.set(record.id, { name, href: `${route}#${record.id}` });
  }
}
for (const region of realmRegions) {
  realmNameById.set(region.id, { name: region.name, href: "/omniverse#cosmology" });
}

/**
 * Resolve an ID **inside the Omniverse realm only**. Returns null for any
 * main-archive record — the independence guarantee behind every realm link.
 */
export function realmLink(id: string): { name: string; href: string } | null {
  return realmNameById.get(id) ?? null;
}

/** Realm metrics computed from the independent datasets (never invented). */
export function realmMetrics() {
  const unresolvedPool = [
    ...unknownStructures,
    ...unidentifiedEntities,
    ...unknownLocations,
    ...unexplainedPhenomena,
    ...unknownObjects,
    ...unknownCollectives,
  ];
  return {
    structures: unknownStructures.length,
    entities: unidentifiedEntities.length,
    locations: unknownLocations.length,
    phenomena: unexplainedPhenomena.length,
    objects: unknownObjects.length,
    collectives: unknownCollectives.length,
    observations: observationRecords.length,
    signals: signalRecords.length,
    regions: realmRegions.length,
    unresolved: unresolvedPool.filter(
      (record) =>
        record.classification === "UNRESOLVED" ||
        record.classification === "UNCLASSIFIABLE" ||
        record.classification === "UNOBSERVED",
    ).length,
    forbidden: unresolvedPool.filter((record) => record.classification === "FORBIDDEN").length,
  };
}
