"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GAME_CONFIG } from "@/lib/flight-simulator/game-config";
import { difficultyAt } from "@/lib/flight-simulator/game-state";
import { advanceObstacle, collidesWithShip, isNearMiss, obstaclePositionAt } from "@/lib/flight-simulator/collision";
import { createObstacleGenerator } from "@/lib/flight-simulator/obstacle-generator";
import { metresFor, scoreFor } from "@/lib/flight-simulator/scoring";
import {
  createSharedState,
  type InputState,
  type ObstacleData,
  type RunResult,
  type SimSharedState,
  type Telemetry,
} from "@/lib/flight-simulator/game-types";
import { GALAXY } from "@/lib/exploration/galaxy-data";
import type { GameMode } from "@/lib/exploration/types";
import { Spacecraft } from "./spacecraft";
import { HeroGalaxy, detectQualityTier } from "./galaxy";
import type { QualityTier } from "@/lib/exploration/galaxy-generator";
import { SpaceEnvironment } from "./space-environment";
import { FollowCamera } from "./follow-camera";
import { CameraLookController } from "./camera-controls";
import { Asteroid } from "./asteroid";
import { DebrisPanel, DerelictSpacecraft, SatelliteFragment } from "./space-debris";
import { makeGlowTexture } from "./procedural-textures";

interface SimRuntime {
  distance: number;
  nearMisses: number;
  time: number;
  spawnTimer: number;
  velocityX: number;
  velocityY: number;
  velocityZ: number;
  shipX: number;
  shipY: number;
  shipZ: number;
  telemetryTimer: number;
  crashed: boolean;
  /** Seconds accumulated in the current cinematic mode (approach/entry). */
  modeTime: number;
  reachSignalled: boolean;
  approachSignalled: boolean;
  entrySignalled: boolean;
  /** True once the hyperdrive-preparation phase has elapsed its duration. */
  prepSignalled: boolean;
  /** True once the hyperdrive transit phase has elapsed its duration. */
  warpSignalled: boolean;
}

/**
 * Mutable obstacle pool. Created by a factory (opaque to the React
 * immutability lint) because the simulation loop legitimately mutates these
 * plain data objects every frame; React only renders snapshots of the list.
 */
interface ObstaclePool {
  list: ObstacleData[];
  groups: Map<number, THREE.Group>;
  passedIds: Set<number>;
}

function createObstaclePool(): ObstaclePool {
  return { list: [], groups: new Map(), passedIds: new Set() };
}

function createRuntime(): SimRuntime {
  return {
    distance: 0,
    nearMisses: 0,
    time: 0,
    spawnTimer: 1.6,
    velocityX: 0,
    velocityY: 0,
    velocityZ: 0,
    shipX: 0,
    shipY: 0,
    shipZ: 0,
    telemetryTimer: 0,
    crashed: false,
    modeTime: 0,
    reachSignalled: false,
    approachSignalled: false,
    entrySignalled: false,
    prepSignalled: false,
    warpSignalled: false,
  };
}

/** Short-lived spark burst at the impact point, shown on game over. */
function ImpactBurst({ sharedRef }: { sharedRef: { readonly current: SimSharedState } }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const light = useRef<THREE.PointLight>(null);
  const age = useRef(0);
  const origin = useRef<[number, number, number] | null>(null);
  const velocitiesRef = useRef(new Float32Array(140 * 3));
  const glowTexture = useMemo(() => makeGlowTexture(), []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(140 * 3), 3));
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(140 * 3), 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      glowTexture.dispose();
    };
  }, [geometry, glowTexture]);

  useFrame((_, delta) => {
    if (!points.current) return;
    const velocities = velocitiesRef.current;
    // First frame: capture the impact point and seed the spray (randomness
    // lives here, in the frame loop, rather than during render).
    if (origin.current === null) {
      const o: [number, number, number] = [sharedRef.current.shipX, sharedRef.current.shipY, 0];
      origin.current = o;
      const colorAttr = points.current.geometry.getAttribute("color") as THREE.BufferAttribute;
      const colors = colorAttr.array as Float32Array;
      const palette = ["#ffd9a0", "#ff9a5c", "#8fe9ff", "#ffffff"].map((hex) => new THREE.Color(hex));
      const rand = () => Math.random() * 2 - 1;
      for (let i = 0; i < 140; i += 1) {
        const speed = 2 + Math.random() * 9;
        velocities[i * 3] = rand() * speed;
        velocities[i * 3 + 1] = rand() * speed;
        velocities[i * 3 + 2] = rand() * speed * 0.6 + 2;
        const c = palette[Math.floor(Math.random() * palette.length)]!;
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      colorAttr.needsUpdate = true;
      if (light.current) light.current.position.set(o[0], o[1], o[2]);
    }

    age.current += delta;
    const t = age.current;
    const o = origin.current;
    const attr = points.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i] = o[0] + velocities[i]! * t * (1 - t * 0.12);
      arr[i + 1] = o[1] + velocities[i + 1]! * t * (1 - t * 0.12);
      arr[i + 2] = o[2] + velocities[i + 2]! * t * (1 - t * 0.12);
    }
    attr.needsUpdate = true;
    if (material.current) material.current.opacity = Math.max(0, 1 - t / 1.4);
    if (light.current) light.current.intensity = Math.max(0, 90 * (1 - t / 0.8));
    points.current.visible = t < 1.5;
  });

  return (
    <>
      <points ref={points} geometry={geometry} frustumCulled={false}>
        <pointsMaterial
          ref={material}
          size={0.22}
          map={glowTexture}
          vertexColors
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <pointLight ref={light} color="#ffb27a" intensity={90} distance={30} />
    </>
  );
}

/**
 * Adaptive quality: rolling 4-second frame-time average; if it exceeds
 * ~28ms (below ~35fps) for a full window, step the galaxy tier down
 * (high → medium → low) and never back up, so there is no oscillation or
 * repeated geometry regeneration. Skipped while paused. Allocations: none
 * per frame (one ref accumulator).
 */
function AdaptiveQualityMonitor({
  tier,
  modeRef,
  onDowngrade,
}: {
  tier: QualityTier;
  modeRef: { readonly current: GameMode };
  onDowngrade: () => void;
}) {
  const acc = useRef({ frames: 0, time: 0 });
  useFrame((_, delta) => {
    if (modeRef.current === "paused") return;
    const a = acc.current;
    a.time += Math.min(delta, 0.1);
    a.frames += 1;
    if (a.time >= 4) {
      const avg = a.time / Math.max(a.frames, 1);
      a.time = 0;
      a.frames = 0;
      if (avg > 0.028 && tier !== "low") onDowngrade();
    }
  });
  return null;
}

interface SceneProps {
  mode: GameMode;
  modeRef: { current: GameMode };
  inputRef: { readonly current: InputState };
  /** Incremented by the shell on every flight (re)start; a change resets the run. */
  runId: number;
  onTelemetry: (telemetry: Telemetry) => void;
  onGameOver: (result: RunResult) => void;
  onReachGalaxy: () => void;
  onApproachComplete: () => void;
  onEntryComplete: () => void;
  onHyperdrivePreparationComplete: () => void;
  onHyperdriveComplete: () => void;
}

/**
 * The whole simulation lives in this one in-Canvas component (mirroring the
 * existing Void Breach scene pattern): it owns the ship, obstacle pool and
 * runtime refs, steps the simulation in useFrame, writes obstacle transforms
 * straight to Three.js groups, and only re-renders React when the obstacle
 * list itself changes (spawn / despawn / reset).
 */
function Scene({
  mode, modeRef, inputRef, runId, onTelemetry, onGameOver,
  onReachGalaxy, onApproachComplete, onEntryComplete,
  onHyperdrivePreparationComplete, onHyperdriveComplete,
}: SceneProps) {
  const shipRef = useRef<THREE.Group>(null);
  const poolRef = useRef<ObstaclePool>(createObstaclePool());
  const runtimeRef = useRef<SimRuntime>(createRuntime());
  const generatorRef = useRef(createObstacleGenerator(20261214));
  const sharedRef = useRef<SimSharedState>(createSharedState());
  const [obstaclesSnapshot, setObstaclesSnapshot] = useState<ObstacleData[]>([]);
  const [qualityTier, setQualityTier] = useState<QualityTier>(() => detectQualityTier());
  const downgradeQuality = useCallback(() => {
    setQualityTier((t) => (t === "high" ? "medium" : t === "medium" ? "low" : t));
  }, []);
  const onTelemetryRef = useRef(onTelemetry);
  const onGameOverRef = useRef(onGameOver);
  const onReachGalaxyRef = useRef(onReachGalaxy);
  const onApproachCompleteRef = useRef(onApproachComplete);
  const onEntryCompleteRef = useRef(onEntryComplete);
  const onHyperdrivePreparationCompleteRef = useRef(onHyperdrivePreparationComplete);
  const onHyperdriveCompleteRef = useRef(onHyperdriveComplete);
  const firstRun = useRef(true);
  const prevModeRef = useRef<GameMode>(mode);

  useEffect(() => {
    onTelemetryRef.current = onTelemetry;
    onGameOverRef.current = onGameOver;
    onReachGalaxyRef.current = onReachGalaxy;
    onApproachCompleteRef.current = onApproachComplete;
    onEntryCompleteRef.current = onEntryComplete;
    onHyperdrivePreparationCompleteRef.current = onHyperdrivePreparationComplete;
    onHyperdriveCompleteRef.current = onHyperdriveComplete;
  }, [onTelemetry, onGameOver, onReachGalaxy, onApproachComplete, onEntryComplete, onHyperdrivePreparationComplete, onHyperdriveComplete]);

  // Reset the cinematic clock whenever a new (non-paused) mode begins.
  useEffect(() => {
    if (mode !== "paused" && mode !== prevModeRef.current) {
      prevModeRef.current = mode;
      runtimeRef.current.modeTime = 0;
    }
  }, [mode]);

  const resetRun = useCallback(() => {
    const pool = poolRef.current;
    pool.list = [];
    pool.groups.clear();
    pool.passedIds.clear();
    runtimeRef.current = createRuntime();
    generatorRef.current = createObstacleGenerator((Math.random() * 1_000_000_000) | 0);
    const shared = sharedRef.current;
    shared.shipX = 0;
    shared.shipY = 0;
    shared.worldSpeed = 0;
    shared.approach = 0;
    shared.entryProgress = 0;
    shared.gear = 0;
    shared.cameraDistance = 12;
    shared.cameraElevation = 2.15;
    shared.cameraOrbitAngle = 0;
    shared.cameraLookYaw = 0;
    const ship = shipRef.current;
    if (ship) {
      ship.position.set(0, 0, 0);
      ship.rotation.set(0, 0, 0);
    }
    setObstaclesSnapshot([]);
  }, []);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return; // initial mount state is already a fresh runtime
    }
    resetRun();
  }, [runId, resetRun]);

  const registerRef = useCallback((id: number, group: THREE.Group | null) => {
    if (group) poolRef.current.groups.set(id, group);
    else poolRef.current.groups.delete(id);
  }, []);

  const syncObstaclesSnapshot = useCallback(() => {
    setObstaclesSnapshot([...poolRef.current.list]);
  }, []);

  useFrame((_, deltaRaw) => {
    const dt = Math.min(deltaRaw, 0.05);
    const currentPhase = modeRef.current;
    const sim = runtimeRef.current;
    const shared = sharedRef.current;
    const ship = shipRef.current;
    const pool = poolRef.current;
    const obstacles = pool.list;

    if (currentPhase === "paused" || currentPhase === "galaxy-map") {
      // The galaxy map overlay suspends the flight simulation while it is
      // open (the map is a navigation overlay, not a mode change).
      shared.thrust += (0.25 - shared.thrust) * Math.min(1, dt * 6);
      return;
    }

    sim.time += dt;
    const time = sim.time;

    // Forward world speed, shared with the environment for dust/parallax.
    const difficulty = difficultyAt(sim.distance);
    const targetSpeed =
      currentPhase === "flight"
        ? difficulty.worldSpeed
        : currentPhase === "briefing"
          ? GAME_CONFIG.entryWorldSpeed
          : currentPhase === "galaxy-approach"
            ? 52
            : currentPhase === "galaxy-entry"
              ? 95
              : currentPhase === "hyperdrive"
                ? 150
                : 0;
    shared.worldSpeed += (targetSpeed - shared.worldSpeed) * Math.min(1, dt * 1.6);

    // Ship movement and attitude.
    if (currentPhase === "flight" && ship) {
      const input = inputRef.current;
      // Full 3D controls: W/S forward/reverse, A/D yaw, ArrowUp/Down pitch,
      // Q/E roll, Space boost. Legacy left/right/up/down stay in sync for
      // the touch helm and older bindings.
      const boostScale = input.boost ? 1.6 : 1;
      const yawRate = (input.yawRight ? 1 : 0) - (input.yawLeft ? 1 : 0);
      const pitchRate = (input.pitchUp ? 1 : 0) - (input.pitchDown ? 1 : 0);
      const rollRate = (input.rollRight ? 1 : 0) - (input.rollLeft ? 1 : 0);
      const rotDamp = 1 - Math.exp(-8 * dt);
      // Yaw: rotate the ship around Y toward the yaw input.
      const yawTarget = ship.rotation.y + yawRate * 0.12;
      ship.rotation.y += (THREE.MathUtils.clamp(yawTarget - ship.rotation.y, -0.6, 0.6)) * rotDamp;
      // Pitch: rotation around X.
      const pitchTarget = ship.rotation.x + pitchRate * 0.12;
      ship.rotation.x += (THREE.MathUtils.clamp(pitchTarget - ship.rotation.x, -0.4, 0.4)) * rotDamp;
      // Roll: rotation around Z.
      const rollTarget = ship.rotation.z + rollRate * 0.12;
      ship.rotation.z += (THREE.MathUtils.clamp(rollTarget - ship.rotation.z, -0.5, 0.5)) * rotDamp;

      // Translation: lateral (left/right) plus forward/reverse along the
      // current heading (yaw), with vertical from up/down.
      const speed = GAME_CONFIG.shipSpeed * boostScale;
      const fwd = (input.forward ? 1 : 0) - (input.reverse ? 1 : 0);
      const lat = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const vertical = ((input.up ? 1 : 0) - (input.down ? 1 : 0));
      const sinA = Math.sin(ship.rotation.y);
      const cosA = Math.cos(ship.rotation.y);
      const targetVx =
        lat * speed +
        (fwd > 0 ? speed * cosA : fwd < 0 ? -speed * cosA : 0);
      const targetVy = vertical * speed;
      const targetVz =
        (fwd > 0 ? speed * sinA : fwd < 0 ? -speed * sinA : 0) +
        (lat * speed * 0.4);
      const accel = 1 - Math.exp(-GAME_CONFIG.shipAccelerationDamp * dt);
      sim.velocityX += (targetVx - sim.velocityX) * accel;
      sim.velocityY += (targetVy - sim.velocityY) * accel;
      sim.velocityZ += (targetVz - sim.velocityZ) * accel;
      sim.shipX = THREE.MathUtils.clamp(
        sim.shipX + sim.velocityX * dt,
        -GAME_CONFIG.bounds.x,
        GAME_CONFIG.bounds.x,
      );
      sim.shipY = THREE.MathUtils.clamp(
        sim.shipY + sim.velocityY * dt,
        -GAME_CONFIG.bounds.y,
        GAME_CONFIG.bounds.y,
      );
      sim.shipZ = THREE.MathUtils.clamp(
        sim.shipZ + sim.velocityZ * dt,
        -GAME_CONFIG.bounds.z,
        GAME_CONFIG.bounds.z,
      );
      ship.position.set(sim.shipX, sim.shipY, sim.shipZ);
      shared.shipYaw = ship.rotation.y;
      sim.distance += shared.worldSpeed * dt;
      shared.approach = THREE.MathUtils.clamp(sim.distance / GAME_CONFIG.galaxyReachDistance, 0, 1);
      shared.thrust +=
        (0.85 + (shared.worldSpeed / GAME_CONFIG.maxWorldSpeed) * 0.35 - shared.thrust) *
        Math.min(1, dt * 3);
      if (sim.distance >= GAME_CONFIG.galaxyReachDistance && !sim.reachSignalled) {
        sim.reachSignalled = true;
        onReachGalaxyRef.current();
      }
    } else if (currentPhase === "galaxy-approach" && ship) {
      sim.modeTime += dt;
      const progress = Math.min(1, sim.modeTime / GAME_CONFIG.galaxyApproachDuration);
      shared.approach += (1 - shared.approach) * Math.min(1, dt * 2);
      shared.entryProgress = 0.3 * progress;
      shared.thrust += (1.15 - shared.thrust) * Math.min(1, dt * 3);
      // Autopilot centres the ship with a gentle sway as the galaxy grows.
      const damp = 1 - Math.exp(-2.2 * dt);
      sim.shipX += (Math.sin(time * 0.5) * 0.8 - sim.shipX) * damp;
      sim.shipY += (Math.sin(time * 0.8) * 0.4 - sim.shipY) * damp;
      ship.position.set(sim.shipX, sim.shipY, 0);
      ship.rotation.y += (Math.sin(time * 0.4) * 0.12 - ship.rotation.y) * damp;
      ship.rotation.z += (Math.sin(time * 0.6) * 0.06 - ship.rotation.z) * damp;
      ship.rotation.x *= 0.92;
      if (progress >= 1 && !sim.approachSignalled) {
        sim.approachSignalled = true;
        onApproachCompleteRef.current();
      }
    } else if (currentPhase === "galaxy-entry" && ship) {
      sim.modeTime += dt;
      const progress = Math.min(1, sim.modeTime / GAME_CONFIG.galaxyEntryDuration);
      shared.entryProgress = 0.3 + 0.7 * progress;
      shared.thrust += (1.3 - shared.thrust) * Math.min(1, dt * 3);
      const damp = 1 - Math.exp(-2.2 * dt);
      sim.shipX += (0 - sim.shipX) * damp;
      sim.shipY += (0 - sim.shipY) * damp;
      ship.position.set(sim.shipX, sim.shipY, 0);
      ship.rotation.y *= 0.94;
      ship.rotation.z *= 0.94;
      ship.rotation.x *= 0.94;
      if (progress >= 1 && !sim.entrySignalled) {
        sim.entrySignalled = true;
        onEntryCompleteRef.current();
      }
    } else if (currentPhase === "hyperdrive-preparation" && ship) {
      // Hyperdrive preparation: engines charge, route is calculated and
      // navigation locks on; the ship holds position while the galaxy grows.
      sim.modeTime += dt;
      shared.thrust += (1.15 - shared.thrust) * Math.min(1, dt * 3);
      shared.approach += (1 - shared.approach) * Math.min(1, dt * 2);
      const damp = 1 - Math.exp(-2.2 * dt);
      sim.shipX += (Math.sin(time * 0.5) * 0.8 - sim.shipX) * damp;
      sim.shipY += (Math.sin(time * 0.8) * 0.4 - sim.shipY) * damp;
      ship.position.set(sim.shipX, sim.shipY, 0);
      ship.rotation.y += (Math.sin(time * 0.4) * 0.12 - ship.rotation.y) * damp;
      ship.rotation.z += (Math.sin(time * 0.6) * 0.06 - ship.rotation.z) * damp;
      ship.rotation.x *= 0.92;
      if (sim.modeTime >= GAME_CONFIG.hyperdrivePreparationDuration && !sim.prepSignalled) {
        sim.prepSignalled = true;
        onHyperdrivePreparationCompleteRef.current();
      }
    } else if (currentPhase === "hyperdrive" && ship) {
      // Hyperdrive transit: the ship accelerates through the dimensional
      // tunnel; the shared entry progress drives star streaks / warp feel.
      sim.modeTime += dt;
      const warpT = Math.min(1, sim.modeTime / GAME_CONFIG.hyperdriveDuration);
      shared.entryProgress = THREE.MathUtils.lerp(shared.entryProgress, warpT, Math.min(1, dt * 3));
      shared.thrust += (1.3 - shared.thrust) * Math.min(1, dt * 3);
      // Accelerate toward the destination (galaxy centre) so the ship
      // visibly travels while the tunnel effect is active.
      const damp = 1 - Math.exp(-2.2 * dt);
      sim.shipX += (-sim.shipX) * damp;
      sim.shipY += (-sim.shipY) * damp;
      ship.position.set(sim.shipX, sim.shipY, 0);
      if (sim.modeTime >= GAME_CONFIG.hyperdriveDuration && !sim.warpSignalled) {
        sim.warpSignalled = true;
        onHyperdriveCompleteRef.current();
      }
    } else if (currentPhase === "briefing" && ship) {
      const targetX = Math.sin(time * 0.35) * 0.7;
      const targetY = Math.sin(time * 0.8) * 0.25;
      const damp = 1 - Math.exp(-2.5 * dt);
      sim.shipX += (targetX - sim.shipX) * damp;
      sim.shipY += (targetY - sim.shipY) * damp;
      ship.position.set(sim.shipX, sim.shipY, 0);
      ship.rotation.y = Math.sin(time * 0.3) * 0.35;
      ship.rotation.z = Math.sin(time * 0.5) * 0.05;
      ship.rotation.x *= 0.95;
      shared.approach = 0.04; // GAL-001 is a distant speck on the briefing screen.
      shared.thrust += (0.35 - shared.thrust) * Math.min(1, dt * 3);
    } else if (currentPhase === "gameover" && ship) {
      // The wreck tumbles slowly while the world coasts to a stop.
      ship.rotation.z += dt * 0.9;
      ship.rotation.x += dt * 0.45;
      sim.shipY = Math.max(-1.6, sim.shipY - dt * 0.35);
      ship.position.set(sim.shipX, sim.shipY, 0);
      shared.thrust += (0.05 - shared.thrust) * Math.min(1, dt * 4);
    }

    shared.shipX = sim.shipX;
    shared.shipY = sim.shipY;
    shared.shipZ = sim.shipZ;

    // Spawning.
    if (currentPhase === "flight" && !sim.crashed) {
      sim.spawnTimer -= dt;
      if (sim.spawnTimer <= 0 && obstacles.length < difficulty.maxObstacles) {
        obstacles.push(generatorRef.current(sim.distance));
        syncObstaclesSnapshot();
        sim.spawnTimer = difficulty.spawnInterval * (0.8 + Math.random() * 0.45);
      } else if (sim.spawnTimer <= 0) {
        sim.spawnTimer = 0.25;
      }
    }

    // Obstacle streaming, near-miss and collision (analytic, no allocations).
    let removedAny = false;
    for (const obstacle of obstacles) {
      advanceObstacle(obstacle, (shared.worldSpeed + obstacle.ownSpeed) * dt);
      const group = pool.groups.get(obstacle.id);
      if (group) {
        const p = obstaclePositionAt(obstacle, time);
        group.position.set(p.x, p.y, p.z);
        group.rotation.x += obstacle.rotationSpeed * dt;
        group.rotation.y += obstacle.rotationSpeed * 0.7 * dt;
        group.rotation.z += obstacle.rotationSpeed * 0.43 * dt;
      }

      if (currentPhase === "flight" && !sim.crashed) {
        if (collidesWithShip(sim.shipX, sim.shipY, obstacle, time)) {
          sim.crashed = true;
          onGameOverRef.current({
            score: scoreFor(sim.distance, sim.nearMisses),
            distanceMetres: metresFor(sim.distance),
            nearMisses: sim.nearMisses,
          });
        } else if (!pool.passedIds.has(obstacle.id) && obstacle.z >= 0) {
          pool.passedIds.add(obstacle.id);
          if (isNearMiss(sim.shipX, sim.shipY, obstacle, time)) {
            sim.nearMisses += 1;
          }
        }
      }

      if (obstacle.z > GAME_CONFIG.despawnZ) removedAny = true;
    }
    if (removedAny) {
      pool.list = obstacles.filter((o) => o.z <= GAME_CONFIG.despawnZ);
      syncObstaclesSnapshot();
    }

    // Throttled telemetry for the HUD.
    if (currentPhase === "flight") {
      sim.telemetryTimer -= dt;
      if (sim.telemetryTimer <= 0) {
        sim.telemetryTimer = GAME_CONFIG.telemetryInterval;
        onTelemetryRef.current({
          distanceMetres: metresFor(sim.distance),
          score: scoreFor(sim.distance, sim.nearMisses),
          speedMetresPerSecond: Math.round(shared.worldSpeed * GAME_CONFIG.metresPerUnit),
          hullIntegrity: 100,
          nearMisses: sim.nearMisses,
        });
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight position={[6, 9, 5]} intensity={2.4} color="#f2ead8" />
      <directionalLight position={[-7, -3, -6]} intensity={0.85} color="#7fb6d9" />
      <pointLight position={[-24, 10, -55]} intensity={700} distance={0} decay={2} color="#8b5cf6" />

      <AdaptiveQualityMonitor tier={qualityTier} modeRef={modeRef} onDowngrade={downgradeQuality} />
      <Suspense fallback={null}>
        <SpaceEnvironment sharedRef={sharedRef} modeRef={modeRef} tier={qualityTier} />
        <HeroGalaxy
          sharedRef={sharedRef}
          rimTint={GALAXY.rimTint}
          morphology={GALAXY.morphology}
          modeRef={modeRef}
          tier={qualityTier}
          markerCount={GALAXY.starSystemIds.length}
        />
        <Spacecraft groupRef={shipRef} sharedRef={sharedRef} />
        {obstaclesSnapshot.map((obstacle) => {
          switch (obstacle.kind) {
            case "asteroid":
              return <Asteroid key={obstacle.id} data={obstacle} registerRef={registerRef} />;
            case "debris-panel":
              return <DebrisPanel key={obstacle.id} data={obstacle} registerRef={registerRef} />;
            case "satellite":
              return <SatelliteFragment key={obstacle.id} data={obstacle} registerRef={registerRef} />;
            case "derelict":
              return <DerelictSpacecraft key={obstacle.id} data={obstacle} registerRef={registerRef} />;
          }
        })}
        {mode === "gameover" ? <ImpactBurst sharedRef={sharedRef} /> : null}
      </Suspense>

      <FollowCamera sharedRef={sharedRef} modeRef={modeRef} />
      <CameraLookController sharedRef={sharedRef} modeRef={modeRef} />
    </>
  );
}

export interface GameCanvasProps {
  mode: GameMode;
  modeRef: { current: GameMode };
  inputRef: { readonly current: InputState };
  /** Increment to reset the flight run (restart). */
  runId: number;
  onTelemetry: (telemetry: Telemetry) => void;
  onGameOver: (result: RunResult) => void;
  onReachGalaxy: () => void;
  onApproachComplete: () => void;
  onEntryComplete: () => void;
  onHyperdrivePreparationComplete: () => void;
  onHyperdriveComplete: () => void;
}

export function GameCanvas({
  mode, modeRef, inputRef, runId, onTelemetry, onGameOver,
  onReachGalaxy, onApproachComplete, onEntryComplete,
  onHyperdrivePreparationComplete, onHyperdriveComplete,
}: GameCanvasProps) {
  return (
    <Canvas
      camera={{ position: [0, 2, 13], fov: 55, near: 0.1, far: 900 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={(state) => {
        state.gl.toneMappingExposure = 1.12;
      }}
      aria-hidden="true"
    >
      <Scene
        mode={mode}
        modeRef={modeRef}
        inputRef={inputRef}
        runId={runId}
        onTelemetry={onTelemetry}
        onGameOver={onGameOver}
        onReachGalaxy={onReachGalaxy}
        onApproachComplete={onApproachComplete}
        onEntryComplete={onEntryComplete}
        onHyperdrivePreparationComplete={onHyperdrivePreparationComplete}
        onHyperdriveComplete={onHyperdriveComplete}
      />
    </Canvas>
  );
}
