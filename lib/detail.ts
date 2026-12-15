import { getRecord } from "@/lib/data";
import { caseFiles } from "@/lib/data/case-files";
import type { EntityType, MetaField } from "@/lib/types";
import type { AnyRecord } from "@/lib/data";

export interface DetailSection {
  title: string;
  fields?: MetaField[];
  paragraphs?: string[];
  list?: string[];
  /** Cross-references rendered as archive links. */
  links?: { label: string; href: string; note?: string }[];
  /** A classified excerpt revealed on demand. */
  redacted?: string;
}

function named(ids: string[]): string {
  return ids
    .map((id) => {
      const hit = getRecord(id);
      if (hit) return `${hit.record.name} (${hit.record.id})`;
      const caseFile = caseFiles.find((candidate) => candidate.id === id);
      if (caseFile) return `${caseFile.title} (${caseFile.id})`;
      return id;
    })
    .join(" · ");
}

/** Type-specific dossier sections for a record page. */
export function detailSections(record: AnyRecord, type: EntityType): DetailSection[] {
  const sections: DetailSection[] = [];

  if (type === "universe" && "galaxyIds" in record) {
    sections.push({ title: "Environment", list: record.environment });
    sections.push({
      title: "Linked Coordinates",
      fields: [
        { label: "Continuum Position", value: record.coordinates },
        { label: "Catalogued Galaxies", value: named(record.galaxyIds) },
        { label: "Known Civilizations", value: named(record.civilizations) },
        { label: "Recorded Anomalies", value: named(record.anomalies) },
      ],
    });
  }

  if (type === "galaxy" && "starSystems" in record) {
    sections.push({ title: "Region", fields: [{ label: "Sector", value: record.region }] });
    sections.push({ title: "Catalogued Star Systems", list: record.starSystems });
    sections.push({
      title: "Presence",
      fields: [
        { label: "Civilizations", value: named(record.civilizations) },
        { label: "Anomalies", value: named(record.anomalies) },
      ],
    });
  }

  if (type === "civilization" && "species" in record) {
    sections.push({
      title: "Species Profile",
      fields: [
        { label: "Species", value: record.species },
        { label: "Home Universe", value: named([record.homeUniverseId]) },
        { label: "Known Galaxy", value: named([record.galaxyId]) },
        { label: "Contact Status", value: record.contactStatus },
      ],
    });
    sections.push({
      title: "Culture & Technology",
      fields: [
        { label: "Culture", value: record.culture },
        { label: "Technology", value: record.technology },
        { label: "Political Structure", value: record.politics },
      ],
    });
    sections.push({ title: "Relationship with the I.E.A.", paragraphs: [record.ieaRelation] });
  }

  if (type === "anomaly" && "risk" in record) {
    sections.push({
      title: "Containment Data",
      fields: [
        { label: "Category", value: record.category },
        { label: "Discovery Location", value: record.location },
        { label: "Risk Level", value: record.risk },
        { label: "Current Status", value: record.currentStatus },
      ],
    });
    sections.push({ title: "Investigation History", list: record.investigation });
  }

  if (type === "mission" && "missionId" in record) {
    sections.push({
      title: "Mission Brief",
      fields: [
        { label: "Mission ID", value: record.missionId },
        { label: "Objective", value: record.objective },
        { label: "Destination", value: named([record.destinationId]) },
        { label: "Launched", value: record.launched },
        { label: "Assigned Team", value: record.team },
        { label: "Threat Level", value: record.threat },
      ],
    });
    sections.push({ title: "Discovery Records", list: record.discoveries });
    sections.push({ title: "Outcome", paragraphs: [record.outcome] });
    const missionCases = caseFiles.filter((caseFile) => caseFile.missionIds.includes(record.id));
    if (missionCases.length > 0) {
      sections.push({
        title: "Related Case Files",
        links: missionCases.map((caseFile) => ({
          label: `${caseFile.title} (${caseFile.id})`,
          href: `/case-files/${caseFile.slug}`,
          note: "Evidence-gated investigation",
        })),
      });
    }
    sections.push({
      title: "Mission Timeline",
      list: [
        `Launched · ${record.launched}`,
        `First recorded · ${record.discovered}`,
        `Current status · ${record.status}`,
        `Outcome · ${record.outcome}`,
      ],
    });
  }

  if (type === "archive" && "documentType" in record) {
    sections.push({
      title: "Document Control",
      fields: [
        { label: "Document Type", value: record.documentType },
        { label: "Author", value: record.author },
        { label: "Date", value: record.date },
        { label: "Redactions", value: String(record.redactions) },
      ],
    });
    sections.push({ title: "Filed Excerpt", redacted: record.excerpt });
  }

  if (type === "transmission" && "signalId" in record) {
    sections.push({
      title: "Signal Data",
      fields: [
        { label: "Signal ID", value: record.signalId },
        { label: "Origin", value: record.origin },
        { label: "Received", value: record.received },
        { label: "Strength", value: record.strength },
        { label: "Frequency", value: record.frequency },
        { label: "Translation Status", value: record.translationStatus },
      ],
    });
    sections.push({ title: "Decoded Message", paragraphs: [record.decoded] });
    sections.push({ title: "Raw Signal", paragraphs: [record.raw] });
  }

  if (type === "character" && "personnelId" in record) {
    sections.push({
      title: "Personnel Profile",
      fields: [
        { label: "Personnel ID", value: record.personnelId },
        { label: "Position", value: record.position },
        { label: "Department", value: record.department },
        { label: "Clearance", value: record.clearanceLevel },
        { label: "Affiliations", value: record.affiliations.join(" · ") },
      ],
    });
    sections.push({ title: "Known Missions", list: record.knownMissions });
    sections.push({ title: "Public Record", paragraphs: [record.publicRecord] });
    sections.push({ title: "Classified Record", paragraphs: [record.classifiedRecord] });
    if (record.anomalyNote) {
      sections.push({ title: "Archivist's Note", paragraphs: [record.anomalyNote] });
    }
  }

  if (type === "faction" && "factionId" in record) {
    sections.push({
      title: "Faction Profile",
      fields: [
        { label: "Faction ID", value: record.factionId },
        { label: "Origin", value: record.origin },
        { label: "Technology Level", value: record.technologyLevel },
        { label: "Political Structure", value: record.politics },
        { label: "I.E.A. Relationship", value: record.ieaRelation },
      ],
    });
    sections.push({ title: "Known Territory", list: record.territory });
    sections.push({ title: "Leadership", list: record.leadership });
    sections.push({ title: "Objectives", list: record.objectives });
    sections.push({
      title: "Diplomatic Standing",
      fields: [
        { label: "Known Allies", value: named(record.allies) },
        { label: "Known Enemies", value: named(record.enemies) },
        { label: "Threat Assessment", value: record.threat },
      ],
    });
  }

  if (type === "gateway" && "gatewayId" in record) {
    sections.push({
      title: "Gateway Telemetry",
      fields: [
        { label: "Gateway ID", value: record.gatewayId },
        { label: "Origin", value: named([record.originUniverseId]) },
        { label: "Destination", value: named([record.destinationUniverseId]) },
        { label: "Stability Rating", value: record.stability },
        { label: "Travel Status", value: record.travelStatus },
        { label: "Energy Classification", value: record.energyClass },
      ],
    });
    sections.push({ title: "Known Risks", list: record.risks });
    sections.push({ title: "Historical Expeditions", list: record.expeditions });
  }

  if (type === "event" && "eventId" in record) {
    sections.push({
      title: "Event Data",
      fields: [
        { label: "Event ID", value: record.eventId },
        { label: "Classification", value: record.eventClass },
        { label: "Location", value: named([record.locationId]) },
        { label: "Threat Level", value: record.threat },
        { label: "Investigation Status", value: record.investigationStatus },
      ],
    });
    sections.push({ title: "Event History", list: record.history });
    sections.push({
      title: "Related Records",
      fields: [
        { label: "Missions", value: named(record.missionIds) },
        { label: "Factions", value: named(record.factionIds) },
        { label: "Anomalies", value: named(record.anomalyIds) },
      ],
    });
  }

  if (type === "threat" && "threatId" in record) {
    sections.push({
      title: "Threat Assessment",
      fields: [
        { label: "Threat ID", value: record.threatId },
        { label: "Severity", value: record.severity },
        { label: "Location", value: named([record.locationId]) },
        { label: "First Detected", value: record.firstDetected },
        { label: "Current Status", value: record.currentStatus },
      ],
    });
    sections.push({ title: "Investigation Notes", list: record.investigationNotes });
    sections.push({ title: "Related Incidents", list: record.incidents });
  }

  if (type === "chronicle" && "chronicleId" in record) {
    sections.push({
      title: "Chronology",
      fields: [
        { label: "Chronicle ID", value: record.chronicleId },
        { label: "Year", value: record.year },
        { label: "Era", value: record.era },
      ],
    });
    sections.push({ title: "Linked Records", list: record.linkedIds.map((id) => named([id])) });
  }

  if (type === "species" && "speciesId" in record) {
    sections.push({
      title: "Species Profile",
      fields: [
        { label: "Species ID", value: record.speciesId },
        { label: "Biology", value: record.category },
        { label: "Size Range", value: record.sizeRange },
        { label: "Lifespan", value: record.lifespan },
        { label: "Intelligence", value: record.intelligence },
        { label: "Communication", value: record.communication },
        { label: "Home Universe", value: named([record.homeUniverseId]) },
        { label: "Home Galaxy", value: named([record.galaxyId]) },
        { label: "Homeworld", value: record.homeworldId ? named([record.homeworldId]) : "Not recorded" },
        { label: "Environment", value: record.environment },
      ],
    });
    sections.push({ title: "Biology & Appearance", paragraphs: [record.biology, record.appearance] });
    sections.push({ title: "Observed Abilities", list: record.abilities });
    sections.push({
      title: "Culture & Society",
      fields: [
        { label: "Culture", value: record.culture },
        { label: "Social Structure", value: record.socialStructure },
        { label: "Technology Level", value: record.technologyLevel },
        { label: "Political Affiliation", value: record.politicalAffiliation },
      ],
    });
    sections.push({ title: "Species History", list: record.history });
    sections.push({
      title: "Recorded Civilizations",
      fields: [
        { label: "Civilizations", value: named(record.civilizationIds) || "None catalogued" },
        { label: "I.E.A. Relationship", value: record.ieaRelation },
        { label: "Threat Assessment", value: record.threat },
      ],
    });
  }

  if (type === "city" && "cityId" in record) {
    sections.push({
      title: "Settlement Profile",
      fields: [
        { label: "City ID", value: record.cityId },
        { label: "Location Type", value: record.locationType },
        { label: "Universe", value: named([record.universeId]) },
        { label: "Galaxy", value: named([record.galaxyId]) },
        { label: "Population", value: record.population },
        { label: "Dominant Species", value: named(record.dominantSpecies) },
        { label: "Government", value: record.government },
        { label: "Security", value: record.security },
        { label: "Economy", value: record.economy },
        { label: "Technology Level", value: record.technologyLevel },
      ],
    });
    sections.push({ title: "City History", list: record.history });
    sections.push({
      title: "Strategic Context",
      fields: [
        { label: "Conflicts", value: named(record.conflicts) || "None recorded" },
        { label: "Missions", value: named(record.missionIds) || "None recorded" },
        { label: "Factions Present", value: named(record.factionIds) || "None recorded" },
      ],
    });
  }

  if (type === "technology" && "techId" in record) {
    sections.push({
      title: "Technical Record",
      fields: [
        { label: "Technology ID", value: record.techId },
        { label: "Category", value: record.category },
        { label: "Inventor", value: record.inventor },
        { label: "Inventing Civilization", value: record.inventorCivilizationId ? named([record.inventorCivilizationId]) : "Unattributed" },
        { label: "Energy Source", value: record.energy },
        { label: "Availability", value: record.availability },
        { label: "Development Status", value: record.development[0] ?? record.classification },
      ],
    });
    sections.push({ title: "Operating Principle", paragraphs: [record.principle] });
    sections.push({ title: "Capabilities", list: record.capabilities });
    sections.push({ title: "Limitations", list: record.limitations });
    sections.push({ title: "Known Risks", list: record.risks });
    sections.push({ title: "Development History", list: record.development });
  }

  if (type === "vessel" && "shipClass" in record) {
    sections.push({
      title: "Vessel Record",
      fields: [
        { label: "Vessel ID", value: record.vesselId },
        { label: "Ship Class", value: record.shipClass },
        { label: "Manufacturer", value: record.manufacturer },
        { label: "Origin Civilization", value: named([record.originCivilizationId]) },
        { label: "Captain", value: record.captain },
        { label: "Crew Complement", value: record.crew },
        { label: "Dimensions", value: record.dimensions },
        { label: "Propulsion", value: record.propulsion },
        { label: "Defence", value: record.defence },
        { label: "Armament", value: record.armament },
        { label: "Current Location", value: record.currentLocation },
        { label: "Operational Status", value: record.operationalStatus },
      ],
    });
    sections.push({ title: "Capabilities", list: record.capabilities });
    sections.push({ title: "Mission History", list: record.missionHistory });
    if (record.manufacturerId) {
      sections.push({
        title: "Manufacturer",
        links: [
          {
            label: record.manufacturer,
            href: `/manufacturers#${record.manufacturerId}`,
            note: "Shipbuilder record (Engineering division)",
          },
        ],
      });
    }
    if (record.engineering) {
      const engineering = record.engineering;
      sections.push({
        title: "Engineering Profile",
        fields: [
          { label: "Hull Architecture", value: engineering.hullArchitecture },
          { label: "Navigation System", value: engineering.navigationSystem },
          { label: "Communications", value: engineering.communications },
          { label: "Life Support", value: engineering.lifeSupport },
          { label: "AI Integration", value: engineering.aiIntegration },
          { label: "Dimensional Compatibility", value: engineering.dimensionalCompatibility },
          { label: "Passenger Capacity", value: engineering.passengerCapacity },
          { label: "Cargo Capacity", value: engineering.cargoCapacity },
          { label: "Operational Range", value: engineering.operationalRange },
          { label: "Max Sustainable Speed", value: engineering.maxSustainableSpeed },
          { label: "Acceleration", value: engineering.accelerationRating },
          { label: "Energy Consumption", value: engineering.energyConsumption },
        ],
      });
      sections.push({ title: "Engineering Limitations", list: engineering.limitations });
    }
  }

  if (type === "station" && "stationId" in record) {
    sections.push({
      title: "Station Record",
      fields: [
        { label: "Station ID", value: record.stationId },
        { label: "Station Class", value: record.stationClass },
        { label: "Location", value: named([record.locationId]) },
        { label: "Builder", value: record.builder },
        { label: "Purpose", value: record.purpose },
        { label: "Size", value: record.size },
        { label: "Population", value: record.population },
        { label: "Security", value: record.security },
        { label: "Technology", value: record.technology },
        { label: "Current Status", value: record.currentStatus },
      ],
    });
    sections.push({ title: "Station History", list: record.history });
  }

  if (type === "resource" && "resourceId" in record) {
    sections.push({
      title: "Material Record",
      fields: [
        { label: "Resource ID", value: record.resourceId },
        { label: "Origin", value: record.origin },
        { label: "Rarity", value: record.rarity },
        { label: "Trade Restriction", value: record.tradeRestrictions },
        { label: "Recorded Civilizations", value: named(record.civilizationIds) || "None" },
      ],
    });
    sections.push({ title: "Properties", list: record.properties });
    sections.push({ title: "Known Uses", list: record.uses });
  }

  if (type === "conflict" && "conflictId" in record) {
    sections.push({
      title: "Conflict Record",
      fields: [
        { label: "Conflict ID", value: record.conflictId },
        { label: "Era", value: record.era },
        { label: "Participants", value: record.participants.join(" · ") },
        { label: "Cause", value: record.cause },
        { label: "Outcome", value: record.outcome },
      ],
    });
    sections.push({
      title: "Conflict Timeline",
      list: record.timeline.map((entry) => `${entry.date} — ${entry.event}`),
    });
    sections.push({ title: "Theatres of Operation", list: record.locations.map((id) => named([id]) || id) });
    sections.push({ title: "Consequences", paragraphs: [record.consequences] });
    sections.push({ title: "Historical Significance", paragraphs: [record.significance] });
    sections.push({
      title: "Associated Powers",
      fields: [
        { label: "Factions", value: named(record.factionIds) || "None recorded" },
        { label: "Technology", value: named(record.technologyIds) || "None recorded" },
      ],
    });
  }

  if (type === "expedition" && "expeditionId" in record) {
    sections.push({
      title: "Expedition Record",
      fields: [
        { label: "Expedition ID", value: record.expeditionId },
        { label: "Vessel", value: named([record.vesselId]) },
        { label: "Crew Manifest", value: named(record.crew) },
        { label: "Objective", value: record.objective },
        { label: "Destination", value: named([record.destinationId]) },
        { label: "Last Known Location", value: record.lastKnownLocation },
        { label: "Last Transmission", value: record.lastTransmissionId ? named([record.lastTransmissionId]) : "None received" },
        { label: "Investigation Status", value: record.investigationStatus },
      ],
    });
    sections.push({ title: "Recovered Evidence", list: record.evidence });
    sections.push({
      title: "Linked Investigations",
      fields: [
        { label: "Anomalies", value: named(record.anomalyIds) || "None recorded" },
        { label: "Case Files", value: record.caseFileIds.join(" · ") || "None open" },
      ],
    });
  }

  if (type === "entity" && "entityId" in record) {
    sections.push({
      title: "Entity Assessment",
      fields: [
        { label: "Entity ID", value: record.entityId },
        { label: "Entity Class", value: record.entityClass },
        { label: "First Detection", value: record.firstDetection },
        { label: "Containment", value: record.containment },
        { label: "Threat Rating", value: record.threat },
      ],
    });
    sections.push({ title: "Observed Behaviour", list: record.behaviour });
    sections.push({ title: "Assessed Capabilities", list: record.capabilities });
    sections.push({ title: "Investigation Notes", list: record.investigation });
    sections.push({
      title: "Linked Phenomena",
      fields: [{ label: "Anomalies", value: named(record.anomalyIds) || "None recorded" }],
    });
  }

  if (type === "experiment" && "experimentId" in record) {
    sections.push({
      title: "Programme Record",
      fields: [
        { label: "Experiment ID", value: record.experimentId },
        { label: "Division", value: record.division },
        { label: "Lead Team", value: named(record.team) },
        { label: "Objective", value: record.objective },
        { label: "Current Status", value: record.currentStatus },
      ],
    });
    sections.push({ title: "Results", list: record.results });
    sections.push({ title: "Failures & Anomalies", list: record.failures });
    sections.push({ title: "Risk Assessment", list: record.risks });
    sections.push({
      title: "Associated Technology",
      fields: [{ label: "Technology", value: named(record.technologyIds) || "None recorded" }],
    });
  }

  if (type === "blackarchive" && "fileId" in record) {
    sections.push({
      title: "File Control",
      fields: [
        { label: "File ID", value: record.fileId },
        { label: "Access Level", value: record.accessLevel },
        { label: "Author", value: record.author },
      ],
    });
    sections.push({ title: "Access Note", paragraphs: [record.accessNote] });
    sections.push({ title: "Sealed Excerpt", redacted: record.sealedExcerpt });
    sections.push({ title: "Clearance Rationale", paragraphs: [record.clearanceReason] });
    sections.push({ title: "Related Records", list: record.relatedIds.map((id) => named([id])) });
    sections.push({
      title: "Open Case Files",
      fields: [{ label: "Cases", value: record.caseFileIds.join(" · ") || "No case file" }],
    });
  }

  if (type === "relic" && "relicId" in record) {
    sections.push({
      title: "Physical Description",
      fields: [
        { label: "Relic ID", value: record.relicId },
        { label: "Category", value: record.category },
        { label: "Structure", value: record.structure },
        { label: "Material Composition", value: record.material },
        { label: "Dimensions", value: record.dimensions },
        { label: "Estimated Mass", value: record.mass },
        { label: "Energy Signature", value: record.energySignature },
        {
          label: "Original Civilisation",
          value: record.originalCivilizationId ? named([record.originalCivilizationId]) : "Unknown",
        },
        { label: "Recovery Date", value: record.recoveryDate },
        { label: "Current Storage", value: record.storageFacility },
      ],
    });
    sections.push({ title: "Visible Anomalies", list: record.visibleAnomalies });
    sections.push({
      title: "Observed Behaviour",
      paragraphs: [record.observedBehaviour, `Activation: ${record.activationRequirements}`],
    });
    sections.push({ title: "Known Capabilities", list: record.capabilitiesKnown });
    sections.push({ title: "Unknown Capabilities", list: record.capabilitiesUnknown });
    sections.push({
      title: "Limitations & Risks",
      list: [...record.limitations, ...record.risks],
      fields: [{ label: "Research Status", value: record.researchStatus }],
    });
    sections.push({
      title: "Provenance & Custody",
      fields: [{ label: "Previous Ownership", value: record.previousOwnership }],
      list: record.custodyHistory,
    });
    sections.push({
      title: "Zero Point Connection",
      paragraphs: [record.zeroPointConnection],
    });
  }

  if (type === "lostworld" && "lostWorldId" in record) {
    sections.push({
      title: "Planetary Record",
      fields: [
        { label: "Lost World ID", value: record.lostWorldId },
        { label: "Category", value: record.category },
        { label: "Planet Type", value: record.planetType },
        { label: "Galaxy", value: named([record.galaxyId]) },
        { label: "Universe", value: named([record.universeId]) },
        {
          label: "Previous Civilisation",
          value: record.previousCivilizationId ? named([record.previousCivilizationId]) : "None recorded",
        },
        { label: "Atmosphere", value: record.atmosphere },
        { label: "Gravity", value: record.gravity },
        { label: "Climate", value: record.climate },
        { label: "Original Population", value: record.originalPopulation },
        { label: "Technological Level", value: record.technologicalLevel },
        { label: "Political Affiliation", value: record.politicalAffiliation },
      ],
    });
    sections.push({
      title: "Surface & Ecosystems",
      paragraphs: [record.surfaceConditions],
      list: [...record.resources.map((item) => `Resource: ${item}`), ...record.ecosystems.map((item) => `Ecosystem: ${item}`)],
    });
    sections.push({ title: "Known Settlements", list: record.settlements });
    sections.push({
      title: "Disappearance",
      fields: [
        { label: "Last Recorded Activity", value: record.lastRecordedActivity },
        { label: "Disappearance Date", value: record.disappearanceDate },
        { label: "Last Known Coordinates", value: record.lastKnownCoordinates },
        { label: "Last Transmission", value: record.lastTransmission },
        { label: "Investigation Status", value: record.investigationStatus },
      ],
      paragraphs: [record.disappearanceCircumstances],
    });
    sections.push({ title: "Recovery Attempts", list: record.recoveryAttempts });
    sections.push({
      title: "Zero Point Connection",
      paragraphs: [record.zeroPointConnection],
    });
  }

  return sections;
}
