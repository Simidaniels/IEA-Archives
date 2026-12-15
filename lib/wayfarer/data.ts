import type { MissionDefinition, PlanetDef } from "./types";

export const ORIGIN_UNIVERSE_ID = "UNI-001";

export const PLANETS: PlanetDef[] = [
  {
    id: "mercury",
    name: "Mercury",
    designation: "ORI-01",
    classification: "ROCKY PLANET",
    order: 1,
    color: "#9a948d",
    accent: "#d8d0c4",
    radius: 0.55,
    orbit: 7.5,
    orbitSpeed: 0.22,
    rotationSpeed: 0.08,
    textureHint: "mercury",
    summary: "A scorched rocky world of impact basins and extreme temperature swings. First I.E.A. expedition target in The Origin.",
    landable: true,
    missionId: "EXP-001",
  },
  {
    id: "venus",
    name: "Venus",
    designation: "ORI-02",
    classification: "ROCKY PLANET",
    order: 2,
    color: "#d4a85a",
    accent: "#f2d28a",
    radius: 0.82,
    orbit: 10.5,
    orbitSpeed: 0.16,
    rotationSpeed: -0.03,
    textureHint: "venus",
    summary: "A high-pressure world wrapped in toxic cloud decks and volcanic plains. I.E.A. sensors have detected an anomalous subsurface signal.",
    landable: true,
    missionId: "EXP-002",
  },
  {
    id: "earth",
    name: "Earth",
    designation: "ORI-03",
    classification: "ROCKY PLANET",
    order: 3,
    color: "#3f7fb8",
    accent: "#7fc8a8",
    radius: 0.9,
    orbit: 14,
    orbitSpeed: 0.13,
    rotationSpeed: 0.2,
    textureHint: "earth",
    summary: "The baseline homeworld of the I.E.A. and the reference point for all Origin measurements. An unregistered transmission source has been detected.",
    landable: true,
    missionId: "EXP-003",
  },
  {
    id: "mars",
    name: "Mars",
    designation: "ORI-04",
    classification: "ROCKY PLANET",
    order: 4,
    color: "#c86a45",
    accent: "#e8a07a",
    radius: 0.7,
    orbit: 17.5,
    orbitSpeed: 0.1,
    rotationSpeed: 0.19,
    textureHint: "mars",
    summary: "A cold desert world of iron dust, canyons, and abandoned-looking horizons.",
    landable: true,
    missionId: "EXP-004",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    designation: "ORI-05",
    classification: "GAS GIANT",
    order: 5,
    color: "#d8b07a",
    accent: "#f0d8b0",
    radius: 1.8,
    orbit: 23,
    orbitSpeed: 0.06,
    rotationSpeed: 0.35,
    textureHint: "jupiter",
    summary: "A massive gas giant of banded storms. Conventional surface landing is not possible.",
    landable: false,
    missionId: "EXP-005",
  },
  {
    id: "saturn",
    name: "Saturn",
    designation: "ORI-06",
    classification: "GAS GIANT",
    order: 6,
    color: "#dcc489",
    accent: "#f3e2b2",
    radius: 1.55,
    orbit: 29,
    orbitSpeed: 0.045,
    rotationSpeed: 0.32,
    textureHint: "saturn",
    summary: "A ringed gas giant with an anomalous signal environment. Conventional surface landing is not possible.",
    landable: false,
    missionId: "EXP-006",
  },
  {
    id: "uranus",
    name: "Uranus",
    designation: "ORI-07",
    classification: "ICE GIANT",
    order: 7,
    color: "#8fd4de",
    accent: "#c8f0f4",
    radius: 1.2,
    orbit: 34.5,
    orbitSpeed: 0.032,
    rotationSpeed: 0.25,
    textureHint: "uranus",
    summary: "An ice giant tilted on its side, with a faint and distant energy profile.",
    landable: false,
    missionId: "EXP-007",
  },
  {
    id: "neptune",
    name: "Neptune",
    designation: "ORI-08",
    classification: "ICE GIANT",
    order: 8,
    color: "#4f79d8",
    accent: "#8fb0ff",
    radius: 1.15,
    orbit: 39.5,
    orbitSpeed: 0.024,
    rotationSpeed: 0.27,
    textureHint: "neptune",
    summary: "A deep-blue ice giant at the edge of the planetary system. Conventional surface landing is not possible.",
    landable: false,
    missionId: "EXP-008",
  },
  {
    id: "pluto",
    name: "Pluto",
    designation: "ORI-09",
    classification: "DWARF PLANET",
    order: 9,
    color: "#c9b59a",
    accent: "#eadfcc",
    radius: 0.42,
    orbit: 44,
    orbitSpeed: 0.018,
    rotationSpeed: 0.06,
    textureHint: "pluto",
    summary: "A distant dwarf planet of ice and rock. Remote, cold, and still holding secrets.",
    landable: true,
    missionId: "EXP-009",
  },
];

export const MISSIONS: MissionDefinition[] = [
  {
    id: "EXP-001",
    title: "FIRST CONTACT",
    planetId: "mercury",
    planetName: "Mercury",
    universeId: ORIGIN_UNIVERSE_ID,
    description:
      "Investigate an unexplained signal on Mercury, locate the unknown entity, and recover the Omniverse access artefact.",
    briefing: [
      "THE WAYFARER has detected an unexplained signal originating from Mercury's surface.",
      "The signal is structured. It is not geological, not mechanical, and not present in I.E.A. records.",
      "I.E.A. authorises a restricted surface investigation. Locate the source, establish contact if possible, and recover any object of significance.",
    ],
    objectives: [
      { id: "obj-land", text: "Land on Mercury and exit THE WAYFARER", required: true },
      { id: "obj-scan", text: "Use the scanner to locate the signal source", required: true },
      { id: "obj-contact", text: "Approach the unknown entity and establish contact", required: true },
      { id: "obj-collect", text: "Recover the Omniverse Access Key artefact", required: true },
      { id: "obj-return", text: "Return to THE WAYFARER and complete the mission", required: true },
    ],
    hints: [
      { id: "h1", atProgress: 0.0, text: "The signal appears structured. This is not a natural formation." },
      { id: "h2", atProgress: 0.35, text: "Scanner interference increasing to the east. Something is moving." },
      { id: "h3", atProgress: 0.7, text: "Visual anomaly detected near the illuminated crater. Proceed with caution." },
    ],
    collectible: {
      id: "DSC-001",
      name: "OMNIVERSE ACCESS KEY",
      designation: "DSC-001",
      description:
        "A dense metallic fragment recovered from Mercury's surface. Its alloy signature does not match known Origin manufacture. The source of the signal remains undetermined.",
      classification: "UNIDENTIFIED",
      composition: "UNKNOWN ALLOY",
      purpose: "UNDETERMINED",
      position: [18, 0.35, -14],
      locationLabel: "Mercury â€” sunlit impact basin (ORI-01)",
      researchStatus: "PENDING ANALYSIS",
    },
    rewards: {
      unlockPlanetId: "venus",
      report: [
        "MISSION COMPLETE",
        "EXP-001 â€” THE FIRST FRAGMENT",
        "UNKNOWN ARTEFACT RECOVERED: OMNIVERSE ACCESS KEY",
        "VENUS ACCESS GRANTED",
      ],
    },
  },
  {
    id: "EXP-002",
    title: "THE SILENT RELIC",
    planetId: "venus",
    planetName: "Venus",
    universeId: ORIGIN_UNIVERSE_ID,
    description:
      "Investigate an unusual subsurface signal beneath Venus's volcanic plains and recover the source object.",
    briefing: [
      "During the first Venus expedition, THE WAYFARER has detected an unusual signal beneath the planet's volcanic surface.",
      "The signal does not match any known geological or electromagnetic pattern in I.E.A. records.",
      "The source appears far beyond the immediate landing zone. Deploy the planetary exploration vehicle, locate the signal, and recover any object of interest.",
    ],
    objectives: [
      { id: "obj-land", text: "Land on Venus and exit THE WAYFARER", required: true },
      { id: "obj-bike", text: "Deploy and mount the I.E.A. planetary exploration bike", required: true },
      { id: "obj-scan", text: "Follow the subsurface signal using the scanner", required: true },
      { id: "obj-collect", text: "Investigate and recover the unknown Venusian artifact", required: true },
      { id: "obj-return", text: "Return to THE WAYFARER and complete the mission", required: true },
    ],
    hints: [
      { id: "h1", atProgress: 0.0, text: "The signal originates from a volcanic depression beyond the landing ridge." },
      { id: "h2", atProgress: 0.35, text: "Scanner intensity increasing. The source lies deeper in the amber haze, past the basalt formations." },
      { id: "h3", atProgress: 0.7, text: "Signal peak detected. An unnatural structure is partially exposed in the volcanic basin ahead." },
    ],
    collectible: {
      id: "DSC-002",
      name: "UNKNOWN VENUSIAN ARTIFACT",
      designation: "DSC-002",
      description:
        "A dense, heat-scarred artifact recovered from a volcanic depression on Venus. Its geometry is not consistent with natural geological formation, and its material composition remains unresolved. The signal ceased upon recovery. Its origin and purpose remain unknown.",
      classification: "UNIDENTIFIED ARTIFACT",
      composition: "UNKNOWN â€” ANALYSIS PENDING",
      purpose: "UNDETERMINED",
      position: [62, 0.4, -48],
      locationLabel: "Venus â€” volcanic depression, Ishtar-adjacent basin (ORI-02)",
      researchStatus: "PENDING ANALYSIS",
    },
    rewards: {
      unlockPlanetId: "earth",
      report: [
        "MISSION COMPLETE",
        "EXP-002 â€” THE SILENT RELIC",
        "DISCOVERY RECORDED: DSC-002 UNKNOWN VENUSIAN ARTIFACT",
        "EARTH ACCESS GRANTED",
      ],
    },
  },
  {
    id: "EXP-003",
    title: "THE LOST TRANSMISSION",
    planetId: "earth",
    planetName: "Earth",
    universeId: ORIGIN_UNIVERSE_ID,
    description:
      "Investigate an unregistered transmission source on Earth and recover surviving research records.",
    briefing: [
      "After the Venus expedition, the I.E.A. received a transmission from an unidentified source on Earth.",
      "The signal appears to originate from an abandoned research installation not present in any I.E.A. geographical or historical record.",
      "Locate the source, investigate the installation, and recover any surviving transmission records. The message is fragmented â€” proceed with caution.",
    ],
    objectives: [
      { id: "obj-land", text: "Land on Earth and exit THE WAYFARER", required: true },
      { id: "obj-scan", text: "Use the scanner to locate the transmission source", required: true },
      { id: "obj-investigate", text: "Investigate the abandoned research installation", required: true },
      { id: "obj-collect", text: "Recover the unidentified signal relay record", required: true },
      { id: "obj-return", text: "Return to THE WAYFARER and complete the mission", required: true },
    ],
    hints: [
      { id: "h1", atProgress: 0.0, text: "The transmission is weak but repeating. It originates beyond the tree line, near elevated terrain." },
      { id: "h2", atProgress: 0.35, text: "Signal strengthening. A man-made structure is partially visible through the valley ahead." },
      { id: "h3", atProgress: 0.7, text: "You are close. The transmission is emanating from an abandoned relay terminal inside the installation." },
    ],
    collectible: {
      id: "DSC-003",
      name: "UNIDENTIFIED SIGNAL RELAY",
      designation: "DSC-003",
      description:
        "A damaged signal relay module recovered from an unregistered research installation on Earth. It contains a fragmented repeating transmission with incomplete coordinates and an undeciphered message. The installation does not exist in I.E.A. records. Origin unknown.",
      classification: "UNIDENTIFIED DEVICE",
      composition: "MIXED COMPOSITE â€” DAMAGED",
      purpose: "UNDETERMINED â€” TRANSMISSION FRAGMENT RECOVERED",
      position: [55, 0.4, 46.2],
      locationLabel: "Earth â€” unregistered research installation (ORI-03)",
      researchStatus: "PARTIAL RECOVERY â€” FRAGMENTS UNREADABLE",
      knownFragments: [
        "COORDINATE FRAGMENT: ORI-?? / VECTOR INCOMPLETE",
        "MESSAGE: \"...not the first... do not follow theâ€”\" [SIGNAL LOST]",
        "SIGNATURE: NON-I.E.A. / UNKNOWN PROTOCOL",
      ],
    },
    rewards: {
      unlockPlanetId: "mars",
      report: [
        "MISSION COMPLETE",
        "EXP-003 â€” THE LOST TRANSMISSION",
        "DISCOVERY RECORDED: DSC-003 UNIDENTIFIED SIGNAL RELAY",
        "TRANSMISSION FRAGMENTS ARCHIVED â€” ORIGIN UNKNOWN",
      ],
    },
  },
  // Future missions (structure only; not playable in this build)
  { id: "EXP-004", title: "RED HORIZON", planetId: "mars", planetName: "Mars", universeId: ORIGIN_UNIVERSE_ID, description: "Investigate an abandoned research structure.", briefing: ["Mission briefing pending."], objectives: [{ id: "obj-tbd", text: "Mission objectives pending", required: true }], hints: [], collectible: { id: "DSC-004", name: "PENDING DISCOVERY", designation: "DSC-004", description: "Pending.", classification: "UNKNOWN", composition: "UNKNOWN", purpose: "UNDETERMINED", position: [0,0,0] }, rewards: { unlockPlanetId: "jupiter", report: ["MISSION PENDING"] } },
  { id: "EXP-005", title: "GIANT'S EYE", planetId: "jupiter", planetName: "Jupiter", universeId: ORIGIN_UNIVERSE_ID, description: "Deploy an observation probe.", briefing: ["Mission briefing pending."], objectives: [{ id: "obj-tbd", text: "Mission objectives pending", required: true }], hints: [], collectible: { id: "DSC-005", name: "PENDING DISCOVERY", designation: "DSC-005", description: "Pending.", classification: "UNKNOWN", composition: "UNKNOWN", purpose: "UNDETERMINED", position: [0,0,0] }, rewards: { unlockPlanetId: "saturn", report: ["MISSION PENDING"] } },
  { id: "EXP-006", title: "RING SIGNAL", planetId: "saturn", planetName: "Saturn", universeId: ORIGIN_UNIVERSE_ID, description: "Investigate an unexplained signal near Saturn's rings.", briefing: ["Mission briefing pending."], objectives: [{ id: "obj-tbd", text: "Mission objectives pending", required: true }], hints: [], collectible: { id: "DSC-006", name: "PENDING DISCOVERY", designation: "DSC-006", description: "Pending.", classification: "UNKNOWN", composition: "UNKNOWN", purpose: "UNDETERMINED", position: [0,0,0] }, rewards: { unlockPlanetId: "uranus", report: ["MISSION PENDING"] } },
  { id: "EXP-007", title: "COLD RECOVERY", planetId: "uranus", planetName: "Uranus", universeId: ORIGIN_UNIVERSE_ID, description: "Recover data from a damaged exploration device.", briefing: ["Mission briefing pending."], objectives: [{ id: "obj-tbd", text: "Mission objectives pending", required: true }], hints: [], collectible: { id: "DSC-007", name: "PENDING DISCOVERY", designation: "DSC-007", description: "Pending.", classification: "UNKNOWN", composition: "UNKNOWN", purpose: "UNDETERMINED", position: [0,0,0] }, rewards: { unlockPlanetId: "neptune", report: ["MISSION PENDING"] } },
  { id: "EXP-008", title: "DEEP BLUE", planetId: "neptune", planetName: "Neptune", universeId: ORIGIN_UNIVERSE_ID, description: "Investigate a distant energy signature.", briefing: ["Mission briefing pending."], objectives: [{ id: "obj-tbd", text: "Mission objectives pending", required: true }], hints: [], collectible: { id: "DSC-008", name: "PENDING DISCOVERY", designation: "DSC-008", description: "Pending.", classification: "UNKNOWN", composition: "UNKNOWN", purpose: "UNDETERMINED", position: [0,0,0] }, rewards: { unlockPlanetId: "pluto", report: ["MISSION PENDING"] } },
  { id: "EXP-009", title: "THE EDGE", planetId: "pluto", planetName: "Pluto", universeId: ORIGIN_UNIVERSE_ID, description: "Complete a major discovery connected to the central mystery.", briefing: ["Mission briefing pending."], objectives: [{ id: "obj-tbd", text: "Mission objectives pending", required: true }], hints: [], collectible: { id: "DSC-009", name: "PENDING DISCOVERY", designation: "DSC-009", description: "Pending.", classification: "UNKNOWN", composition: "UNKNOWN", purpose: "UNDETERMINED", position: [0,0,0] }, rewards: { report: ["MISSION PENDING"] } },
];

export function getPlanetDef(id: string): PlanetDef | undefined {
  return PLANETS.find((p) => p.id === id);
}

export function getMissionDef(id: string): MissionDefinition | undefined {
  return MISSIONS.find((m) => m.id === id);
}

export function getMissionForPlanet(planetId: string): MissionDefinition | undefined {
  return MISSIONS.find((m) => m.planetId === planetId);
}

/** Representative mean interplanetary distances (km) for gameplay/travel display.
 *  Values are approximate mean distances (not live ephemeris). Source basis: NASA planetary fact sheets.
 */
export const PLANET_DISTANCES_KM: Record<string, number> = {
  mercury: 0,
  venus: 50_290_000,     // mean distance Mercury-Venus approx
  earth: 91_691_000,     // mean distance Mercury-Earth approx
  mars: 170_030_000,
  jupiter: 720_420_000,
  saturn: 1_366_690_000,
  uranus: 2_815_640_000,
  neptune: 4_443_090_000,
  pluto: 5_750_540_000,
};

export function getDistanceBetweenPlanetsKm(fromId: string, toId: string): number {
  // Representative distance between two planets (absolute difference of mean solar distances used as simple proxy).
  // For a real product this would use ephemeris; here we document representative values.
  const SOLAR_DIST_KM: Record<string, number> = {
    mercury: 57_909_000,
    venus: 108_209_000,
    earth: 149_598_000,
    mars: 227_939_000,
    jupiter: 778_479_000,
    saturn: 1_432_041_000,
    uranus: 2_867_043_000,
    neptune: 4_514_953_000,
    pluto: 5_906_380_000,
  };
  const a = SOLAR_DIST_KM[fromId];
  const b = SOLAR_DIST_KM[toId];
  if (a == null || b == null) return 0;
  return Math.abs(b - a);
}

export function formatKm(km: number): string {
  return km.toLocaleString("en-US");
}

export function kmToAu(km: number): number {
  return km / 149_597_870.7;
}

export function lightTravelTimeSeconds(km: number): number {
  return km / 299_792.458;
}

export function formatLightTime(seconds: number): string {
  if (seconds < 60) return `${seconds.toFixed(1)} s`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m < 60) return `${m} min ${s} s`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return `${h} h ${rm} min`;
}

export function gameplayTravelDurationMs(km: number): number {
  // Proportional but gameplay-friendly: 18s minimum, 55s maximum for solar system range.
  const maxKm = 6_000_000_000;
  const t = Math.min(1, Math.max(0, km / maxKm));
  return Math.round(18_000 + t * 37_000);
}



