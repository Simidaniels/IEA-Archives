/**
 * Expedition data model for THE WAYFARER galaxy exploration system.
 * Central, typed, cross-referenced datasets — UI components never hardcode
 * galaxy/system/planet information. IDs are stable and unique.
 */

/** Central expedition mode. `briefing` and `gameover` extend the suggested
 * set for the existing entry screen and obstacle-run failure state. */
export type GameMode =
  | "briefing"
  | "flight"
  | "galaxy-map"
  | "galaxy-approach"
  | "hyperdrive-preparation"
  | "hyperdrive"
  | "galaxy-entry"
  | "star-system-transition"
  | "system-exploration"
  | "planet-selection"
  | "planetary-approach"
  | "orbit"
  | "descent"
  | "landing"
  | "planet-surface"
  | "gameover"
  | "paused";

export type ExplorationStatus = "UNEXPLORED" | "SURVEYED" | "VISITED" | "LANDED";

export type GalaxyType =
  | "spiral"
  | "barred-spiral"
  | "elliptical"
  | "lenticular"
  | "irregular"
  | "ring";

/**
 * Morphology of a galaxy. Every field is optional so existing records (and
 * the validator) keep working; `resolveMorphology` in galaxy-generator.ts
 * supplies sensible defaults per type when a field is absent.
 */
export interface GalaxyMorphology {
  type?: GalaxyType;
  /** Number of spiral arms (1–6; 0 arms for elliptical/lenticular/ring). */
  armCount?: number;
  /** Pitch angle of the logarithmic arms, degrees (5–45). */
  armTightness?: number;
  /** Gaussian scatter width of arms relative to disc radius (0–1). */
  armSpread?: number;
  /** Central bar half-length as a fraction of diskRadius (0–0.8). */
  barLength?: number;
  /** Bulge radius as a fraction of diskRadius (0.02–0.6). */
  bulgeRadius?: number;
  /** Bulge flattening: vertical axis ratio (0.3–1). */
  bulgeFlattening?: number;
  /** Disc radius in world units for the hero rendering (5–200). */
  diskRadius?: number;
  /** Disc thickness as a fraction of diskRadius (0.01–0.35). */
  diskThickness?: number;
  /** Viewing inclination, degrees (0 = face-on, 90 = edge-on). */
  tiltDeg?: number;
  /** Position angle of the disc major axis, degrees (0–360). */
  rotationDeg?: number;
  /** Young (blue) vs old (yellow-red) population balance (0–1; 1 = youngest). */
  starPopulation?: number;
  /** Dust-lane strength (0–1). */
  dustAmount?: number;
  /** H-II / nebula knot density on arms (0–1). */
  nebulaDensity?: number;
  /** Core/bulge tint (hex). */
  coreColor?: string;
  /** Arm / young-disc tint (hex). */
  armColor?: string;
  /** Deterministic generation seed. Falls back to the galaxy's mapSeed. */
  seed?: number;
  /** Differential-rotation base speed, rad/s at the bulge edge (0–0.05). */
  rotationSpeed?: number;
}

export const GALAXY_TYPES: readonly GalaxyType[] = [
  "spiral",
  "barred-spiral",
  "elliptical",
  "lenticular",
  "irregular",
  "ring",
];

/** Human-readable label, e.g. "Barred spiral". */
export function galaxyTypeLabel(type: GalaxyType): string {
  switch (type) {
    case "spiral":
      return "Spiral";
    case "barred-spiral":
      return "Barred spiral";
    case "elliptical":
      return "Elliptical";
    case "lenticular":
      return "Lenticular";
    case "irregular":
      return "Irregular";
    case "ring":
      return "Ring";
  }
}

/** Defaults applied by resolveMorphology when a field is missing. */
export const DEFAULT_MORPHOLOGY: Required<GalaxyMorphology> = {
  type: "spiral",
  armCount: 2,
  armTightness: 18,
  armSpread: 0.35,
  barLength: 0,
  bulgeRadius: 0.2,
  bulgeFlattening: 0.7,
  diskRadius: 46,
  diskThickness: 0.06,
  tiltDeg: 55,
  rotationDeg: 0,
  starPopulation: 0.5,
  dustAmount: 0.5,
  nebulaDensity: 0.4,
  coreColor: "#ffe9c4",
  armColor: "#b9c4e8",
  seed: 1401,
  rotationSpeed: 0.012,
};

export interface Galaxy {
  id: string;
  name: string;
  designation: string;
  classification: string;
  /** e.g. "EXPLORATION LEVEL 01" */
  levelLabel: string;
  description: string;
  starSystemIds: string[];
  /** Seed for the procedural spiral used on the galaxy map. */
  mapSeed: number;
  /** Rim tint shared by the 3D hero galaxy and the map rendering. */
  rimTint: string;
  /** Morphology driving the procedural generator; optional for old records. */
  morphology?: GalaxyMorphology;
}

export interface StarVisualProperties {
  /** Core colour of the star disc. */
  color: string;
  /** Glow sprite colour. */
  glowColor: string;
  /** Visual radius in system units. */
  radius: number;
}

export interface Star {
  id: string;
  name: string;
  classification: string;
  visualProperties: StarVisualProperties;
}

export type PlanetVisualType =
  | "rocky"
  | "desert"
  | "ocean"
  | "frozen"
  | "volcanic"
  | "gas-giant"
  | "barren";

export interface PlanetVisualProperties {
  type: PlanetVisualType;
  /** Primary surface colour (hex). */
  baseColor: string;
  /** Secondary patch/band colour (hex). */
  accentColor: string;
  /** 0–1 cloud layer coverage (ocean worlds). */
  cloudiness: number;
  /** Atmosphere rim-glow colour, or null for airless bodies. */
  atmosphereColor: string | null;
  /** Sky colour used in the orbit/descent/surface scenes. */
  skyColor: string;
  seed: number;
}

export interface Moon {
  id: string;
  name: string;
  /** Visual radius relative to the planet (planet radii). */
  sizeRatio: number;
  orbitRadius: number; // planet radii
  orbitSpeed: number; // rad/s multiplier
  color: string;
}

export interface LandingZone {
  id: string;
  planetId: string;
  name: string;
  designation: string;
  description: string;
  /** Terrain flavour used by the surface scene dressing. */
  terrain: string;
}

export interface Planet {
  id: string;
  starSystemId: string;
  name: string;
  designation: string; // PLT-00n
  classification: string; // TERRESTRIAL · GAS GIANT · BARREN MOON …
  atmosphere: string; // PRESENT / THIN / NONE / TOXIC …
  surfaceType: string; // ROCKY / DESERT / OCEANIC / ICE …
  liquidWater: string; // CONFIRMED / TRACE / UNKNOWN / NONE
  habitability: string; // UNCONFIRMED / MARGINAL / NONE …
  /** Gas giants and other unlandable bodies: false. */
  landingAvailable: boolean;
  landingNote: string;
  description: string;
  /** Visual radius in system units. */
  size: number;
  orbitRadius: number; // system units from the star
  orbitSpeed: number; // rad/s at time scale 1
  angleOffset: number; // initial orbital angle (rad)
  rotationSpeed: number; // rad/s
  moons: Moon[];
  landingZones: LandingZone[];
  visualProperties: PlanetVisualProperties;
}

export interface Station {
  id: string;
  starSystemId: string;
  name: string;
  designation: string;
  description: string;
  orbitRadius: number;
  angleOffset: number;
}

export interface Anomaly {
  id: string;
  starSystemId: string;
  name: string;
  designation: string;
  description: string;
  classification: string;
  orbitRadius: number;
  angleOffset: number;
}

export interface AsteroidBelt {
  innerRadius: number;
  outerRadius: number;
  count: number;
}

export interface StarSystem {
  id: string;
  galaxyId: string;
  name: string;
  designation: string; // SYS-00n
  starId: string;
  planetIds: string[];
  stationId: string | null;
  anomalyId: string | null;
  belt: AsteroidBelt | null;
  description: string;
  /** Galaxy-map position, normalised −1…1 on each axis (centre 0,0). */
  mapPosition: { x: number; y: number };
  /** Which spiral arm of the map rendering this system sits on (visual only). */
  armIndex: number;
  /** Orbital-plane inclination (rad) applied to the whole system. */
  inclination: number;
}

/** Local-only expedition progress (localStorage; never sent to a server). */
export interface ExplorationProgress {
  version: 1;
  visitedSystemIds: string[];
  visitedPlanetIds: string[];
  landedPlanetIds: string[];
  landings: Array<{ planetId: string; zoneId: string; at: string }>;
  currentGalaxyId: string | null;
  currentSystemId: string | null;
  currentPlanetId: string | null;
  score: number;
}
