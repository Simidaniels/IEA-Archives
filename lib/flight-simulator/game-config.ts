/**
 * Tuning constants for THE WAYFARER — DEEP SPACE FLIGHT SIMULATOR.
 * All distances are in Three.js world units unless a conversion says otherwise.
 * The ship flies toward -Z; the world streams toward +Z past a ship that
 * stays near the origin, which keeps coordinates small and avoids float
 * precision problems over long runs.
 */
export const GAME_CONFIG = {
  /** Spacecraft designation shown across the HUD. */
  shipDesignation: "IEA-EXPLORER-01",
  shipName: "THE WAYFARER",
  missionClassification: "EXPLORATION / NAVIGATION / SURVIVAL",

  /** Playable volume for the ship's centre point. */
  bounds: { x: 8.5, y: 4.8, z: 900 },

  /** Sphere used for ship collision (deliberately forgiving vs. the hull). */
  shipCollisionRadius: 1.05,

  /** Lateral ship speed at full input, world units per second. */
  shipSpeed: 15,
  shipAccelerationDamp: 6,

  /** Forward world speed curve. */
  baseWorldSpeed: 17,
  worldSpeedPerMetre: 0.004,
  maxWorldSpeed: 38,
  entryWorldSpeed: 4,

  /** Obstacles spawn this far ahead (-Z) and are recycled behind the camera. */
  spawnZ: -128,
  spawnSpreadZ: 24,
  despawnZ: 16,
  spawnX: 11,
  spawnY: 6.5,

  /** Spawn pacing curve (see game-state.ts). */
  baseSpawnInterval: 1.9,
  minSpawnInterval: 0.9,
  spawnIntervalPerMetre: 0.00045,
  baseMaxObstacles: 10,
  maxObstaclesCap: 26,
  obstaclesPerMetre: 1 / 700,

  /** Chance that a spawn is a large derelict hull once the run is under way. */
  derelictChance: 0.08,
  derelictMinDistance: 600,

  /** Display conversion: one world unit of travel reads as 12 metres. */
  metresPerUnit: 12,

  /** Score bonus for a close pass that does not collide. */
  nearMissBonus: 150,
  nearMissMargin: 1.7,

  /** Telemetry is pushed to React (for the HUD) at this cadence. */
  telemetryInterval: 0.15,

  /** localStorage key for the locally stored best score. */
  bestScoreKey: "iea-wayfarer-best-score",

  /**
   * Expedition leg: distance (world units) the player must fly through the
   * obstacle field before GAL-001 fills the sky and the approach sequence
   * begins. At cruise speeds this is roughly 35–50 seconds of flight.
   */
  galaxyReachDistance: 650,
  /** Duration of the automated galaxy-approach cinematic (seconds). */
  galaxyApproachDuration: 8,
  /** Duration of the galaxy-entry pass-through (seconds). */
  galaxyEntryDuration: 5.5,
  /** Duration of the hyperdrive preparation (engine charge → route locked). */
  hyperdrivePreparationDuration: 4,
  /** Duration of the hyperdrive tunnel transit (seconds). */
  hyperdriveDuration: 3,
} as const;
