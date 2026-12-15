# Content Model

All archive content lives in `lib/data/` as typed arrays. The model is defined in `lib/types.ts` and enforced at compile time.

## Core types

```ts
type EntityType =
  | "universe" | "galaxy" | "civilization" | "anomaly" | "mission"
  | "archive" | "transmission" | "character" | "faction" | "gateway"
  | "event" | "threat" | "chronicle"
  | "species" | "city" | "technology" | "vessel" | "station"
  | "resource" | "conflict" | "expedition" | "entity" | "experiment"
  | "blackarchive";

type Clearance = "OPEN" | "RESTRICTED" | "CLASSIFIED" | "TOP SECRET" | "EYES ONLY";
type Threat = "MINIMAL" | "LOW" | "MODERATE" | "HIGH" | "SEVERE" | "UNKNOWN";
type RecordStatus = "ACTIVE" | "MONITORED" | "UNEXPLORED" | "QUARANTINED" | "CONTACT LOST" | "CLASSIFIED" | "DECLASSIFIED" | "ARCHIVED" | "PLANNING" | "COMPLETED";
```

## EntityBase (every registered record)

| Field | Type | Notes |
| --- | --- | --- |
| `id` | string | Canonical identifier, e.g. `UNI-001` |
| `slug` | string | URL segment, unique per collection |
| `name` | string | Display name |
| `designation` | string | Short in-world descriptor |
| `classification` | Clearance | Drives the clearance badge |
| `summary` | string | 1–2 sentence card/detail lead |
| `body` | string[] | 4–6 archival paragraphs |
| `discovered` | string | Discovery date or basis |
| `status` | RecordStatus | Operational status |
| `image` / `imageAlt` | string? | Optional local asset from `lib/images.ts`; omitted records get a procedural plate |
| `tags` | string[] | Index keywords |
| `relations` | Relation[] | Cross-references `{ type, id, note? }` |
| `meta` | MetaField[] | Sidebar metadata `{ label, value }` |

## Type extensions

- **Universe** `threat`, `galaxyIds`, `environment[]`, `civilizations[]`, `coordinates`, `anomalies[]`
- **Galaxy** `threat`, `region`, `starSystems[]`, `civilizations[]`, `anomalies[]`
- **Civilization** `species`, `homeUniverseId`, `galaxyId`, `culture`, `technology`, `politics`, `ieaRelation`, `contactStatus`, `threat`
- **Anomaly** `category` (7-value union), `location`, `risk`, `investigation[]`, `currentStatus`
- **Mission** `missionId`, `objective`, `destinationId`, `team`, `threat`, `outcome`, `discoveries[]`, `launched`
- **ArchiveDoc** `documentType`, `author`, `date`, `redactions`, `excerpt`
- **Transmission** `signalId`, `origin`, `received`, `strength`, `decoded`, `translationStatus`, `threat`, `frequency`, `raw`
- **Character** `personnelId`, `position`, `department`, `clearanceLevel`, `affiliations[]`, `knownMissions[]`, `publicRecord`, `classifiedRecord`, `anomalyNote?`
- **Faction** `factionId`, `origin`, `technologyLevel`, `politics`, `ieaRelation`, `territory[]`, `leadership[]`, `objectives[]`, `allies[]`, `enemies[]`, `threat`
- **Gateway** `gatewayId`, `originUniverseId`, `destinationUniverseId`, `stability`, `travelStatus`, `energyClass`, `risks[]`, `expeditions[]`
- **CosmicEvent** `eventId`, `eventClass`, `locationId`, `threat`, `investigationStatus`, `history[]`, `missionIds[]`, `factionIds[]`, `anomalyIds[]`
- **ThreatRecord** `threatId`, `severity`, `locationId`, `firstDetected`, `currentStatus`, `investigationNotes[]`, `incidents[]`
- **ChronicleEntry** `chronicleId`, `year`, `era`, `linkedIds[]`
- **Species** `speciesId`, `category` (CRYSTALLINE, ARMOURED, AQUATIC, ENERGY-BASED, INSECTOID, BOTANICAL, MULTIDIMENSIONAL, SYNTHETIC, AVIAN, AMORPHOUS, HUMANOID…), `homeworldId`, `biology`, `language`, `culture`, `contactStatus`, `threat`
- **City** `cityId`, `locationType`, `universeId`, `population`, `government`, `economy`, `defences`, `factionId`
- **Technology** `techId`, `domain`, `principle`, `limitations[]`, `risks[]`, `restricted`
- **Vessel** `vesselId`, `shipClass`, `originCivilizationId`, `captainId`, `crew`, `operationalStatus`, `currentLocation`, `armament[]`, `defences[]`, `missionIds[]`
- **Station** `stationId`, `stationClass`, `locationId`, `operatorFactionId`, `population`, `purpose`, `security`, `facilities[]`
- **Resource** `resourceId`, `rarity`, `origin`, `properties[]`, `uses[]`, `restrictions[]`
- **Conflict** `conflictId`, `conflictType`, `participantIds[]`, `theatres[]`, `timeline[]`, `outcome`, `technologyIds[]`, `consequences[]`
- **Expedition** `expeditionId`, `destinationId`, `crewManifest`, `lastKnownLocation`, `recoveredEvidence[]`, `caseFileId`, `status`
- **UnknownEntity** `entityId`, `entityClass`, `behaviour[]`, `capabilities`, `containment`, `anomalyIds[]`
- **Experiment** `experimentId`, `programme`, `objective`, `teamIds[]`, `results`, `failures[]`, `risk`
- **BlackArchiveRecord** `archiveId`, `accessLevel`, `authorId`, `clearanceReason`, `sealedExcerpt`, `linkedIds[]`
- **Universe (extended)** `requiresDiscoveries?`, `realityCode?` for the sealed realities

## Standalone datasets

These are typed arrays with their own IDs, not part of the `EntityType` registry:

| Dataset | Type | Purpose |
| --- | --- | --- |
| `lib/data/case-files.ts` | `CaseFile` | Evidence-gated investigations; evidence may require a discovery ID |
| `lib/data/story.ts` | `StoryChapter` | Branching narrative chapters, choices and endings |
| `lib/data/discoveries.ts` | `Discovery` | Unlock conditions (`visit`, `scan`, `chapter`, `case`) and clues |
| `lib/data/scans.ts` | `ScanRegion` | Scanner regions and authored scan results |
| `lib/data/languages.ts` | `AlienLanguage` | Glyphs, lexicon, phrases and translation confidence |

Cross-links to standalone content are resolved explicitly by ID. The validation script checks them all.

## Relation graph rules

- `relations[].id` must be a real ID present in the registry.
- Every record should point to at least two others and be reachable from the homepage thread.
- Detail pages automatically show both outgoing and incoming references, so connections are bidirectional in the UI even when authored one way.
- The `Relation.type` union accepts every registered `EntityType`, which lets documents cite missions, missions cite factions, and gateways cite universes.
- Case files, story chapters and discoveries are linked through their own ID fields (`missionIds`, `documentIds`, `requires`, `condition.target`), not through `Relation`.

## Collections

| File | Records |
| --- | --- |
| `lib/data/universes.ts` | UNI-001 … UNI-005 |
| `lib/data/galaxies.ts` | GAL-001 … GAL-005 |
| `lib/data/civilizations.ts` | CIV-001 … CIV-005 |
| `lib/data/anomalies.ts` | ANO-001 … ANO-007 |
| `lib/data/missions.ts` | MIS-001 … MIS-006 |
| `lib/data/archives.ts` | ARC-001 … ARC-010 |
| `lib/data/transmissions.ts` | TRX-001 … TRX-008 |
| `lib/data/characters.ts` | PRS-001 … PRS-007 |
| `lib/data/factions.ts` | FAC-001 … FAC-005 |
| `lib/data/gateways.ts` | GTW-001 … GTW-007 |
| `lib/data/events.ts` | EVT-001 … EVT-007 |
| `lib/data/threats.ts` | THR-001 … THR-007 |
| `lib/data/chronicles.ts` | CHR-01 … CHR-09 |
| `lib/data/case-files.ts` | CASE-OMEGA-001 … 003 |
| `lib/data/story.ts` | ST-01 … ST-09 |
| `lib/data/discoveries.ts` | DSC-001 … DSC-010 |
| `lib/data/scans.ts` | SR-001 … SR-006 |
| `lib/data/languages.ts` | LNG-001 … LNG-002 |

The authoritative ID index, timeline and mystery policy are in [STORY_AND_LORE.md](STORY_AND_LORE.md).

## Validation

`npm run validate` runs `scripts/validate-content.ts` with `tsx`. It checks every relation, entity sub-reference, case evidence requirement, story transition, discovery condition and language/civilization link. A failure exits non-zero with a list of errors.

## Adding a record

1. Choose the next ID in the relevant series and a unique slug.
2. Add the entry to its collection file, importing only image keys from `lib/images.ts`. Omit imagery when there is no honest asset.
3. Cross-reference at least two existing IDs from the canon index; update related records to point back.
4. If the record reveals a new fact, update [STORY_AND_LORE.md](STORY_AND_LORE.md) first.
5. If it is a new entity type, add it to `EntityType`, `collections`, `entityLabels`, `facetConfig`, `toExplorerItems` and `detailSections`.
6. Run `npm run validate`, `npm run typecheck`, then `npm run build`.

No page files need to change for a registered collection: indexes and detail routes are generated from the collections, and `generateStaticParams` picks up the new slug automatically.
