"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { mulberry32 } from "@/lib/flight-simulator/game-state";
import { createSharedState, type SimSharedState } from "@/lib/flight-simulator/game-types";
import type { GameMode, Planet } from "@/lib/exploration/types";
import { Spacecraft } from "./spacecraft";
import { SphereBody } from "./planet-mesh";
import { makeGlowTexture, makeGroundTexture } from "./procedural-textures";

/**
 * Planetary sequence: approach → orbit → descent → landing → surface
 * (and ascent back to orbit). One continuous scene graph: the planet is a
 * single large sphere whose centre travels from deep ahead of the ship to
 * directly beneath the landing site, so scale/lighting never pop between
 * modes. Timelines are driven by a single clock ref that freezes on pause.
 */

export interface PlanetaryTelemetry {
  /** Metres to the surface / destination (display units). */
  distanceMetres: number;
  velocityMetresPerSecond: number;
  altitudeMetres: number;
}

const PLANET_RADIUS = 90;
const SITE = new THREE.Vector3(0, 0, -18); // xz of the landing site; y computed below
const CENTER_FINAL = new THREE.Vector3(0, -104, -18);
const GEAR_EXTENT = 3.1;
const SURFACE_Y = CENTER_FINAL.y + PLANET_RADIUS; // -14 at the site zenith
const TOUCH_Y = SURFACE_Y + GEAR_EXTENT + 0.04;
const APPROACH_DURATION = 9;
const DESCENT_DURATION = 20;
const ASCENT_DURATION = 11;
const ORBIT_RADIUS = PLANET_RADIUS + 24;
/** Orbit angle where the ship sits on the far side of the pole — visible from the orbit shot and continuous with ascent. */
const ORBIT_START = -Math.PI / 2;

function surfaceYAt(x: number, z: number): number {
  const dx = x - CENTER_FINAL.x;
  const dz = z - CENTER_FINAL.z;
  const inside = Math.max(0, PLANET_RADIUS * PLANET_RADIUS - dx * dx - dz * dz);
  return CENTER_FINAL.y + Math.sqrt(inside);
}

function smooth(value: number): number {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function segment(t: number, start: number, end: number): number {
  return smooth((t - start) / (end - start));
}

function angleLerp(from: number, to: number, t: number): number {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return from + delta * t;
}

interface SequenceRefs {
  clock: { current: number };
  approachSignalled: { current: boolean };
  touchdownSignalled: { current: boolean };
  ascentSignalled: { current: boolean };
}

function BigPlanet({
  planet,
  centerRef,
  position,
}: {
  planet: Planet;
  centerRef: { current: THREE.Vector3 };
  position: [number, number, number];
}) {
  const group = useRef<THREE.Group>(null);
  const ground = useMemo(
    () => (planet.landingAvailable ? makeGroundTexture(planet.visualProperties.baseColor, planet.visualProperties.accentColor, planet.visualProperties.seed) : null),
    [planet],
  );
  useEffect(() => {
    return () => {
      ground?.dispose();
    };
  }, [ground]);
  useFrame((_, delta) => {
    if (group.current) {
      group.current.position.copy(centerRef.current);
      group.current.rotation.y += delta * 0.004;
    }
  });
  return (
    <group ref={group} position={position}>
      <SphereBody visual={planet.visualProperties} radius={PLANET_RADIUS} />
      {ground ? (
        <mesh scale={1.004}>
          <sphereGeometry args={[PLANET_RADIUS, 48, 32]} />
          <meshStandardMaterial map={ground} transparent opacity={0.38} roughness={1} metalness={0} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
}

function TerrainDressing({ planet, mode }: { planet: Planet; mode: GameMode }) {
  const rocks = useRef<THREE.InstancedMesh>(null);
  const rockData = useMemo(() => {
    const rand = mulberry32(planet.visualProperties.seed * 3 + 11);
    return Array.from({ length: 130 }, () => {
      const angle = rand() * Math.PI * 2;
      const dist = 6 + rand() * 44;
      return { x: SITE.x + Math.cos(angle) * dist, z: SITE.z + Math.sin(angle) * dist, scale: 0.25 + rand() * 1.5, rot: rand() * Math.PI * 2 };
    });
  }, [planet]);
  const mountains = useMemo(() => {
    const rand = mulberry32(planet.visualProperties.seed * 7 + 5);
    return Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2 + rand() * 0.4 + Math.PI * 0.75;
      const dist = 64 + rand() * 16;
      return { x: SITE.x + Math.cos(angle) * dist, z: SITE.z + Math.sin(angle) * dist, height: 7 + rand() * 9, radius: 6 + rand() * 7 };
    });
  }, [planet]);

  useEffect(() => {
    const instanced = rocks.current;
    if (!instanced) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rockData.length; i += 1) {
      const rock = rockData[i]!;
      dummy.position.set(rock.x, surfaceYAt(rock.x, rock.z) + rock.scale * 0.25, rock.z);
      dummy.rotation.set(rock.rot, rock.rot * 1.7, 0);
      dummy.scale.set(rock.scale, rock.scale * 0.72, rock.scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  }, [rockData]);

  if (mode === "planetary-approach" || mode === "orbit") return null;

  const rockColor = new THREE.Color(planet.visualProperties.accentColor).multiplyScalar(0.8);
  return (
    <group>
      {mountains.map((m, i) => (
        <mesh key={i} position={[m.x, surfaceYAt(m.x, m.z) + m.height * 0.32, m.z]} castShadow receiveShadow>
          <coneGeometry args={[m.radius, m.height, 7]} />
          <meshStandardMaterial color={rockColor} roughness={1} flatShading />
        </mesh>
      ))}
      <instancedMesh ref={rocks} args={[undefined as unknown as THREE.BufferGeometry, undefined as unknown as THREE.Material, rockData.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={rockColor} roughness={1} flatShading />
      </instancedMesh>
      {/* landing pad */}
      <group position={[SITE.x, SURFACE_Y + 0.05, SITE.z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[4.4, 40]} />
          <meshStandardMaterial color="#232a35" roughness={0.85} metalness={0.3} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[3.3, 3.55, 40]} />
          <meshBasicMaterial color="#4de8ff" transparent opacity={0.75} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          return (
            <mesh key={i} position={[Math.cos(a) * 4.1, 0.1, Math.sin(a) * 4.1]}>
              <sphereGeometry args={[0.09, 10, 8]} />
              <meshStandardMaterial color="#062a33" emissive="#4de8ff" emissiveIntensity={1.8} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function AtmosphereStreaks({
  planet,
  opacityRef,
}: {
  planet: Planet;
  opacityRef: { current: number };
}) {
  const points = useRef<THREE.Points>(null);
  const glow = useMemo(() => makeGlowTexture(), []);
  const geometry = useMemo(() => {
    const rand = mulberry32(4242);
    const positions = new Float32Array(180 * 3);
    for (let i = 0; i < 180; i += 1) {
      positions[i * 3] = SITE.x + (rand() - 0.5) * 26;
      positions[i * 3 + 1] = SURFACE_Y + rand() * 34;
      positions[i * 3 + 2] = SITE.z + (rand() - 0.5) * 26;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);
  useEffect(() => {
    return () => {
      geometry.dispose();
      glow.dispose();
    };
  }, [geometry, glow]);
  useFrame((_, delta) => {
    const obj = points.current;
    if (!obj) return;
    const attr = obj.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 1; i < arr.length; i += 3) {
      arr[i] = arr[i]! + delta * 26;
      if (arr[i]! > SURFACE_Y + 34) arr[i] = SURFACE_Y + 1;
    }
    attr.needsUpdate = true;
    const mat = obj.material as THREE.PointsMaterial;
    mat.opacity = opacityRef.current * 0.55;
    obj.visible = opacityRef.current > 0.02;
  });
  if (planet.visualProperties.atmosphereColor === null) return null;
  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial size={0.32} map={glow} color={planet.visualProperties.atmosphereColor} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function TouchdownDust({ color }: { color: string }) {
  const points = useRef<THREE.Points>(null);
  const age = useRef(0);
  const glow = useMemo(() => makeGlowTexture(), []);
  const geometry = useMemo(() => {
    const rand = mulberry32(99);
    const positions = new Float32Array(110 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.userData["velocities"] = Array.from({ length: 110 }, () => {
      const angle = rand() * Math.PI * 2;
      const speed = 1.5 + rand() * 5;
      return [Math.cos(angle) * speed, 0.4 + rand() * 1.2, Math.sin(angle) * speed] as [number, number, number];
    });
    return geo;
  }, []);
  useEffect(() => {
    return () => {
      geometry.dispose();
      glow.dispose();
    };
  }, [geometry, glow]);
  useFrame((_, delta) => {
    const obj = points.current;
    if (!obj) return;
    age.current += delta;
    const t = age.current;
    const velocities = obj.geometry.userData["velocities"] as Array<[number, number, number]>;
    const attr = obj.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0, p = 0; i < 110; i += 1, p += 3) {
      const v = velocities[i]!;
      arr[p] = SITE.x + v[0] * t * (1 - t * 0.25);
      arr[p + 1] = SURFACE_Y + 0.25 + v[1] * t - t * t * 0.5;
      arr[p + 2] = SITE.z + v[2] * t * (1 - t * 0.25);
    }
    attr.needsUpdate = true;
    (obj.material as THREE.PointsMaterial).opacity = Math.max(0, 0.75 * (1 - t / 2.2));
    obj.visible = t < 2.3;
  });
  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial size={0.4} map={glow} color={color} transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

interface PlanetarySceneProps {
  planet: Planet;
  starColor: string;
  mode: GameMode;
  modeRef: { readonly current: GameMode };
  direction: "descend" | "ascend";
  runId: number;
  skipToken: number;
  surfaceView: "ship" | "surroundings";
  cameraResetToken: number;
  onTelemetry: (telemetry: PlanetaryTelemetry) => void;
  onApproachComplete: () => void;
  onTouchdown: () => void;
  onAscentComplete: () => void;
}

function Scene({
  planet,
  starColor,
  mode,
  modeRef,
  direction,
  runId,
  skipToken,
  surfaceView,
  cameraResetToken,
  onTelemetry,
  onApproachComplete,
  onTouchdown,
  onAscentComplete,
}: PlanetarySceneProps) {
  const shipRef = useRef<THREE.Group>(null);
  const sharedRef = useRef<SimSharedState>(createSharedState());
  const centerRef = useRef(new THREE.Vector3(0, -60, -340));
  const seq = useRef<SequenceRefs>({
    clock: { current: 0 },
    approachSignalled: { current: false },
    touchdownSignalled: { current: false },
    ascentSignalled: { current: false },
  });
  const orbitAngle = useRef(ORBIT_START);
  const descentStart = useRef<{ pos: THREE.Vector3; yaw: number; roll: number } | null>(null);
  const telemetryTimer = useRef(0);
  const lastAltitude = useRef(0);
  const streakOpacity = useRef(0);
  const prevMode = useRef<GameMode>(mode);
  const prevSkip = useRef(skipToken);
  const prevRun = useRef(runId);
  const callbacks = useRef({ onTelemetry, onApproachComplete, onTouchdown, onAscentComplete });
  useEffect(() => {
    callbacks.current = { onTelemetry, onApproachComplete, onTouchdown, onAscentComplete };
  }, [onTelemetry, onApproachComplete, onTouchdown, onAscentComplete]);

  // Reset sequence clocks when the (non-paused) mode or direction changes.
  useEffect(() => {
    if (mode !== "paused" && mode !== prevMode.current) {
      // Returning from ascent: resume the orbit exactly where the ascent ended.
      if (mode === "orbit" && prevMode.current === "descent") orbitAngle.current = ORBIT_START;
      if (mode === "descent" && direction === "descend") descentStart.current = null;
      prevMode.current = mode;
      seq.current.clock.current = 0;
      seq.current.approachSignalled.current = false;
      seq.current.touchdownSignalled.current = false;
      seq.current.ascentSignalled.current = false;
    }
  }, [mode, direction]);

  useEffect(() => {
    if (runId !== prevRun.current) {
      prevRun.current = runId;
      seq.current.clock.current = 0;
      seq.current.touchdownSignalled.current = false;
      seq.current.ascentSignalled.current = false;
      if (shipRef.current) {
        shipRef.current.rotation.set(0, 0, 0);
        shipRef.current.position.set(0, 0, 0);
      }
    }
  }, [runId]);

  useEffect(() => {
    if (skipToken !== prevSkip.current) {
      prevSkip.current = skipToken;
      const current = modeRef.current;
      if (current === "planetary-approach") seq.current.clock.current = APPROACH_DURATION * 0.85;
      if (current === "descent" && direction === "descend") seq.current.clock.current = DESCENT_DURATION * 0.84;
      if (current === "descent" && direction === "ascend") seq.current.clock.current = ASCENT_DURATION * 0.85;
    }
  }, [skipToken, modeRef, direction]);

  // Ship casts real shadows on the surface.
  useEffect(() => {
    shipRef.current?.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        const material = mesh.material as THREE.Material;
        mesh.castShadow = !material.transparent;
      }
    });
  }, []);

  const scratchPos = useRef(new THREE.Vector3());
  const scratchCam = useRef(new THREE.Vector3());
  const scratchLook = useRef(new THREE.Vector3(0, 0, -10));

  const orbitShipPosition = (angle: number, out: THREE.Vector3): THREE.Vector3 => {
    return out.set(
      CENTER_FINAL.x + Math.cos(angle) * ORBIT_RADIUS,
      CENTER_FINAL.y + ORBIT_RADIUS + Math.sin(angle * 2) * 1.5,
      CENTER_FINAL.z + Math.sin(angle) * ORBIT_RADIUS,
    );
  };

  useFrame((state, deltaRaw) => {
    const delta = Math.min(deltaRaw, 0.05);
    const currentMode = modeRef.current;
    const paused = currentMode === "paused";
    const ship = shipRef.current;
    const shared = sharedRef.current;
    const clock = seq.current.clock;

    if (!paused) {
      if (
        currentMode === "planetary-approach" ||
        currentMode === "descent" ||
        currentMode === "landing"
      ) {
        clock.current += delta;
      }
    }

    const lookPoint = scratchLook.current;
    const camPos = scratchCam.current;

    // --- planet centre journey ---
    if (currentMode === "planetary-approach") {
      const t = smooth(clock.current / APPROACH_DURATION);
      centerRef.current.lerpVectors(new THREE.Vector3(0, -58, -350), CENTER_FINAL, t);
      if (ship) {
        const time = state.clock.elapsedTime;
        ship.position.set(Math.sin(time * 0.6) * 0.5, Math.sin(time * 0.9) * 0.3, 0);
        ship.rotation.set(-0.1, 0, Math.sin(time * 0.5) * 0.04);
        shared.shipYaw = 0;
      }
      shared.thrust += (1.1 - shared.thrust) * Math.min(1, delta * 3);
      shared.gear = 0;
      streakOpacity.current = 0;
      // Camera: close chase behind the ship, planet ahead.
      camPos.set(ship ? ship.position.x * 0.8 : 0, 2.2, 10.5);
      state.camera.position.lerp(camPos, 1 - Math.exp(-3 * delta));
      lookPoint.set(0, -2, -40);
      state.camera.lookAt(lookPoint);
      if (clock.current >= APPROACH_DURATION && !seq.current.approachSignalled.current) {
        seq.current.approachSignalled.current = true;
        callbacks.current.onApproachComplete();
      }
      pushTelemetry(state, planet, currentMode, shared, centerRef.current, seq.current, callbacks, telemetryTimer, lastAltitude, ship?.position);
      return;
    }

    // From orbit onwards the centre is final.
    centerRef.current.copy(CENTER_FINAL);

    if (currentMode === "orbit") {
      if (!paused) orbitAngle.current += delta * 0.045;
      const angle = orbitAngle.current;
      const pos = orbitShipPosition(angle, scratchPos.current);
      if (ship) {
        ship.position.copy(pos);
        ship.rotation.set(0, Math.PI - angle, 0.32);
        shared.shipX = pos.x; shared.shipY = pos.y; shared.shipZ = pos.z; shared.shipYaw = Math.PI - angle;
      }
      shared.thrust += (0.55 - shared.thrust) * Math.min(1, delta * 3);
      shared.gear = 0;
      streakOpacity.current = 0;
      // Cinematic orbit shot: planet + ship in frame.
      camPos.set(15 + Math.sin(state.clock.elapsedTime * 0.05) * 3, 9, 31);
      state.camera.position.lerp(camPos, 1 - Math.exp(-1.5 * delta));
      lookPoint.copy(pos).lerp(new THREE.Vector3(SITE.x, SURFACE_Y + 2, SITE.z), 0.45);
      state.camera.lookAt(lookPoint);
      pushTelemetry(state, planet, currentMode, shared, centerRef.current, seq.current, callbacks, telemetryTimer, lastAltitude, pos);
      return;
    }

    if (currentMode === "descent") {
      const descending = direction === "descend";
      const duration = descending ? DESCENT_DURATION : ASCENT_DURATION;
      const t = Math.min(1, clock.current / duration);
      // Descent begins exactly where the orbit left the ship (pose captured
      // on the first descent frame); ascent ends at the fixed orbit-start pose.
      if (descending && descentStart.current === null && ship) {
        descentStart.current = {
          pos: ship.position.clone(),
          yaw: ship.rotation.y,
          roll: ship.rotation.z,
        };
      }
      const orbitStart = descending && descentStart.current
        ? descentStart.current.pos
        : orbitShipPosition(ORBIT_START, scratchPos.current);
      const startYaw = descending && descentStart.current ? descentStart.current.yaw : Math.PI - ORBIT_START;
      const startRoll = descending && descentStart.current ? descentStart.current.roll : 0.32;
      if (descending) {
        // Waypoints: orbit → high above site → hover → touchdown.
        const hoverPos = new THREE.Vector3(SITE.x, TOUCH_Y + 30, SITE.z);
        const lowPos = new THREE.Vector3(SITE.x, TOUCH_Y + 5.5, SITE.z);
        const touchPos = new THREE.Vector3(SITE.x, TOUCH_Y, SITE.z);
        const pos = new THREE.Vector3();
        if (t < 0.45) {
          pos.lerpVectors(orbitStart, hoverPos, segment(t, 0, 0.45));
        } else if (t < 0.75) {
          pos.lerpVectors(hoverPos, lowPos, segment(t, 0.45, 0.75));
        } else {
          pos.lerpVectors(lowPos, touchPos, segment(t, 0.75, 1));
          // Residual lateral sway that damps out before touchdown.
          const sway = (1 - segment(t, 0.75, 1)) * 0.35;
          pos.x += Math.sin(state.clock.elapsedTime * 2.1) * sway;
          pos.z += Math.cos(state.clock.elapsedTime * 1.7) * sway;
        }
        if (ship) {
          ship.position.copy(pos);
          const upright = segment(t, 0.28, 0.52);
          ship.rotation.x = angleLerp(0, Math.PI / 2, upright);
          ship.rotation.y = angleLerp(startYaw, 0, upright);
          ship.rotation.z = angleLerp(startRoll, 0, upright);
          shared.shipX = pos.x; shared.shipY = pos.y; shared.shipZ = pos.z;
        }
        shared.gear = segment(t, 0.52, 0.68);
        shared.thrust = 0.55 + segment(t, 0.4, 0.8) * 0.45 + (t > 0.75 ? Math.sin(state.clock.elapsedTime * 9) * 0.08 : 0);
        const alt = pos.y - SURFACE_Y;
        streakOpacity.current = planet.visualProperties.atmosphereColor ? THREE.MathUtils.clamp(1 - alt / 34, 0, 1) * (t > 0.3 ? 1 : t / 0.3) : 0;
        camPos.set(pos.x + 11, pos.y + 4.5, pos.z + 14);
        state.camera.position.lerp(camPos, 1 - Math.exp(-2.4 * delta));
        lookPoint.copy(pos); lookPoint.y -= 1.5;
        state.camera.lookAt(lookPoint);
        pushDescentTelemetry(pos, t, shared, callbacks, telemetryTimer, lastAltitude);
        if (t >= 1 && !seq.current.touchdownSignalled.current) {
          seq.current.touchdownSignalled.current = true;
          callbacks.current.onTouchdown();
        }
      } else {
        // Ascent: liftoff, gear retracts, arc back to the orbit start pose.
        const liftPos = new THREE.Vector3(SITE.x, TOUCH_Y + 26, SITE.z);
        const pos = new THREE.Vector3();
        if (t < 0.4) {
          pos.lerpVectors(new THREE.Vector3(SITE.x, TOUCH_Y, SITE.z), liftPos, segment(t, 0, 0.4));
        } else {
          pos.lerpVectors(liftPos, orbitStart, segment(t, 0.4, 1));
        }
        if (ship) {
          ship.position.copy(pos);
          const cruise = segment(t, 0.55, 0.85);
          ship.rotation.x = angleLerp(Math.PI / 2, 0, cruise);
          ship.rotation.y = angleLerp(0, startYaw, cruise);
          ship.rotation.z = angleLerp(0, startRoll, cruise);
          shared.shipX = pos.x; shared.shipY = pos.y; shared.shipZ = pos.z;
        }
        shared.gear = 1 - segment(t, 0.12, 0.3);
        shared.thrust = 1.05;
        streakOpacity.current = 0;
        camPos.set(pos.x + 12, pos.y + 5, pos.z + 15);
        state.camera.position.lerp(camPos, 1 - Math.exp(-2.2 * delta));
        lookPoint.copy(pos);
        state.camera.lookAt(lookPoint);
        pushDescentTelemetry(pos, t, shared, callbacks, telemetryTimer, lastAltitude);
        if (t >= 1 && !seq.current.ascentSignalled.current) {
          seq.current.ascentSignalled.current = true;
          callbacks.current.onAscentComplete();
        }
      }
      return;
    }

    if (currentMode === "landing" || currentMode === "planet-surface") {
      // Settled upright on the pad; engines idle.
      if (ship) {
        ship.position.set(SITE.x, TOUCH_Y, SITE.z);
        ship.rotation.set(Math.PI / 2, 0, 0);
      }
      shared.thrust += (0.06 - shared.thrust) * Math.min(1, delta * 3);
      shared.gear = 1;
      streakOpacity.current = 0;
      if (currentMode === "landing") {
        camPos.set(SITE.x + 12, TOUCH_Y + 5, SITE.z + 15);
        state.camera.position.lerp(camPos, 1 - Math.exp(-2 * delta));
        lookPoint.set(SITE.x, TOUCH_Y + 1, SITE.z);
        state.camera.lookAt(lookPoint);
      }
      // In planet-surface the OrbitControls rig (below) owns the camera.
      pushTelemetry(state, planet, currentMode, shared, centerRef.current, seq.current, callbacks, telemetryTimer, lastAltitude, new THREE.Vector3(SITE.x, TOUCH_Y, SITE.z));
      return;
    }

    // briefing / map / system modes never mount this canvas; keep the ship posed.
    if (ship && ship.position.lengthSq() === 0) ship.position.set(0, 0, 0);
  });

  const controlsEnabled = mode === "planet-surface";
  const showControls = mode === "planet-surface" || mode === "landing";

  return (
    <>
      <color attach="background" args={[mode === "descent" || mode === "landing" || mode === "planet-surface" ? planet.visualProperties.skyColor : "#010208"]} />
      {planet.visualProperties.atmosphereColor && (mode === "descent" || mode === "planet-surface" || mode === "landing") ? (
        <fogExp2 attach="fog" args={[planet.visualProperties.skyColor, 0.0038]} />
      ) : null}
      <ambientLight intensity={0.4} />
      <hemisphereLight args={[planet.visualProperties.skyColor, "#3a332a", 0.55]} />
      <directionalLight
        position={[38, 46, 24]}
        intensity={2.6}
        color={starColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={10}
        shadow-camera-far={160}
        shadow-bias={-0.0004}
      />
      <Stars radius={300} depth={80} count={1800} factor={6} saturation={0.04} fade speed={0.4} />
      <BigPlanet planet={planet} centerRef={centerRef} position={[0, -58, -350]} />
      <TerrainDressing planet={planet} mode={mode} />
      <AtmosphereStreaks planet={planet} opacityRef={streakOpacity} />
      {mode === "landing" ? <TouchdownDust color={planet.visualProperties.accentColor} /> : null}
      <Spacecraft groupRef={shipRef} sharedRef={sharedRef} />
      {showControls ? (
        <SurfaceControls
          enabled={controlsEnabled}
          autoRotate={surfaceView === "surroundings"}
          cameraResetToken={cameraResetToken}
        />
      ) : null}
    </>
  );
}

type PlanetaryCallbacks = {
  onTelemetry: PlanetarySceneProps["onTelemetry"];
  onApproachComplete: PlanetarySceneProps["onApproachComplete"];
  onTouchdown: PlanetarySceneProps["onTouchdown"];
  onAscentComplete: PlanetarySceneProps["onAscentComplete"];
};

function pushTelemetry(
  state: { clock: { elapsedTime: number } },
  planet: Planet,
  mode: GameMode,
  shared: SimSharedState,
  center: THREE.Vector3,
  seq: SequenceRefs,
  callbacks: { current: PlanetaryCallbacks },
  timer: { current: number },
  lastAltitude: { current: number },
  shipWorldPos?: THREE.Vector3,
) {
  void state; void shared; void planet; void mode; void seq;
  timer.current -= 1 / 60;
  if (timer.current > 0) return;
  timer.current = 0.15;
  const altitude = shipWorldPos ? shipWorldPos.distanceTo(center) - PLANET_RADIUS : 0;
  const velocity = Math.max(0, Math.abs(altitude - lastAltitude.current) / 0.15);
  lastAltitude.current = altitude;
  callbacks.current.onTelemetry({
    distanceMetres: Math.round(Math.max(0, altitude) * 120),
    velocityMetresPerSecond: Math.round(velocity * 120),
    altitudeMetres: Math.round(Math.max(0, altitude) * 120),
  });
}

function pushDescentTelemetry(
  pos: THREE.Vector3,
  t: number,
  shared: SimSharedState,
  callbacks: { current: { onTelemetry: PlanetarySceneProps["onTelemetry"] } },
  timer: { current: number },
  lastAltitude: { current: number },
) {
  void t; void shared;
  timer.current -= 1 / 60;
  if (timer.current > 0) return;
  timer.current = 0.15;
  const altitude = Math.max(0, pos.y - GEAR_EXTENT - surfaceYAt(pos.x, pos.z));
  const velocity = Math.abs(altitude - lastAltitude.current) / 0.15;
  lastAltitude.current = altitude;
  callbacks.current.onTelemetry({
    distanceMetres: Math.round(altitude * 120),
    velocityMetresPerSecond: Math.round(velocity * 120),
    altitudeMetres: Math.round(altitude * 120),
  });
}

function SurfaceControls({
  enabled,
  autoRotate,
  cameraResetToken,
}: {
  enabled: boolean;
  autoRotate: boolean;
  cameraResetToken: number;
}) {
  const controlsRef = useRef<{ target: THREE.Vector3; update: () => void } | null>(null);
  const shipFocus = useMemo(() => new THREE.Vector3(SITE.x, TOUCH_Y + 1.2, SITE.z), []);
  const prevToken = useRef(cameraResetToken);
  const initialised = useRef(false);

  useEffect(() => {
    if (cameraResetToken !== prevToken.current) {
      prevToken.current = cameraResetToken;
      initialised.current = false; // re-seat the camera on the next frame
    }
  }, [cameraResetToken]);

  useFrame((state) => {
    const controls = state.controls as unknown as { target: THREE.Vector3; update: () => void } | null;
    controlsRef.current = controls;
    if (!controls) return;
    if (!initialised.current) {
      if (enabled) {
        // First surface frame (or after "return to spacecraft"): re-seat the
        // camera at the default vantage and settle the target onto the ship.
        state.camera.position.set(SITE.x + 11, TOUCH_Y + 5.5, SITE.z + 13.5);
        controls.target.lerp(shipFocus, 0.2);
        if (controls.target.distanceTo(shipFocus) < 0.05) {
          controls.target.copy(shipFocus);
          initialised.current = true;
        }
      }
    }
  });

  return (
    <OrbitControls
      makeDefault
      enabled={enabled}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={6}
      maxDistance={30}
      maxPolarAngle={1.52}
      target={shipFocus}
      autoRotate={autoRotate}
      autoRotateSpeed={0.7}
    />
  );
}

export function PlanetaryCanvas(props: PlanetarySceneProps) {
  return (
    <Canvas
      shadows
      camera={{ position: [6, 3, 14], fov: 55, near: 0.1, far: 2400 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={(state) => {
        state.gl.toneMappingExposure = 1.12;
      }}
      aria-hidden="true"
      style={{ touchAction: "none" }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
