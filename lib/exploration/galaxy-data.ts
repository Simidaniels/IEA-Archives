import type {
  Anomaly,
  Galaxy,
  LandingZone,
  Planet,
  Star,
  StarSystem,
  Station,
} from "./types";
import { GALAXY_TYPES } from "./types";

/**
 * GALAXY LEVEL 01 — dataset.
 * One explorable galaxy, three star systems, nine planets, one station, one
 * anomaly, one asteroid belt. Every record is cross-referenced by stable ID;
 * `validateExplorationData` proves the graph resolves (planet → system →
 * galaxy, landing zone → landable planet, …). Add future galaxies by
 * appending records and referencing them from a Galaxy's starSystemIds.
 */

export const GALAXY: Galaxy = {
  id: "GAL-001",
  name: "Veyraxis Spiral",
  designation: "GAL-001",
  classification: "SPIRAL · THREE-ARM",
  levelLabel: "GALAXY LEVEL 01",
  description:
    "A mid-density three-arm spiral charted by the I.E.A. during Cycle 07. Three star systems are confirmed; the outer arms beyond Keltherion remain unsurveyed. The Wayfarer's first expedition targets the confirmed systems and the landing candidates among them.",
  starSystemIds: ["SYS-001", "SYS-002", "SYS-003"],
  mapSeed: 1401,
  rimTint: "#d8b98a",
  morphology: {
    type: "spiral",
    armCount: 3,
    armTightness: 18,
    armSpread: 0.35,
    barLength: 0,
    bulgeRadius: 0.22,
    bulgeFlattening: 0.75,
    diskRadius: 46,
    diskThickness: 0.06,
    tiltDeg: 64,
    rotationDeg: 20,
    starPopulation: 0.55,
    dustAmount: 0.6,
    nebulaDensity: 0.5,
    coreColor: "#ffe9c4",
    armColor: "#b9c4e8",
    seed: 1401,
    rotationSpeed: 0.012,
  },
};

export const STARS: Star[] = [
  {
    id: "STR-001",
    name: "Auric",
    classification: "G2V · GOLDEN MAIN SEQUENCE",
    visualProperties: { color: "#ffdf9e", glowColor: "#ffca6a", radius: 2.6 },
  },
  {
    id: "STR-002",
    name: "Kelthe",
    classification: "A5V · BLUE-WHITE MAIN SEQUENCE",
    visualProperties: { color: "#d9e8ff", glowColor: "#9fc2ff", radius: 2.9 },
  },
  {
    id: "STR-003",
    name: "Null",
    classification: "M4V · RED DWARF",
    visualProperties: { color: "#ffb08a", glowColor: "#ff7e57", radius: 1.7 },
  },
];

function zones(planetId: string, names: Array<[string, string, string]>): LandingZone[] {
  return names.map(([, name, description], index) => ({
    id: `${planetId}-LZ${index + 1}`,
    planetId,
    name,
    designation: `${planetId}-LZ${index + 1}`,
    description,
    terrain: name.toLowerCase(),
  }));
}

export const PLANETS: Planet[] = [
  {
    id: "PLT-001",
    starSystemId: "SYS-001",
    name: "Auric Minor",
    designation: "PLT-001",
    classification: "TERRESTRIAL · BARREN",
    atmosphere: "NONE",
    surfaceType: "ROCKY",
    liquidWater: "NONE",
    habitability: "NONE",
    landingAvailable: true,
    landingNote: "Airless body: descent is ballistic until terminal burn. No atmospheric heating.",
    description:
      "A cratered iron-silicate world in Auric's inner system. Its relevance to the survey is geological: core samples from Minor anchor the system's formation model.",
    size: 0.85,
    orbitRadius: 9,
    orbitSpeed: 0.045,
    angleOffset: 0.7,
    rotationSpeed: 0.25,
    moons: [],
    landingZones: zones("PLT-001", [
      ["A", "Ganymede Plain", "A flat ejecta plain with radar views clear to the horizon."],
      ["B", "Ferric Basin", "Iron-rich basin floor with excellent approach geometry."],
      ["C", "Caldera Rim", "Rim of an ancient caldera; spectacular but slightly sloped."],
    ]),
    visualProperties: {
      type: "barren",
      baseColor: "#8a8378",
      accentColor: "#5d574e",
      cloudiness: 0,
      atmosphereColor: null,
      skyColor: "#010208",
      seed: 101,
    },
  },
  {
    id: "PLT-002",
    starSystemId: "SYS-001",
    name: "Sahra",
    designation: "PLT-002",
    classification: "TERRESTRIAL · DESERT",
    atmosphere: "THIN",
    surfaceType: "DESERT",
    liquidWater: "TRACE · SUBSURFACE",
    habitability: "MARGINAL",
    landingAvailable: true,
    landingNote: "Thin atmosphere: light aerodynamic braking, dust haze near the surface.",
    description:
      "A dune-sea world with a thin, cold atmosphere. Orbital imaging shows former river systems ending in dry salt pans — the survey's best candidate for a lost hydrological cycle.",
    size: 1.1,
    orbitRadius: 20,
    orbitSpeed: 0.028,
    angleOffset: 2.6,
    rotationSpeed: 0.2,
    moons: [{ id: "PLT-002-M1", name: "Sahra Minor", sizeRatio: 0.28, orbitRadius: 2.6, orbitSpeed: 1.6, color: "#a68f6d" }],
    landingZones: zones("PLT-002", [
      ["A", "Salt Pan Meridian", "A level salt pan, firm underfoot and clear for kilometres."],
      ["B", "Dune Sea Anchorage", "Sheltered lee of a stabilized dune field."],
      ["C", "Dry Delta", "Altered river delta with exposed sediment terraces."],
    ]),
    visualProperties: {
      type: "desert",
      baseColor: "#c2a06b",
      accentColor: "#8f6f42",
      cloudiness: 0.08,
      atmosphereColor: "#d8b98a",
      skyColor: "#1a120a",
      seed: 202,
    },
  },
  {
    id: "PLT-003",
    starSystemId: "SYS-001",
    name: "Borealis",
    designation: "PLT-003",
    classification: "TERRESTRIAL · FROZEN",
    atmosphere: "THIN",
    surfaceType: "ICE",
    liquidWater: "CONFIRMED · SUBGLACIAL",
    habitability: "UNCONFIRMED",
    landingAvailable: true,
    landingNote: "Thin atmosphere over ice: expect low heating and a mirror-bright surface glare.",
    description:
      "An ice-crusted world whose cracked bright plains conceal a probable subglacial ocean. Thermal anomalies along the fracture lines are the survey priority.",
    size: 1.05,
    orbitRadius: 30,
    orbitSpeed: 0.02,
    angleOffset: 4.4,
    rotationSpeed: 0.18,
    moons: [],
    landingZones: zones("PLT-003", [
      ["A", "Fracture Crossing", "Load-bearing pressure ice astride a thermal fracture."],
      ["B", "White Expanse", "Open ice plain with superb signal and visibility."],
      ["C", "Crystal Fields", "Blue crystal growths; firm ground, dense interference."],
    ]),
    visualProperties: {
      type: "frozen",
      baseColor: "#cfe0e8",
      accentColor: "#8fb4c9",
      cloudiness: 0.15,
      atmosphereColor: "#bfe0f2",
      skyColor: "#0a1218",
      seed: 303,
    },
  },
  {
    id: "PLT-004",
    starSystemId: "SYS-001",
    name: "Auric Jupiter",
    designation: "PLT-004",
    classification: "GAS GIANT",
    atmosphere: "PRESENT · HYDROGEN/HELIUM",
    surfaceType: "NONE · FLUID ENVELOPE",
    liquidWater: "NONE",
    habitability: "NONE",
    landingAvailable: false,
    landingNote: "LANDING NOT AVAILABLE — a gas giant has no surface to land on. Orbital observation only.",
    description:
      "The system's dominant mass. Auric Anchorage rides a high, stable orbit in its magnetosphere, using the giant as a navigation anchor for the whole system.",
    size: 3.4,
    orbitRadius: 44,
    orbitSpeed: 0.011,
    angleOffset: 1.4,
    rotationSpeed: 0.5,
    moons: [
      { id: "PLT-004-M1", name: "Ione", sizeRatio: 0.24, orbitRadius: 2.2, orbitSpeed: 1.9, color: "#cfd4da" },
      { id: "PLT-004-M2", name: "Callis", sizeRatio: 0.18, orbitRadius: 3.1, orbitSpeed: 1.2, color: "#b8a888" },
    ],
    landingZones: [],
    visualProperties: {
      type: "gas-giant",
      baseColor: "#c8a97e",
      accentColor: "#8a6a4a",
      cloudiness: 0.4,
      atmosphereColor: null,
      skyColor: "#010208",
      seed: 404,
    },
  },
  {
    id: "PLT-005",
    starSystemId: "SYS-002",
    name: "Thalassa",
    designation: "PLT-005",
    classification: "TERRESTRIAL · OCEAN",
    atmosphere: "PRESENT",
    surfaceType: "OCEANIC",
    liquidWater: "CONFIRMED · GLOBAL OCEAN",
    habitability: "UNCONFIRMED",
    landingAvailable: true,
    landingNote: "Full atmosphere: expect entry heating, cloud pass and an ocean-world landing profile.",
    description:
      "The expedition's primary target: a warm ocean world with a nitrogen-oxygen atmosphere and scattered volcanic archipelagos. Any landing zone is an island shelf above the swell.",
    size: 1.25,
    orbitRadius: 16,
    orbitSpeed: 0.032,
    angleOffset: 1.1,
    rotationSpeed: 0.22,
    moons: [{ id: "PLT-005-M1", name: "Pelagic", sizeRatio: 0.3, orbitRadius: 2.8, orbitSpeed: 1.4, color: "#9db3ad" }],
    landingZones: zones("PLT-005", [
      ["A", "Archipelago Shelf", "Low volcanic shelf above open water; firm basalt underfoot."],
      ["B", "Atoll Anchorage", "Sheltered atoll rim with calm lagoon access."],
      ["C", "Basalt Shore", "Black-sand shore on a young volcanic island."],
    ]),
    visualProperties: {
      type: "ocean",
      baseColor: "#2e6d8a",
      accentColor: "#7a8a5f",
      cloudiness: 0.55,
      atmosphereColor: "#7fd0e8",
      skyColor: "#0a1a24",
      seed: 505,
    },
  },
  {
    id: "PLT-006",
    starSystemId: "SYS-002",
    name: "Pyre",
    designation: "PLT-006",
    classification: "TERRESTRIAL · VOLCANIC",
    atmosphere: "THIN · SULPHUR",
    surfaceType: "VOLCANIC",
    liquidWater: "NONE",
    habitability: "NONE",
    landingAvailable: true,
    landingNote: "Landable but hazardous: active venting near most zones. The designated zone is in a lull.",
    description:
      "A tidally flexed volcanic world, resurfaced endlessly. Its lava channels are visible from orbit as glowing doorways into the interior — spectacular, and not to be approached casually.",
    size: 1.0,
    orbitRadius: 10,
    orbitSpeed: 0.05,
    angleOffset: 5.0,
    rotationSpeed: 0.3,
    moons: [],
    landingZones: zones("PLT-006", [
      ["A", "Lava Channel Overlook", "Basalt shelf clear of active flows at time of survey."],
      ["B", "Obsidian Field", "A glassy lava field; thermally quiet, mirror-smooth."],
      ["C", "Caldera Shelf", "Vent shelf above the main caldera complex."],
    ]),
    visualProperties: {
      type: "volcanic",
      baseColor: "#2c2522",
      accentColor: "#ff7a33",
      cloudiness: 0.1,
      atmosphereColor: "#e8a06a",
      skyColor: "#170c08",
      seed: 606,
    },
  },
  {
    id: "PLT-007",
    starSystemId: "SYS-002",
    name: "Ichor",
    designation: "PLT-007",
    classification: "GAS GIANT",
    atmosphere: "PRESENT · METHANE VEIL",
    surfaceType: "NONE · FLUID ENVELOPE",
    liquidWater: "NONE",
    habitability: "NONE",
    landingAvailable: false,
    landingNote: "LANDING NOT AVAILABLE — fluid envelope only. Orbital observation only.",
    description:
      "A cold teal giant whose methane veils band the equator chartreuse. Keltherion's outer survey buoys ride its upper magnetosphere.",
    size: 3.0,
    orbitRadius: 27,
    orbitSpeed: 0.014,
    angleOffset: 3.3,
    rotationSpeed: 0.45,
    moons: [{ id: "PLT-007-M1", name: "Sere", sizeRatio: 0.2, orbitRadius: 2.4, orbitSpeed: 1.5, color: "#a8bfb8" }],
    landingZones: [],
    visualProperties: {
      type: "gas-giant",
      baseColor: "#5f9a94",
      accentColor: "#2e5f66",
      cloudiness: 0.35,
      atmosphereColor: null,
      skyColor: "#010208",
      seed: 707,
    },
  },
  {
    id: "PLT-008",
    starSystemId: "SYS-003",
    name: "Umbra",
    designation: "PLT-008",
    classification: "BARREN MOON",
    atmosphere: "NONE",
    surfaceType: "ROCKY",
    liquidWater: "NONE",
    habitability: "NONE",
    landingAvailable: true,
    landingNote: "Airless: direct descent profile, no atmospheric effects.",
    description:
      "A dark captured body that Null's weak light barely reaches. Its shadowed craters are the coldest measured surfaces in GAL-001 — and, the survey suspects, hiding something.",
    size: 0.8,
    orbitRadius: 9,
    orbitSpeed: 0.055,
    angleOffset: 2.2,
    rotationSpeed: 0.28,
    moons: [],
    landingZones: zones("PLT-008", [
      ["A", "Terminator Plain", "On the day-night line: usable light, stable temperatures."],
      ["B", "Dark Crater Floor", "Shadowed crater floor; bring your own sunrise."],
      ["C", "Keel Ridge", "A raised ridge with clear views of the anomaly side."],
    ]),
    visualProperties: {
      type: "barren",
      baseColor: "#5d6066",
      accentColor: "#3c3f45",
      cloudiness: 0,
      atmosphereColor: null,
      skyColor: "#010208",
      seed: 808,
    },
  },
  {
    id: "PLT-009",
    starSystemId: "SYS-003",
    name: "Sable",
    designation: "PLT-009",
    classification: "TERRESTRIAL · DESERT",
    atmosphere: "THIN",
    surfaceType: "DESERT",
    liquidWater: "UNKNOWN",
    habitability: "UNCONFIRMED",
    landingAvailable: true,
    landingNote: "Thin, dust-laden atmosphere: light braking, poor surface visibility at altitude.",
    description:
      "Nullreach's outer desert world, permanently red-lit. Its canyons point like arrows at the Ull Glass Anomaly — a coincidence the survey does not believe in.",
    size: 1.05,
    orbitRadius: 18,
    orbitSpeed: 0.026,
    angleOffset: 0.4,
    rotationSpeed: 0.19,
    moons: [{ id: "PLT-009-M1", name: "Sable Shard", sizeRatio: 0.22, orbitRadius: 2.5, orbitSpeed: 1.7, color: "#8a6a5f" }],
    landingZones: zones("PLT-009", [
      ["A", "Canyon Head", "Flat ground at the head of the mapped canyon system."],
      ["B", "Red Mesa Shelf", "Elevated mesa shelf, clear approach from any heading."],
      ["C", "Dust Bowl", "A sheltered dust basin; soft going, excellent shelter."],
    ]),
    visualProperties: {
      type: "desert",
      baseColor: "#9a5f4a",
      accentColor: "#6e3f30",
      cloudiness: 0.05,
      atmosphereColor: "#d89068",
      skyColor: "#180b08",
      seed: 909,
    },
  },
];

export const STATIONS: Station[] = [
  {
    id: "STN-001",
    starSystemId: "SYS-001",
    name: "Auric Anchorage",
    designation: "STN-001",
    description:
      "I.E.A. forward anchorage in high orbit over Auric Jupiter. Resupply, survey relays and the expedition's paper trail all pass through its ring.",
    orbitRadius: 44,
    angleOffset: 2.9,
  },
];

export const ANOMALIES: Anomaly[] = [
  {
    id: "ANO-001",
    starSystemId: "SYS-003",
    name: "The Ull Glass",
    designation: "ANO-001",
    classification: "UNRESOLVED STRUCTURE",
    description:
      "A slowly rotating lattice of glass-like shards with no propulsion source and no matching launch signature in any cycle's records. The survey has named it, photographed it, and declined to touch it.",
    orbitRadius: 31,
    angleOffset: 5.2,
  },
];

export const STAR_SYSTEMS: StarSystem[] = [
  {
    id: "SYS-001",
    galaxyId: "GAL-001",
    name: "Auric Prime",
    designation: "SYS-001",
    starId: "STR-001",
    planetIds: ["PLT-001", "PLT-002", "PLT-003", "PLT-004"],
    stationId: "STN-001",
    anomalyId: null,
    belt: { innerRadius: 15.5, outerRadius: 18.5, count: 420 },
    description:
      "The expedition's home system within GAL-001: a golden star, an asteroid belt, a ringed anchorage station over its giant, and three landable worlds spanning desert, ice and bare rock.",
    mapPosition: { x: 0.4, y: -0.32 },
    armIndex: 0,
    inclination: 0.06,
  },
  {
    id: "SYS-002",
    galaxyId: "GAL-001",
    name: "Keltherion",
    designation: "SYS-002",
    starId: "STR-002",
    planetIds: ["PLT-005", "PLT-006", "PLT-007"],
    stationId: null,
    anomalyId: null,
    belt: null,
    description:
      "A blue-white star with an ocean world, a volcanic furnace and a teal giant. Thalassa is the survey's highest-value landing candidate in the galaxy.",
    mapPosition: { x: -0.56, y: 0.3 },
    armIndex: 1,
    inclination: -0.04,
  },
  {
    id: "SYS-003",
    galaxyId: "GAL-001",
    name: "Nullreach",
    designation: "SYS-003",
    starId: "STR-003",
    planetIds: ["PLT-008", "PLT-009"],
    stationId: null,
    anomalyId: "ANO-001",
    belt: null,
    description:
      "A red dwarf at the galaxy's dim edge, with a captured barren moon, a red desert world — and the Ull Glass, which the charts mark but do not explain.",
    mapPosition: { x: -0.14, y: -0.66 },
    armIndex: 2,
    inclination: 0.1,
  },
];

/* --- indexes & getters ------------------------------------------------- */

const galaxiesById = new Map<string, Galaxy>([[GALAXY.id, GALAXY]]);
const starsById = new Map<string, Star>(STARS.map((s) => [s.id, s]));
const systemsById = new Map(STAR_SYSTEMS.map((s) => [s.id, s]));
const planetsById = new Map(PLANETS.map((p) => [p.id, p]));
const stationsById = new Map(STATIONS.map((s) => [s.id, s]));
const anomaliesById = new Map(ANOMALIES.map((a) => [a.id, a]));

export function getGalaxy(id: string): Galaxy | undefined {
  return galaxiesById.get(id);
}
export function getStar(id: string): Star | undefined {
  return starsById.get(id);
}
export function getStarSystem(id: string): StarSystem | undefined {
  return systemsById.get(id);
}
export function getPlanet(id: string): Planet | undefined {
  return planetsById.get(id);
}
export function getStation(id: string): Station | undefined {
  return stationsById.get(id);
}
export function getAnomaly(id: string): Anomaly | undefined {
  return anomaliesById.get(id);
}
export function getSystemStar(system: StarSystem): Star {
  const star = getStar(system.starId);
  if (!star) throw new Error(`Missing star ${system.starId} for system ${system.id}`);
  return star;
}
export function getSystemPlanets(system: StarSystem): Planet[] {
  return system.planetIds
    .map((id) => getPlanet(id))
    .filter((p): p is Planet => Boolean(p));
}

/** Proves every cross-reference in the expedition dataset resolves. */
export function validateExplorationData(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();

  const track = (id: string, kind: string) => {
    if (seen.has(id)) errors.push(`Duplicate ${kind} id "${id}"`);
    seen.add(id);
  };

  track(GALAXY.id, "galaxy");
  for (const system of STAR_SYSTEMS) {
    track(system.id, "system");
    if (!galaxiesById.has(system.galaxyId)) errors.push(`${system.id}: unknown galaxy "${system.galaxyId}"`);
    const galaxy = galaxiesById.get(system.galaxyId);
    if (galaxy && !galaxy.starSystemIds.includes(system.id)) {
      errors.push(`${system.id}: not listed in ${galaxy.id}.starSystemIds`);
    }
    if (!starsById.has(system.starId)) errors.push(`${system.id}: unknown star "${system.starId}"`);
    if (system.stationId && !stationsById.has(system.stationId)) errors.push(`${system.id}: unknown station "${system.stationId}"`);
    if (system.anomalyId && !anomaliesById.has(system.anomalyId)) errors.push(`${system.id}: unknown anomaly "${system.anomalyId}"`);
    for (const planetId of system.planetIds) {
      const planet = planetsById.get(planetId);
      if (!planet) errors.push(`${system.id}: unknown planet "${planetId}"`);
      else if (planet.starSystemId !== system.id) errors.push(`${planetId}: belongs to ${planet.starSystemId}, listed in ${system.id}`);
    }
  }

  for (const star of STARS) track(star.id, "star");

  for (const planet of PLANETS) {
    track(planet.id, "planet");
    if (!systemsById.has(planet.starSystemId)) errors.push(`${planet.id}: unknown system "${planet.starSystemId}"`);
    const zoneIds = new Set<string>();
    for (const zone of planet.landingZones) {
      track(zone.id, "landing-zone");
      zoneIds.add(zone.id);
      if (zone.planetId !== planet.id) errors.push(`${zone.id}: planetId mismatch`);
      if (!planet.landingAvailable) errors.push(`${zone.id}: landing zone on unlandable planet ${planet.id}`);
    }
    if (planet.landingAvailable && zoneIds.size === 0) errors.push(`${planet.id}: landable but has no landing zones`);
    if (!planet.landingAvailable && planet.landingZones.length > 0) errors.push(`${planet.id}: unlandable but defines landing zones`);
  }

  for (const station of STATIONS) {
    track(station.id, "station");
    if (!systemsById.has(station.starSystemId)) errors.push(`${station.id}: unknown system "${station.starSystemId}"`);
  }
  for (const anomaly of ANOMALIES) {
    track(anomaly.id, "anomaly");
    if (!systemsById.has(anomaly.starSystemId)) errors.push(`${anomaly.id}: unknown system "${anomaly.starSystemId}"`);
  }

  // Morphology (optional fields; only present values are range-checked).
  const m = GALAXY.morphology;
  if (m) {
    const id = GALAXY.id;
    const finite = (v: number | undefined) => v === undefined || Number.isFinite(v);
    if (m.type !== undefined && !GALAXY_TYPES.includes(m.type)) {
      errors.push(`${id}: invalid morphology.type "${String(m.type)}"`);
    }
    if (m.armCount !== undefined && (!Number.isInteger(m.armCount) || m.armCount < 0 || m.armCount > 6)) {
      errors.push(`${id}: morphology.armCount must be an integer 0–6`);
    }
    if ((m.type === "spiral" || m.type === "barred-spiral") && m.armCount !== undefined && m.armCount < 1) {
      errors.push(`${id}: spiral morphology requires armCount ≥ 1`);
    }
    if (m.type === "barred-spiral" && m.barLength !== undefined && m.barLength <= 0) {
      errors.push(`${id}: barred-spiral morphology requires barLength > 0`);
    }
    const range = (field: string, v: number | undefined, lo: number, hi: number) => {
      if (v !== undefined && (!finite(v) || v < lo || v > hi)) {
        errors.push(`${id}: morphology.${field} must be ${lo}–${hi}`);
      }
    };
    range("armTightness", m.armTightness, 5, 45);
    range("armSpread", m.armSpread, 0, 1);
    range("barLength", m.barLength, 0, 0.8);
    range("bulgeRadius", m.bulgeRadius, 0.02, 0.6);
    range("bulgeFlattening", m.bulgeFlattening, 0.3, 1);
    range("diskRadius", m.diskRadius, 5, 200);
    range("diskThickness", m.diskThickness, 0.01, 0.35);
    range("tiltDeg", m.tiltDeg, 0, 90);
    range("rotationDeg", m.rotationDeg, 0, 360);
    range("starPopulation", m.starPopulation, 0, 1);
    range("dustAmount", m.dustAmount, 0, 1);
    range("nebulaDensity", m.nebulaDensity, 0, 1);
    range("rotationSpeed", m.rotationSpeed, 0, 0.05);
    const hex = /^#[0-9a-fA-F]{6}$/;
    if (m.coreColor !== undefined && !hex.test(m.coreColor)) errors.push(`${id}: morphology.coreColor must be #rrggbb`);
    if (m.armColor !== undefined && !hex.test(m.armColor)) errors.push(`${id}: morphology.armColor must be #rrggbb`);
    if (m.seed !== undefined && !Number.isFinite(m.seed)) errors.push(`${id}: morphology.seed must be finite`);
  }

  return errors;
}
