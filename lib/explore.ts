import type { Clearance, EntityType } from "@/lib/types";

/** The structural subset a card needs; satisfied by every full record. */
export interface CardRecord {
  id: string;
  slug: string;
  name: string;
  designation: string;
  summary: string;
  classification: Clearance;
  status: string;
  image?: string;
  imageAlt?: string;
  /** Procedural schematic family for records without photography. */
  visualKind?: "species" | "city" | "vessel" | "station";
  visualSubtype?: string;
}

/** Flattened, serialisable item handed to the client-side explorer. */
export interface ExplorerItem extends CardRecord {
  type: EntityType;
  tags: string[];
  facets: Record<string, string>;
}

export interface FacetConfig {
  key: string;
  label: string;
}
