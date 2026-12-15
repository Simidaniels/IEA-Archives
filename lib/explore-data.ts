import { collections } from "@/lib/data";
import type { EntityType } from "@/lib/types";
import type { ExplorerItem, FacetConfig } from "@/lib/explore";

/** Facet shown in the explorer for each collection. */
export function facetConfig(type: EntityType): FacetConfig[] {
  switch (type) {
    case "universe":
    case "galaxy":
    case "civilization":
    case "transmission":
      return [{ key: "threat", label: "Threat rating" }];
    case "anomaly":
      return [{ key: "category", label: "Category" }];
    case "mission":
      return [{ key: "status", label: "Mission status" }];
    case "archive":
      return [{ key: "documentType", label: "Document type" }];
    case "character":
      return [{ key: "department", label: "Department" }];
    case "faction":
    case "event":
      return [{ key: "threat", label: "Threat rating" }];
    case "gateway":
      return [{ key: "travelStatus", label: "Travel status" }];
    case "threat":
      return [{ key: "severity", label: "Severity" }];
    case "chronicle":
      return [{ key: "era", label: "Era" }];
    case "species":
      return [{ key: "category", label: "Biology" }];
    case "city":
      return [{ key: "locationType", label: "Location type" }];
    case "technology":
      return [{ key: "category", label: "Technology class" }];
    case "vessel":
      return [{ key: "shipClass", label: "Ship class" }];
    case "station":
      return [{ key: "stationClass", label: "Station class" }];
    case "resource":
      return [{ key: "rarity", label: "Rarity" }];
    case "conflict":
      return [{ key: "era", label: "Era" }];
    case "expedition":
      return [{ key: "status", label: "Expedition status" }];
    case "entity":
      return [{ key: "threat", label: "Threat rating" }];
    case "experiment":
      return [{ key: "division", label: "Division" }];
    case "blackarchive":
      return [{ key: "status", label: "File status" }];
    case "relic":
    case "lostworld":
      return [{ key: "category", label: "Category" }];
  }
}

function facetValue(type: EntityType, record: (typeof collections)[EntityType][number]): string {
  switch (type) {
    case "universe":
    case "galaxy":
    case "civilization":
    case "transmission":
      return "threat" in record ? record.threat : "";
    case "anomaly":
      return "category" in record ? record.category : "";
    case "mission":
      return record.status;
    case "archive":
      return "documentType" in record ? record.documentType : "";
    case "character":
      return "department" in record ? record.department : "";
    case "faction":
    case "event":
      return "threat" in record ? record.threat : "";
    case "gateway":
      return "travelStatus" in record ? record.travelStatus : "";
    case "threat":
      return "severity" in record ? record.severity : "";
    case "chronicle":
      return "era" in record ? record.era : "";
    case "species":
      return "category" in record ? record.category : "";
    case "city":
      return "locationType" in record ? record.locationType : "";
    case "technology":
      return "category" in record ? record.category : "";
    case "vessel":
      return "shipClass" in record ? record.shipClass : "";
    case "station":
      return "stationClass" in record ? record.stationClass : "";
    case "resource":
      return "rarity" in record ? record.rarity : "";
    case "conflict":
      return "era" in record ? record.era : "";
    case "expedition":
      return record.status;
    case "entity":
      return "threat" in record ? record.threat : "";
    case "experiment":
      return "division" in record ? record.division : "";
    case "blackarchive":
      return record.status;
    case "relic":
    case "lostworld":
      return "category" in record ? record.category : "";
  }
}

/** Schematic family and subtype for records that have no photograph. */
function visualFor(
  type: EntityType,
  record: (typeof collections)[EntityType][number],
): Pick<ExplorerItem, "visualKind" | "visualSubtype"> {
  switch (type) {
    case "species":
      return "category" in record ? { visualKind: "species", visualSubtype: record.category } : {};
    case "city":
      return "locationType" in record ? { visualKind: "city", visualSubtype: record.locationType } : {};
    case "vessel":
      return "shipClass" in record ? { visualKind: "vessel", visualSubtype: record.shipClass } : {};
    case "station":
      return "stationClass" in record ? { visualKind: "station", visualSubtype: record.stationClass } : {};
    default:
      return {};
  }
}

/** Flatten a collection into serialisable items for the client explorer. */
export function toExplorerItems(type: EntityType): ExplorerItem[] {
  const facetKey = facetConfig(type)[0]?.key ?? "status";
  return collections[type].map((record) => ({
    id: record.id,
    slug: record.slug,
    name: record.name,
    designation: record.designation,
    summary: record.summary,
    classification: record.classification,
    status: record.status,
    image: record.image,
    imageAlt: record.imageAlt,
    ...visualFor(type, record),
    type,
    tags: record.tags,
    facets: { [facetKey]: facetValue(type, record) },
  }));
}
