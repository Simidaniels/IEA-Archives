import { GAME_CONFIG } from "./game-config";
import type { ObstacleData } from "./game-types";

/**
 * Lightweight sphere-vs-sphere collision.
 * The ship sphere is slightly smaller than the hull and obstacle spheres are
 * scaled to 82% of their visual extent, so grazes read as near misses rather
 * than unfair hits. Positions are analytic (base + drift), never read back
 * from Three.js objects, which keeps the test allocation-free.
 */
/** Advances an obstacle along its stream axis. Kept out of the component so
 * the simulation loop mutates pool data through a plain helper. */
export function advanceObstacle(obstacle: ObstacleData, distance: number): void {
  obstacle.z += distance;
}

export function obstaclePositionAt(
  obstacle: ObstacleData,
  time: number,
): { x: number; y: number; z: number } {
  return {
    x: obstacle.baseX + Math.sin(time * obstacle.driftFrequency + obstacle.driftPhase) * obstacle.driftAmplitude,
    y: obstacle.baseY + Math.cos(time * obstacle.driftFrequency * 0.83 + obstacle.driftPhase) * obstacle.driftAmplitude * 0.7,
    z: obstacle.z,
  };
}

export function collidesWithShip(
  shipX: number,
  shipY: number,
  obstacle: ObstacleData,
  time: number,
): boolean {
  const p = obstaclePositionAt(obstacle, time);
  const dz = p.z;
  // Broad phase: only test the full sphere test near the ship's z plane.
  if (dz > obstacle.radius + 3 || dz < -(obstacle.radius + 3)) return false;
  const dx = p.x - shipX;
  const dy = p.y - shipY;
  const hitDistance = obstacle.radius * 0.82 + GAME_CONFIG.shipCollisionRadius * 0.85;
  const distSq = dx * dx + dy * dy + dz * dz;
  return distSq < hitDistance * hitDistance;
}

/** True when an obstacle passed the ship closely but did not collide. */
export function isNearMiss(
  shipX: number,
  shipY: number,
  obstacle: ObstacleData,
  time: number,
): boolean {
  const p = obstaclePositionAt(obstacle, time);
  const dx = p.x - shipX;
  const dy = p.y - shipY;
  const lateral = Math.sqrt(dx * dx + dy * dy);
  const limit = obstacle.radius * 0.82 + GAME_CONFIG.shipCollisionRadius + GAME_CONFIG.nearMissMargin;
  return lateral < limit;
}
