/** Shared, strict content model for the I.E.A. multiverse archive. */

export type EntityType =
  | "universe"
  | "galaxy"
  | "civilization"
  | "anomaly"
  | "mission"
  | "archive"
  | "transmission"
  | "character"
  | "faction"
  | "gateway"
  | "event"
  | "threat"
  | "chronicle"
  | "species"
  | "city"
  | "technology"
  | "vessel"
  | "station"
  | "resource"
  | "conflict"
  | "expedition"
  | "entity"
  | "experiment"
  | "blackarchive"
  | "relic"
  | "lostworld";

export type Clearance =
  | "OPEN"
  | "RESTRICTED"
  | "CLASSIFIED"
  | "TOP SECRET"
  | "EYES ONLY";

export type Threat = "MINIMAL" | "LOW" | "MODERATE" | "HIGH" | "SEVERE" | "UNKNOWN";

export type RecordStatus =
  | "ACTIVE"
  | "MONITORED"
  | "UNEXPLORED"
  | "QUARANTINED"
  | "CONTACT LOST"
  | "CLASSIFIED"
  | "DECLASSIFIED"
  | "ARCHIVED"
  | "PLANNING"
  | "COMPLETED";

export type AnomalyCategory =
  | "WORMHOLE"
  | "DIMENSIONAL FRACTURE"
  | "TEMPORAL DISTORTION"
  | "UNKNOWN SIGNAL"
  | "REALITY OVERLAP"
  | "ANCIENT STRUCTURE"
  | "UNIDENTIFIED ENTITY";

export interface Relation {
  type: EntityType;
  id: string;
  note?: string;
}

export interface MetaField {
  label: string;
  value: string;
}

export interface EntityBase {
  id: string;
  slug: string;
  name: string;
  designation: string;
  classification: Clearance;
  summary: string;
  body: string[];
  discovered: string;
  status: RecordStatus;
  /** Optional: records without imagery render a procedural identity panel. */
  image?: string;
  imageAlt?: string;
  tags: string[];
  relations: Relation[];
  meta: MetaField[];
}

export interface Universe extends EntityBase {
  threat: Threat;
  galaxyIds: string[];
  environment: string[];
  civilizations: string[];
  coordinates: string;
  anomalies: string[];
  /** Discovery IDs that must be unlocked before the sealed dossier opens. */
  requiresDiscoveries?: string[];
  /** In-universe catalogue number, e.g. "013". */
  realityCode?: string;
}

export interface Galaxy extends EntityBase {
  threat: Threat;
  region: string;
  starSystems: string[];
  civilizations: string[];
  anomalies: string[];
}

export interface Civilization extends EntityBase {
  species: string;
  homeUniverseId: string;
  galaxyId: string;
  culture: string;
  technology: string;
  politics: string;
  ieaRelation: string;
  contactStatus: string;
  threat: Threat;
}

export interface Anomaly extends EntityBase {
  category: AnomalyCategory;
  location: string;
  risk: Threat;
  investigation: string[];
  currentStatus: string;
}

export interface Mission extends EntityBase {
  missionId: string;
  objective: string;
  destinationId: string;
  team: string;
  threat: Threat;
  outcome: string;
  discoveries: string[];
  launched: string;
}

export interface ArchiveDoc extends EntityBase {
  documentType: string;
  author: string;
  date: string;
  redactions: number;
  excerpt: string;
}

export interface Transmission extends EntityBase {
  signalId: string;
  origin: string;
  received: string;
  strength: string;
  decoded: string;
  translationStatus: string;
  threat: Threat;
  frequency: string;
  raw: string;
}

/* ------------------------------------------------------------------ */
/* Phase 2 entities                                                    */
/* ------------------------------------------------------------------ */

export interface Character extends EntityBase {
  personnelId: string;
  position: string;
  department: string;
  clearanceLevel: Clearance;
  affiliations: string[];
  knownMissions: string[];
  publicRecord: string;
  classifiedRecord: string;
  anomalyNote?: string;
}

export interface Faction extends EntityBase {
  factionId: string;
  origin: string;
  territory: string[];
  technologyLevel: string;
  politics: string;
  leadership: string[];
  objectives: string[];
  ieaRelation: string;
  allies: string[];
  enemies: string[];
  threat: Threat;
}

export type GatewayStatus = "OPEN" | "RESTRICTED" | "UNSTABLE" | "SEALED" | "UNKNOWN";

export interface Gateway extends EntityBase {
  gatewayId: string;
  originUniverseId: string;
  destinationUniverseId: string;
  stability: string;
  travelStatus: GatewayStatus;
  energyClass: string;
  risks: string[];
  expeditions: string[];
}

export interface CosmicEvent extends EntityBase {
  eventId: string;
  eventClass: string;
  locationId: string;
  threat: Threat;
  investigationStatus: string;
  missionIds: string[];
  factionIds: string[];
  anomalyIds: string[];
  history: string[];
}

export interface ThreatRecord extends EntityBase {
  threatId: string;
  severity: Threat;
  locationId: string;
  firstDetected: string;
  currentStatus: string;
  investigationNotes: string[];
  incidents: string[];
}

export interface ChronicleEntry extends EntityBase {
  chronicleId: string;
  year: string;
  era: string;
  linkedIds: string[];
}

/* ------------------------------------------------------------------ */
/* Phase 2 narrative systems                                           */
/* ------------------------------------------------------------------ */

export interface EvidenceItem {
  id: string;
  title: string;
  summary: string;
  /** Discovery ID that must be unlocked before this evidence is readable. */
  requires?: string;
  documentId?: string;
}

export interface CaseFile {
  id: string;
  slug: string;
  caseId: string;
  title: string;
  classification: Clearance;
  status: string;
  locationId: string;
  assignedPersonnel: string[];
  anomalyIds: string[];
  missionIds: string[];
  factionIds: string[];
  summary: string;
  body: string[];
  evidence: EvidenceItem[];
  timeline: { date: string; entry: string }[];
  documentIds: string[];
  resolution: string;
}

export interface StoryChoice {
  id: string;
  label: string;
  description: string;
  reveals: string[];
  nextChapterId: string | null;
  ending?: string;
}

export interface StoryChapter {
  id: string;
  chapter: number;
  title: string;
  setup: string;
  body: string[];
  choices: StoryChoice[];
}

export type DiscoveryCondition =
  | { type: "visit"; target: string }
  | { type: "chapter"; target: string }
  | { type: "scan"; target: string }
  | { type: "case"; target: string }
  | { type: "journey"; target: string };

export interface Discovery {
  id: string;
  name: string;
  clue: string;
  condition: DiscoveryCondition;
  reward: string;
  classification: Clearance;
  summary: string;
}

export interface ScanResult {
  id: string;
  label: string;
  classification: string;
  threat: Threat;
  detail: string;
}

export interface ScanRegion {
  id: string;
  name: string;
  universeId: string;
  description: string;
  results: ScanResult[];
}

export interface Glyph {
  symbol: string;
  roman: string;
  meaning: string;
}

export interface AlienLanguage {
  id: string;
  name: string;
  species: string;
  civilizationId: string;
  description: string;
  glyphs: Glyph[];
  lexicon: { term: string; translation: string; confidence: string }[];
  phrases: { original: string; translation: string; confidence: string }[];
}

/* ------------------------------------------------------------------ */
/* Phase 3 universe expansion                                          */
/* ------------------------------------------------------------------ */

export type SpeciesCategory =
  | "CRYSTALLINE"
  | "ARMOURED"
  | "AQUATIC"
  | "ENERGY-BASED"
  | "INSECTOID"
  | "BOTANICAL"
  | "MULTIDIMENSIONAL"
  | "SYNTHETIC"
  | "AVIAN"
  | "AMORPHOUS"
  | "HUMANOID"
  | "UNKNOWN";

export interface Species extends EntityBase {
  speciesId: string;
  category: SpeciesCategory;
  biology: string;
  appearance: string;
  sizeRange: string;
  homeUniverseId: string;
  galaxyId: string;
  homeworldId?: string;
  lifespan: string;
  intelligence: string;
  communication: string;
  languageId?: string;
  environment: string;
  abilities: string[];
  technologyLevel: string;
  culture: string;
  socialStructure: string;
  politicalAffiliation: string;
  civilizationIds: string[];
  ieaRelation: string;
  threat: Threat;
  history: string[];
}

export interface City extends EntityBase {
  cityId: string;
  locationType: string;
  universeId: string;
  galaxyId: string;
  population: string;
  dominantSpecies: string[];
  government: string;
  economy: string;
  security: string;
  technologyLevel: string;
  history: string[];
  conflicts: string[];
  missionIds: string[];
  factionIds: string[];
}

export interface Technology extends EntityBase {
  techId: string;
  category: string;
  inventorCivilizationId?: string;
  inventor: string;
  principle: string;
  energy: string;
  capabilities: string[];
  limitations: string[];
  risks: string[];
  availability: string;
  development: string[];
}

export interface VesselEngineering {
  hullArchitecture: string;
  navigationSystem: string;
  communications: string;
  lifeSupport: string;
  aiIntegration: string;
  dimensionalCompatibility: string;
  passengerCapacity: string;
  cargoCapacity: string;
  operationalRange: string;
  maxSustainableSpeed: string;
  accelerationRating: string;
  energyConsumption: string;
  /** 0–10 fictional assessment used by the engineering laboratory. */
  defensiveRating: number;
  limitations: string[];
}

export interface Vessel extends EntityBase {
  vesselId: string;
  shipClass: string;
  manufacturer: string;
  originCivilizationId: string;
  captain: string;
  crew: string;
  dimensions: string;
  propulsion: string;
  defence: string;
  armament: string;
  capabilities: string[];
  missionHistory: string[];
  currentLocation: string;
  operationalStatus: string;
  /** Manufacturer database ID (lib/data/manufacturers), where one applies. */
  manufacturerId?: string;
  operatorFactionId?: string;
  manufacturingPeriod?: string;
  /** Full engineering profile; older hulls rely on the fields above. */
  engineering?: VesselEngineering;
}

export interface Station extends EntityBase {
  stationId: string;
  stationClass: string;
  locationId: string;
  builder: string;
  purpose: string;
  size: string;
  population: string;
  security: string;
  technology: string;
  history: string[];
  currentStatus: string;
}

export interface Resource extends EntityBase {
  resourceId: string;
  origin: string;
  properties: string[];
  uses: string[];
  rarity: string;
  civilizationIds: string[];
  tradeRestrictions: string;
}

export interface Conflict extends EntityBase {
  conflictId: string;
  era: string;
  participants: string[];
  cause: string;
  locations: string[];
  timeline: { date: string; event: string }[];
  consequences: string;
  significance: string;
  factionIds: string[];
  technologyIds: string[];
  outcome: string;
}

export interface Expedition extends EntityBase {
  expeditionId: string;
  crew: string[];
  vesselId: string;
  objective: string;
  destinationId: string;
  lastKnownLocation: string;
  lastTransmissionId?: string;
  evidence: string[];
  investigationStatus: string;
  anomalyIds: string[];
  caseFileIds: string[];
}

export interface UnknownEntity extends EntityBase {
  entityId: string;
  entityClass: string;
  firstDetection: string;
  behaviour: string[];
  capabilities: string[];
  investigation: string[];
  anomalyIds: string[];
  containment: string;
  threat: Threat;
}

export interface Experiment extends EntityBase {
  experimentId: string;
  division: string;
  team: string[];
  objective: string;
  technologyIds: string[];
  results: string[];
  failures: string[];
  risks: string[];
  currentStatus: string;
}

export interface BlackArchiveRecord extends EntityBase {
  fileId: string;
  accessLevel: string;
  author: string;
  relatedIds: string[];
  caseFileIds: string[];
  accessNote: string;
  sealedExcerpt: string;
  clearanceReason: string;
}

export interface TradeRoute {
  id: string;
  name: string;
  fromCityId: string;
  toCityId: string;
  commodityIds: string[];
  operatorFactionId: string;
  risk: Threat;
  status: "OPEN" | "RESTRICTED" | "CONTESTED" | "CLOSED";
  description: string;
}

export interface SenateVote {
  id: string;
  motion: string;
  result: string;
  date: string;
  for: string[];
  against: string[];
  abstained: string[];
  note: string;
}

export interface SenateTreaty {
  id: string;
  name: string;
  parties: string[];
  status: string;
  signed: string;
  summary: string;
}

export interface ZeroPointFile {
  id: string;
  title: string;
  classification: Clearance;
  era: string;
  summary: string;
  body: string[];
  evidence: string[];
  linkedIds: string[];
}

/* ------------------------------------------------------------------ */
/* Major expansion: engineering, relics, lost worlds, Zero Point      */
/* ------------------------------------------------------------------ */

export type RelicCategory =
  | "UNKNOWN ARTEFACT"
  | "ALIEN DEVICE"
  | "DIMENSIONAL RELIC"
  | "UNIDENTIFIED MATERIAL"
  | "RECOVERED TECHNOLOGY"
  | "BIOLOGICAL ARTEFACT"
  | "CRYSTALLINE OBJECT"
  | "ANCIENT MACHINE"
  | "ENERGY-BASED OBJECT"
  | "FORBIDDEN OBJECT"
  | "ZERO POINT RELATED";

export interface Relic extends EntityBase {
  relicId: string;
  category: RelicCategory;
  structure: string;
  material: string;
  dimensions: string;
  mass: string;
  energySignature: string;
  visibleAnomalies: string[];
  capabilitiesKnown: string[];
  capabilitiesUnknown: string[];
  activationRequirements: string;
  observedBehaviour: string;
  limitations: string[];
  risks: string[];
  researchStatus: string;
  discoveryLocationId?: string;
  originalCivilizationId?: string;
  previousOwnership: string;
  recoveryExpeditionId?: string;
  recoveryDate: string;
  custodyHistory: string[];
  storageFacility: string;
  zeroPointConnection: string;
}

export type LostWorldCategory =
  | "ERASED PLANET"
  | "ABANDONED WORLD"
  | "LOST CIVILIZATION"
  | "INACCESSIBLE REALITY"
  | "MISSING PLANETARY SYSTEM"
  | "DISAPPEARED SETTLEMENT"
  | "DEAD WORLD"
  | "DIMENSIONAL RUINS"
  | "FORGOTTEN COLONY"
  | "LOST EXPEDITION WORLD";

export interface LostWorld extends EntityBase {
  lostWorldId: string;
  category: LostWorldCategory;
  planetType: string;
  atmosphere: string;
  gravity: string;
  climate: string;
  surfaceConditions: string;
  resources: string[];
  ecosystems: string[];
  nativeSpeciesIds: string[];
  originalPopulation: string;
  settlements: string[];
  technologicalLevel: string;
  politicalAffiliation: string;
  lastRecordedActivity: string;
  disappearanceCircumstances: string;
  galaxyId: string;
  universeId: string;
  previousCivilizationId?: string;
  lastKnownCoordinates: string;
  lastTransmission: string;
  disappearanceDate: string;
  anomalyIds: string[];
  recoveryAttempts: string[];
  investigationStatus: string;
  expeditionIds: string[];
  zeroPointConnection: string;
}

/** Standalone dataset (not a collection): spacecraft manufacturers. */
export interface Manufacturer {
  id: string;
  name: string;
  shortName: string;
  specialty: string;
  description: string;
  civilizationId?: string;
  factionId?: string;
  shipyardLocationId?: string;
  period: string;
  status: string;
  notableClasses: string[];
}

export type ZeroPointEvidenceCategory =
  | "ENERGY SIGNATURE"
  | "DIMENSIONAL READING"
  | "UNKNOWN STRUCTURE"
  | "RECOVERED ARTEFACT"
  | "TECHNOLOGICAL TRACE"
  | "ANCIENT TRANSMISSION"
  | "CONTRADICTORY RECORD"
  | "MISSING EXPEDITION RECORD"
  | "REALITY DISTORTION"
  | "CLASSIFIED RESEARCH"
  | "FORBIDDEN DISCOVERY";

/** Standalone dataset (not a collection): Zero Point evidence items. */
export interface ZeroPointEvidence {
  id: string;
  slug: string;
  title: string;
  category: ZeroPointEvidenceCategory;
  classification: Clearance;
  reliability: "VERIFIED" | "CORROBORATED" | "DISPUTED" | "UNVERIFIED" | "FABRICATED?";
  status: string;
  summary: string;
  description: string;
  source: string;
  location: string;
  date: string;
  personnelIds: string[];
  expeditionIds: string[];
  technologyIds: string[];
  civilizationIds: string[];
  caseFileIds: string[];
  linkedIds: string[];
  zeroPointConnection: string;
  /** Discovery ID that must be unlocked before the full record is readable. */
  requiresDiscoveryId?: string;
}

/* ------------------------------------------------------------------ */
/* The Omniverse: existence hierarchy above the Multiverse            */
/* ------------------------------------------------------------------ */

export type OmniverseClassification =
  | "DOCUMENTED"
  | "VERIFIED"
  | "THEORETICAL"
  | "UNCHARTED"
  | "UNSTABLE"
  | "INACCESSIBLE"
  | "CLASSIFIED"
  | "UNKNOWN";

export interface MultiverseCluster {
  id: string;
  slug: string;
  name: string;
  classification: OmniverseClassification;
  containedUniverseIds: string[];
  dimensionalProperties: string;
  stability: string;
  discoveryHistory: string;
  observationStatus: string;
  summary: string;
  description: string;
  relatedAnomalyIds: string[];
  relatedEntityIds: string[];
  linkedIds: string[];
}

export interface HigherDimension {
  id: string;
  slug: string;
  name: string;
  classification: OmniverseClassification;
  category: string;
  description: string;
  detection: string;
  uncertainties: string;
  linkedIds: string[];
}

export interface OmniversalEntity {
  id: string;
  slug: string;
  name: string;
  designation: string;
  classification: OmniverseClassification;
  category: string;
  characteristics: string;
  appearances: string[];
  behaviour: string;
  abilities: string[];
  limitations: string[];
  threat: Threat;
  locations: string;
  incidents: string[];
  civilizationIds: string[];
  evidence: string[];
  observationNotes: string;
  linkedIds: string[];
}

export interface OmniversalAnomaly {
  id: string;
  slug: string;
  name: string;
  classification: OmniverseClassification;
  category: string;
  origin: string;
  affectedUniverseIds: string[];
  symptoms: string[];
  behaviour: string;
  stability: string;
  threat: Threat;
  history: string[];
  caseFileIds: string[];
  zeroPointConnection: string;
  linkedIds: string[];
}

export interface OriginReality {
  id: string;
  slug: string;
  name: string;
  classification: OmniverseClassification;
  hypothesis: string;
  description: string;
  evidence: string[];
  conflicts: string;
  linkedIds: string[];
}

export interface OuterVoidRecord {
  id: string;
  slug: string;
  title: string;
  classification: OmniverseClassification;
  reliability: "VERIFIED" | "CORROBORATED" | "DISPUTED" | "UNVERIFIED";
  summary: string;
  description: string;
  date: string;
  linkedIds: string[];
  /** Discovery ID that must be unlocked before the full record is readable. */
  requiresDiscoveryId?: string;
}

export interface OmniverseChapter {
  id: string;
  slug: string;
  chapter: string;
  title: string;
  summary: string;
  body: string[];
  evidence: string[];
  linkedIds: string[];
  nextChapterId: string | null;
  /** Discovery ID that must be unlocked before this chapter opens. */
  requiresDiscoveryId?: string;
}

/* ------------------------------------------------------------------ */
/* Independent Omniverse (realm): its own cosmology and records.      */
/* These datasets never reference main-archive records; every         */
/* cross-reference resolves inside the realm.                         */
/* ------------------------------------------------------------------ */

export type IndependenceClassification =
  | "OBSERVED"
  | "PARTIALLY UNDERSTOOD"
  | "UNRESOLVED"
  | "UNSTABLE"
  | "NON-LOCAL"
  | "UNCLASSIFIABLE"
  | "UNOBSERVED"
  | "FORBIDDEN";

export interface RealmRegion {
  id: string;
  name: string;
  classification: IndependenceClassification;
  description: string;
  status: string;
}

export interface UnknownStructure {
  id: string;
  slug: string;
  name: string;
  designation: string;
  classification: IndependenceClassification;
  regionId: string;
  appearance: string;
  observationHistory: string[];
  knownProperties: string[];
  unknownProperties: string[];
  evidence: string[];
  relatedIds: string[];
}

export interface UnidentifiedEntity {
  id: string;
  slug: string;
  name: string;
  designation: string;
  classification: IndependenceClassification;
  form: string;
  characteristics: string;
  appearances: string[];
  behaviour: string;
  observedEffects: string[];
  unknowns: string[];
  threatAssessment: string;
  locations: string;
  incidents: string[];
  evidence: string[];
  observationNotes: string;
  relatedIds: string[];
}

export interface UnknownLocation {
  id: string;
  slug: string;
  name: string;
  designation: string;
  classification: IndependenceClassification;
  regionId: string;
  appearance: string;
  properties: string[];
  unknownProperties: string[];
  observationRecords: string[];
  relatedIds: string[];
}

export interface UnexplainedPhenomenon {
  id: string;
  slug: string;
  name: string;
  classification: IndependenceClassification;
  category: string;
  symptoms: string[];
  behaviour: string;
  contradiction: string;
  relatedIds: string[];
}

export interface UnknownObject {
  id: string;
  slug: string;
  name: string;
  classification: IndependenceClassification;
  proposedNatures: string[];
  description: string;
  establishedFacts: string[];
  unknowns: string[];
  relatedIds: string[];
}

export interface UnknownCollective {
  id: string;
  slug: string;
  name: string;
  classification: IndependenceClassification;
  organisationEvidence: string;
  communication: string;
  description: string;
  uncertainties: string[];
  relatedIds: string[];
}

export interface ObservationRecord {
  id: string;
  title: string;
  classification: IndependenceClassification;
  reliability: string;
  date: string;
  source: string;
  regionId: string;
  summary: string;
  detail: string;
  relatedIds: string[];
}

export interface ExpeditionLogEntry {
  id: string;
  title: string;
  cycle: string;
  classification: IndependenceClassification;
  summary: string;
  detail: string;
  relatedIds: string[];
}

export interface SignalRecord {
  id: string;
  title: string;
  classification: IndependenceClassification;
  reliability: string;
  date: string;
  summary: string;
  detail: string;
  relatedIds: string[];
}

export interface PresenceChapter {
  id: string;
  slug: string;
  chapter: string;
  title: string;
  summary: string;
  body: string[];
  evidence: string[];
  linkedIds: string[];
  nextChapterId: string | null;
  /** Discovery ID that must be unlocked before this chapter opens. */
  requiresDiscoveryId?: string;
}

export interface WayfarerArrival {
  designation: string;
  name: string;
  crossingHistory: string[];
  wormholeTraversal: string;
  dimensionalInstability: string;
  crashReport: string;
  damageAssessment: string[];
  navigationFailure: string;
  recoveryStatus: string;
  firstObservations: string[];
  message: string;
}

