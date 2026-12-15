import type { Anomaly, Planet, Station } from "./types";

/**
 * Compressed-scale orbital kinematics for the system view. Distances are
 * game units (star at origin); angles advance at each planet's orbitSpeed.
 * The same functions drive both the rendered positions and the camera focus
 * rig, so what is clicked is exactly what the camera tracks.
 */
export function planetAngleAt(planet: Planet, time: number): number {
  return planet.angleOffset + time * planet.orbitSpeed;
}

export function planetPositionAt(
  planet: Planet,
  time: number,
  inclination: number,
): [number, number, number] {
  const angle = planetAngleAt(planet, time);
  const x = Math.cos(angle) * planet.orbitRadius;
  const z = Math.sin(angle) * planet.orbitRadius;
  // Tilt the orbital plane around the X axis.
  const y = -z * Math.sin(inclination);
  const tiltedZ = z * Math.cos(inclination);
  return [x, y, tiltedZ];
}

function tilted(x: number, z: number, inclination: number): [number, number, number] {
  return [x, -z * Math.sin(inclination), z * Math.cos(inclination)];
}

/** Stations ride slow circular orbits; speed falls off with radius. */
export function stationPositionAt(station: Station, time: number, inclination: number): [number, number, number] {
  const angle = station.angleOffset + time * (0.55 / station.orbitRadius);
  return tilted(Math.cos(angle) * station.orbitRadius, Math.sin(angle) * station.orbitRadius, inclination);
}

export function anomalyPositionAt(anomaly: Anomaly, time: number, inclination: number): [number, number, number] {
  const angle = anomaly.angleOffset + time * (0.5 / anomaly.orbitRadius);
  return tilted(Math.cos(angle) * anomaly.orbitRadius, Math.sin(angle) * anomaly.orbitRadius, inclination);
}
