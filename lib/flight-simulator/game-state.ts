import { GAME_CONFIG } from "./game-config";

/**
 * Pure difficulty curve. Everything is a function of distance travelled
 * (in world units) so the ramp is smooth, slow, and impossible to spike.
 */
export interface Difficulty {
  worldSpeed: number;
  spawnInterval: number;
  maxObstacles: number;
  derelictChance: number;
}

export function difficultyAt(distanceUnits: number): Difficulty {
  const d = Math.max(0, distanceUnits);
  return {
    worldSpeed: Math.min(
      GAME_CONFIG.maxWorldSpeed,
      GAME_CONFIG.baseWorldSpeed + d * GAME_CONFIG.worldSpeedPerMetre,
    ),
    spawnInterval: Math.max(
      GAME_CONFIG.minSpawnInterval,
      GAME_CONFIG.baseSpawnInterval - d * GAME_CONFIG.spawnIntervalPerMetre,
    ),
    maxObstacles: Math.min(
      GAME_CONFIG.maxObstaclesCap,
      GAME_CONFIG.baseMaxObstacles + Math.floor(d * GAME_CONFIG.obstaclesPerMetre),
    ),
    derelictChance: d > GAME_CONFIG.derelictMinDistance ? GAME_CONFIG.derelictChance : 0,
  };
}

/** Seeded PRNG (mulberry32) so obstacle generation is reproducible per seed. */
export function mulberry32(seed: number): () => number {
  let value = seed | 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randRange(rand: () => number, min: number, max: number): number {
  return min + rand() * (max - min);
}
