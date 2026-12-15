import { GAME_CONFIG } from "./game-config";
import { difficultyAt, mulberry32, randRange } from "./game-state";
import type { ObstacleData, ObstacleKind } from "./game-types";

let nextId = 1;

const KIND_RADII: Record<ObstacleKind, number> = {
  asteroid: 1.15,
  "debris-panel": 1.7,
  satellite: 1.9,
  derelict: 3.4,
};

const KIND_SCALES: Record<ObstacleKind, [number, number]> = {
  asteroid: [0.8, 2.5],
  "debris-panel": [0.9, 1.5],
  satellite: [0.9, 1.3],
  derelict: [1.1, 1.5],
};

/**
 * Generates one obstacle ahead of the ship. Kind is weighted: mostly
 * asteroids, a steady stream of debris and satellite fragments, and rare
 * derelict hulls once the run has progressed. `rand` is injected so the
 * generator stays testable and free of hidden global state.
 */
export function generateObstacle(distanceUnits: number, rand: () => number): ObstacleData {
  const difficulty = difficultyAt(distanceUnits);
  const roll = rand();
  let kind: ObstacleKind;
  if (roll < difficulty.derelictChance) {
    kind = "derelict";
  } else if (roll < difficulty.derelictChance + 0.22) {
    kind = "debris-panel";
  } else if (roll < difficulty.derelictChance + 0.38) {
    kind = "satellite";
  } else {
    kind = "asteroid";
  }

  const [minScale, maxScale] = KIND_SCALES[kind];
  const scale = randRange(rand, minScale, maxScale);
  const isDerelict = kind === "derelict";

  return {
    id: nextId++,
    kind,
    seed: Math.floor(rand() * 1_000_000),
    baseX: randRange(rand, -GAME_CONFIG.spawnX, GAME_CONFIG.spawnX),
    baseY: randRange(rand, -GAME_CONFIG.spawnY, GAME_CONFIG.spawnY),
    z: GAME_CONFIG.spawnZ - randRange(rand, 0, GAME_CONFIG.spawnSpreadZ),
    scale,
    radius: KIND_RADII[kind] * scale,
    rotationSpeed: randRange(rand, 0.15, isDerelict ? 0.35 : 0.9),
    driftAmplitude: isDerelict ? randRange(rand, 0, 0.4) : randRange(rand, 0.2, 1.4),
    driftFrequency: randRange(rand, 0.25, 0.8),
    driftPhase: randRange(rand, 0, Math.PI * 2),
    ownSpeed: randRange(rand, -1.5, isDerelict ? 1 : 4),
    passed: false,
    countedNearMiss: false,
  };
}

/** Convenience generator with its own seeded stream (used by the game loop). */
export function createObstacleGenerator(seed: number) {
  const rand = mulberry32(seed);
  return (distanceUnits: number): ObstacleData => generateObstacle(distanceUnits, rand);
}
