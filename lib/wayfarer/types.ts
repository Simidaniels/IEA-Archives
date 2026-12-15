export type UniverseAccess = "UNLOCKED" | "LOCKED";

export type PlanetMissionStatus =
  | "LOCKED"
  | "AVAILABLE"
  | "ACTIVE"
  | "OBJECTIVE_COMPLETED"
  | "COMPLETED"
  | "FAILED";

export type ObjectiveStatus = "PENDING" | "ACTIVE" | "COMPLETED";

export interface MissionObjective {
  id: string;
  text: string;
  required: boolean;
}

export interface MissionHint {
  id: string;
  /** Minimum signal/ proximity level (0-1) or step index when it unlocks. */
  atProgress: number;
  text: string;
}

export interface MissionCollectible {
  id: string;
  name: string;
  designation: string;
  description: string;
  classification: string;
  composition: string;
  purpose: string;
  /** Position on the planetary surface (local terrain coords, x/z on plane, y = height offset). */
  position: [number, number, number];
  /** Optional extra archive fields */
  locationLabel?: string;
  researchStatus?: string;
  knownFragments?: string[];
}

export interface MissionDefinition {
  id: string;
  title: string;
  planetId: string;
  planetName: string;
  universeId: string;
  description: string;
  briefing: string[];
  objectives: MissionObjective[];
  hints: MissionHint[];
  collectible: MissionCollectible;
  rewards: { unlockPlanetId?: string; report: string[] };
}

export interface DiscoveryRecord {
  id: string;
  name: string;
  designation: string;
  description: string;
  discoveredAt: string; // planet name
  planetId: string;
  missionId: string;
  classification: string;
  composition: string;
  purpose: string;
  collectedAt?: string; // ISO
  locationLabel?: string;
  researchStatus?: string;
  knownFragments?: string[];
}

export interface MissionProgress {
  missionId: string;
  status: PlanetMissionStatus;
  objectiveStatus: Record<string, ObjectiveStatus>;
  collected: boolean;
  completedAt?: string;
}

export interface WayfarerProgress {
  version: 1;
  selectedUniverseId: string | null;
  currentPlanetId: string | null;
  unlockedPlanetIds: string[];
  completedMissionIds: string[];
  discoveries: DiscoveryRecord[];
  missionProgress: Record<string, MissionProgress>;
  /** UNI-002 becomes eligible after Origin completed; stored as flag. */
  originCompleted: boolean;
}

export interface PlanetDef {
  id: string;
  name: string;
  designation: string;
  classification: string;
  order: number;
  color: string;
  accent: string;
  radius: number; // visual radius in solar map
  orbit: number; // orbit radius in solar map
  orbitSpeed: number;
  rotationSpeed: number;
  textureHint: "mercury" | "venus" | "earth" | "mars" | "jupiter" | "saturn" | "uranus" | "neptune" | "pluto";
  summary: string;
  landable: boolean; // conventional surface landing
  missionId?: string;
}
