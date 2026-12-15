/** Shared types for the flight simulator. Pure data — no Three.js imports. */

export type GamePhase = "entry" | "playing" | "paused" | "gameover";

export type ObstacleKind = "asteroid" | "debris-panel" | "satellite" | "derelict";

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  /** W / S — forward / reverse thrust along the ship heading. */
  forward: boolean;
  reverse: boolean;
  /** A / D — yaw left / right (also lateral velocity). */
  yawLeft: boolean;
  yawRight: boolean;
  /** Arrow Up / Arrow Down — pitch up / down (rotation about X). */
  pitchUp: boolean;
  pitchDown: boolean;
  /** Q / E — roll left / right (rotation about Y). */
  rollLeft: boolean;
  rollRight: boolean;
  /** Space — boost (amplifies thrust). */
  boost: boolean;
}

export interface ObstacleData {
  id: number;
  kind: ObstacleKind;
  /** Deterministic seed for geometry variation (asteroid deformation etc.). */
  seed: number;
  /** Base spawn position; x/y drift around these values over time. */
  baseX: number;
  baseY: number;
  z: number;
  scale: number;
  /** Collision sphere radius at scale 1 (multiply by scale at spawn). */
  radius: number;
  rotationSpeed: number;
  /** Slow lateral wobble so obstacles do not all travel on rails. */
  driftAmplitude: number;
  driftFrequency: number;
  driftPhase: number;
  /** Extra closing speed beyond the shared world speed. */
  ownSpeed: number;
  /** True once the obstacle has passed the ship's z plane. */
  passed: boolean;
  /** True once a near-miss bonus has been awarded for this obstacle. */
  countedNearMiss: boolean;
}

export interface Telemetry {
  /** Distance travelled, in metres (display units). */
  distanceMetres: number;
  score: number;
  /** Current forward speed, metres per second (display units). */
  speedMetresPerSecond: number;
  /** 0–100. Drops to 0 on the fatal collision. */
  hullIntegrity: number;
  nearMisses: number;
}

export interface RunResult {
  score: number;
  distanceMetres: number;
  nearMisses: number;
}

/** Mutable refs shared between the React shell and the R3F scene. */
export interface SimSharedState {
  /** Smoothed forward world speed (units/sec); read by the environment. */
  worldSpeed: number;
  /** Ship position mirror, read by the camera and environment parallax. */
  shipX: number;
  shipY: number;
  shipZ: number;
  shipYaw: number;
  /** 0–1 engine thrust, read by the spacecraft model for flame scale. */
  thrust: number;
  /** 0–1 galaxy approach progress, read by the hero galaxy in the flight scene. */
  approach: number;
  /** 0–1 galaxy-entry pass-through progress. */
  entryProgress: number;
  /** 0–1 landing-gear deployment, read by the spacecraft model. */
  gear: number;
  /** Camera rig: spherical offset (distance/elevation) around the ship. */
  cameraDistance: number;
  cameraElevation: number;
  /** Camera orbit angle (radians) around the ship's heading. */
  cameraOrbitAngle: number;
  /** Free-look yaw applied on top of the follow camera. */
  cameraLookYaw: number;
}

export function createInputState(): InputState {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    forward: false,
    reverse: false,
    yawLeft: false,
    yawRight: false,
    pitchUp: false,
    pitchDown: false,
    rollLeft: false,
    rollRight: false,
    boost: false,
  };
}

export function createSharedState(): SimSharedState {
  return {
    worldSpeed: 0, shipX: 0, shipY: 0, shipZ: 0, shipYaw: 0, thrust: 0.3, approach: 0, entryProgress: 0, gear: 0,
    cameraDistance: 12, cameraElevation: 2.15, cameraOrbitAngle: 0, cameraLookYaw: 0,
  };
}
