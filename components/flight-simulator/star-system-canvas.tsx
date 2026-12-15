"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { generateGalaxy, type PointLayer } from "@/lib/exploration/galaxy-generator";
import { getAnomaly, getGalaxy, getPlanet, getStation, getStar, getSystemPlanets } from "@/lib/exploration/galaxy-data";
import type { Galaxy } from "@/lib/exploration/types";
import { useGalaxyQualityTier, usePrefersReducedMotion } from "./galaxy";
import type { GameMode, Moon, Planet, StarSystem, Station, Anomaly } from "@/lib/exploration/types";
import { anomalyPositionAt, planetPositionAt, stationPositionAt } from "@/lib/exploration/orbital";
import { makeGlowTexture, makeStarTexture } from "./procedural-textures";
import { SphereBody } from "./planet-mesh";
import { mulberry32 } from "@/lib/flight-simulator/game-state";

export type SelectedObject = { kind: "planet" | "station" | "anomaly"; id: string } | null;

interface ControlsLike {
  target: THREE.Vector3;
  update: () => void;
}

function moonVisual(moon: Moon) {
  const dark = new THREE.Color(moon.color).multiplyScalar(0.62);
  let seed = 0;
  for (const ch of moon.id) seed = (seed * 31 + ch.charCodeAt(0)) % 9973;
  return {
    type: "barren" as const,
    baseColor: moon.color,
    accentColor: `#${dark.getHexString()}`,
    cloudiness: 0,
    atmosphereColor: null,
    skyColor: "#010208",
    seed: 300 + seed,
  };
}

function MoonOrbit({
  moon,
  planet,
  timeRef,
}: {
  moon: Moon;
  planet: Planet;
  timeRef: { readonly current: number };
}) {
  const pivot = useRef<THREE.Group>(null);
  const visual = useMemo(() => moonVisual(moon), [moon]);
  useFrame(() => {
    if (pivot.current) {
      pivot.current.rotation.y = timeRef.current * (0.25 + moon.orbitSpeed * 0.22) + planet.angleOffset;
    }
  });
  return (
    <group ref={pivot}>
      <group position={[moon.orbitRadius * planet.size, 0, 0]}>
        <SphereBody visual={visual} radius={planet.size * moon.sizeRatio} />
      </group>
    </group>
  );
}

function OrbitingPlanet({
  planet,
  inclination,
  timeRef,
  selected,
  onSelect,
}: {
  planet: Planet;
  inclination: number;
  timeRef: { readonly current: number };
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = timeRef.current;
    if (group.current) {
      const [x, y, z] = planetPositionAt(planet, t, inclination);
      group.current.position.set(x, y, z);
    }
    if (spin.current) spin.current.rotation.y = t * planet.rotationSpeed;
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.delta > 4) return; // it was an orbit drag, not a select click
    event.stopPropagation();
    onSelect(planet.id);
  };

  const isGasGiant = planet.visualProperties.type === "gas-giant";

  return (
    <group ref={group}>
      <group ref={spin} rotation={[planet.visualProperties.type === "gas-giant" ? 0.25 : 0.12, 0, 0.08]}>
        <SphereBody
          visual={planet.visualProperties}
          radius={planet.size}
          timeRef={timeRef}
          highlighted={selected}
          onClick={handleClick}
        />
      </group>
      {isGasGiant ? (
        <mesh rotation={[Math.PI / 2.25, 0, 0.15]}>
          <ringGeometry args={[planet.size * 1.35, planet.size * 2.05, 48]} />
          <meshBasicMaterial color={planet.visualProperties.accentColor} transparent opacity={0.4} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ) : null}
      {planet.moons.map((moon) => (
        <MoonOrbit key={moon.id} moon={moon} planet={planet} timeRef={timeRef} />
      ))}
    </group>
  );
}

function OrbitRing({ radius, inclination, highlighted }: { radius: number; inclination: number; highlighted: boolean }) {
  return (
    <group rotation={[inclination, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.04, radius + 0.04, 96]} />
        <meshBasicMaterial
          color={highlighted ? "#4de8ff" : "#8fa3bf"}
          transparent
          opacity={highlighted ? 0.55 : 0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function AsteroidBelt({ system, timeRef }: { system: StarSystem; timeRef: { readonly current: number } }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const belt = system.belt!;
  useEffect(() => {
    const instanced = mesh.current;
    if (!instanced) return;
    const rand = mulberry32(system.id.charCodeAt(4) * 977 + 5);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < belt.count; i += 1) {
      const radius = belt.innerRadius + rand() * (belt.outerRadius - belt.innerRadius);
      const angle = rand() * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, (rand() - 0.5) * 0.7, Math.sin(angle) * radius);
      dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
      const scale = 0.04 + rand() * 0.13;
      dummy.scale.set(scale, scale * (0.6 + rand() * 0.7), scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  }, [belt.count, belt.innerRadius, belt.outerRadius, system.id]);
  useFrame(() => {
    if (group.current) group.current.rotation.y = timeRef.current * 0.006;
  });
  return (
    <group ref={group} rotation={[system.inclination, 0, 0]}>
      <instancedMesh
        ref={mesh}
        args={[undefined as unknown as THREE.BufferGeometry, undefined as unknown as THREE.Material, belt.count]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#8a7f6d" roughness={0.95} metalness={0.05} flatShading />
      </instancedMesh>
    </group>
  );
}

function StationMesh({
  station,
  inclination,
  timeRef,
  selected,
  onSelect,
}: {
  station: Station;
  inclination: number;
  timeRef: { readonly current: number };
  selected: boolean;
  onSelect: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const [x, y, z] = stationPositionAt(station, timeRef.current, inclination);
    group.current.position.set(x, y, z);
    group.current.rotation.y = timeRef.current * 0.05;
  });
  return (
    <group ref={group} onClick={(e) => { if (e.delta <= 4) { e.stopPropagation(); onSelect(); } }} scale={selected ? 1.25 : 1}>
      <mesh rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[2.3, 0.18, 10, 40]} />
        <meshStandardMaterial color="#8b99ad" metalness={0.75} roughness={0.4} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.42, 0.42, 2.6, 14]} />
        <meshStandardMaterial color="#5d6c84" metalness={0.7} roughness={0.45} />
      </mesh>
      {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((angle) => (
        <mesh key={angle} position={[Math.cos(angle) * 1.45, 0, Math.sin(angle) * 1.45]} rotation={[0, -angle, 0]}>
          <boxGeometry args={[1.9, 0.16, 0.3]} />
          <meshStandardMaterial color="#46546b" metalness={0.7} roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial color="#062a33" emissive="#4de8ff" emissiveIntensity={1.6} />
      </mesh>
      {selected ? (
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[3.4, 20, 14]} />
          <meshBasicMaterial color="#4de8ff" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
}

function AnomalyMesh({
  anomaly,
  inclination,
  timeRef,
  selected,
  onSelect,
}: {
  anomaly: Anomaly;
  inclination: number;
  timeRef: { readonly current: number };
  selected: boolean;
  onSelect: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const shards = useMemo(() => {
    const rand = mulberry32(777);
    return Array.from({ length: 8 }, (_, i) => {
      const angle = (i / 8) * Math.PI * 2;
      return {
        position: [Math.cos(angle) * (1.6 + rand() * 0.9), (rand() - 0.5) * 1.8, Math.sin(angle) * (1.6 + rand() * 0.9)] as [number, number, number],
        rotation: [rand() * Math.PI, rand() * Math.PI, rand() * Math.PI] as [number, number, number],
        scale: 0.5 + rand() * 0.9,
      };
    });
  }, []);
  useFrame(() => {
    if (!group.current) return;
    const [x, y, z] = anomalyPositionAt(anomaly, timeRef.current, inclination);
    group.current.position.set(x, y, z);
  });
  return (
    <group ref={group} onClick={(e) => { if (e.delta <= 4) { e.stopPropagation(); onSelect(); } }}>
      <group rotation={[0.4, 0, 0.2]}>
        <Shards shards={shards} timeRef={timeRef} />
      </group>
      <pointLight color="#7fd8e8" intensity={selected ? 90 : 36} distance={22} decay={2} />
      {selected ? (
        <mesh>
          <sphereGeometry args={[3.6, 20, 14]} />
          <meshBasicMaterial color="#4de8ff" transparent opacity={0.1} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
}

function Shards({
  shards,
  timeRef,
}: {
  shards: Array<{ position: [number, number, number]; rotation: [number, number, number]; scale: number }>;
  timeRef: { readonly current: number };
}) {
  const inner = useRef<THREE.Group>(null);
  useFrame(() => {
    if (inner.current) {
      inner.current.rotation.y = timeRef.current * 0.22;
      inner.current.rotation.x = Math.sin(timeRef.current * 0.3) * 0.18;
    }
  });
  return (
    <group ref={inner}>
      {shards.map((shard, i) => (
        <mesh key={i} position={shard.position} rotation={shard.rotation} scale={shard.scale}>
          <tetrahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#bcd8e2" transparent opacity={0.55} metalness={0.15} roughness={0.18} emissive="#2a5a68" emissiveIntensity={0.5} flatShading />
        </mesh>
      ))}
      <mesh>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#dff4fa" transparent opacity={0.8} metalness={0.1} roughness={0.12} emissive="#79c8dc" emissiveIntensity={0.9} flatShading />
      </mesh>
    </group>
  );
}

const BACKDROP_RADIUS = 600;

/**
 * From-within backdrop: the host galaxy's own disc seen edge-on from inside
 * (a Milky-Way-style band), generated by the same procedural generator at
 * the backdrop budget. Disc azimuth becomes sky azimuth, disc thickness
 * becomes band latitude; brightness swells toward the galactic-core
 * direction. Star colours/density therefore follow the galaxy's population
 * (young blue arms vs old yellow-red bulge) instead of a generic field.
 * Cheap by design: ≤4k points total, no per-frame allocation, slow drift
 * frozen on pause / reduced motion.
 */
function GalaxyBackdrop({
  galaxy,
  modeRef,
}: {
  galaxy: Galaxy;
  modeRef: { readonly current: GameMode };
}) {
  const tier = useGalaxyQualityTier();
  const reducedMotion = usePrefersReducedMotion();
  const group = useRef<THREE.Group>(null);
  const glowTexture = useMemo(() => makeGlowTexture(), []);

  const built = useMemo(() => {
    const generated = generateGalaxy(galaxy.morphology ?? { seed: galaxy.mapSeed }, {
      tier,
      kind: "backdrop",
      radius: 1,
    });
    const seed = generated.morphology.seed;
    const coreAzimuth = (((seed * 37) % 628) + 628) % 628 / 100;
    const toSky = (layer: PointLayer, boost: number) => {
      const positions = new Float32Array(layer.count * 3);
      const colors = new Float32Array(layer.count * 3);
      for (let i = 0; i < layer.count; i += 1) {
        const x = layer.positions[i * 3] ?? 0;
        const y = layer.positions[i * 3 + 1] ?? 0;
        const z = layer.positions[i * 3 + 2] ?? 0;
        const theta = Math.atan2(y, x);
        const lat = Math.max(-1.2, Math.min(1.2, z * 2.6));
        const cosLat = Math.cos(lat);
        positions[i * 3] = Math.cos(theta) * cosLat * BACKDROP_RADIUS;
        positions[i * 3 + 1] = Math.sin(lat) * BACKDROP_RADIUS;
        positions[i * 3 + 2] = Math.sin(theta) * cosLat * BACKDROP_RADIUS;
        const facing = 0.5 + 0.5 * Math.cos(theta - coreAzimuth);
        const scale = (0.55 + 0.75 * facing) * boost;
        colors[i * 3] = (layer.colors[i * 3] ?? 0) * scale;
        colors[i * 3 + 1] = (layer.colors[i * 3 + 1] ?? 0) * scale;
        colors[i * 3 + 2] = (layer.colors[i * 3 + 2] ?? 0) * scale;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1e6);
      return geo;
    };
    return {
      morphology: generated.morphology,
      coreAzimuth,
      stars: toSky(generated.layers.stars, 1),
      dust: toSky(generated.layers.dust, 1),
      nebula: toSky(generated.layers.nebula, 1),
      dustCount: generated.layers.dust.count,
      nebulaCount: generated.layers.nebula.count,
    };
  }, [galaxy, tier]);

  useEffect(() => {
    return () => {
      built.stars.dispose();
      built.dust.dispose();
      built.nebula.dispose();
      glowTexture.dispose();
    };
  }, [built, glowTexture]);

  useFrame((_, delta) => {
    if (!group.current || reducedMotion || modeRef.current === "paused") return;
    group.current.rotation.y += Math.min(delta, 0.05) * 0.0015;
  });

  const coreX = Math.cos(built.coreAzimuth) * (BACKDROP_RADIUS - 30);
  const coreZ = Math.sin(built.coreAzimuth) * (BACKDROP_RADIUS - 30);

  return (
    <group ref={group}>
      {/* galactic-core glow swelling through the band */}
      <sprite position={[coreX, 14, coreZ]} scale={[360, 210, 1]}>
        <spriteMaterial
          map={glowTexture}
          color={built.morphology.coreColor}
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </sprite>
      <points geometry={built.stars} frustumCulled={false}>
        <pointsMaterial
          size={2.4}
          map={glowTexture}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </points>
      {built.nebulaCount > 0 ? (
        <points geometry={built.nebula} frustumCulled={false} renderOrder={2}>
          <pointsMaterial
            size={30}
            map={glowTexture}
            vertexColors
            transparent
            opacity={0.14}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </points>
      ) : null}
      {built.dustCount > 0 ? (
        <points geometry={built.dust} frustumCulled={false} renderOrder={3}>
          <pointsMaterial
            size={17}
            map={glowTexture}
            vertexColors
            transparent
            opacity={0.3}
            sizeAttenuation
            depthWrite={false}
            fog={false}
          />
        </points>
      ) : null}
    </group>
  );
}

interface FocusTarget {
  id: string;
  distance: number;
  getPosition: (time: number) => [number, number, number];
}

function CameraRig({
  timeRef,
  focus,
}: {
  timeRef: { readonly current: number };
  focus: FocusTarget;
}) {
  const currentId = useRef<string | null>(null);
  const tween = useRef(1);
  const startCam = useRef(new THREE.Vector3());
  const startTarget = useRef(new THREE.Vector3());
  const startDir = useRef(new THREE.Vector3(1, 0.45, 1.3));
  const prevTarget = useRef(new THREE.Vector3());
  const scratch = useRef(new THREE.Vector3());
  const endCam = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const controls = state.controls as unknown as ControlsLike | null;
    if (!controls) return;
    const camera = state.camera;
    const desired = scratch.current.set(...focus.getPosition(timeRef.current));

    if (focus.id !== currentId.current) {
      currentId.current = focus.id;
      tween.current = 0;
      startCam.current.copy(camera.position);
      startTarget.current.copy(controls.target);
      const dir = camera.position.clone().sub(controls.target);
      if (dir.lengthSq() > 0.001) startDir.current.copy(dir.normalize());
    }

    if (tween.current < 1) {
      tween.current = Math.min(1, tween.current + delta / 1.5);
      const raw = tween.current;
      const k = raw * raw * (3 - 2 * raw);
      endCam.current.copy(desired).addScaledVector(startDir.current, focus.distance);
      camera.position.lerpVectors(startCam.current, endCam.current, k);
      controls.target.lerpVectors(startTarget.current, desired, k);
    } else {
      const dx = desired.x - prevTarget.current.x;
      const dy = desired.y - prevTarget.current.y;
      const dz = desired.z - prevTarget.current.z;
      if (dx !== 0 || dy !== 0 || dz !== 0) {
        camera.position.x += dx;
        camera.position.y += dy;
        camera.position.z += dz;
      }
      controls.target.copy(desired);
    }
    prevTarget.current.copy(desired);
    controls.update();
  });

  return null;
}

function StarMesh({
  color,
  glowColor,
  radius,
  seed,
  onSelect,
}: {
  color: string;
  glowColor: string;
  radius: number;
  seed: number;
  onSelect: () => void;
}) {
  const texture = useMemo(() => makeStarTexture(color, seed), [color, seed]);
  const glow = useMemo(() => makeGlowTexture(), []);
  useEffect(() => {
    return () => {
      texture.dispose();
      glow.dispose();
    };
  }, [texture, glow]);
  return (
    <group>
      <mesh onClick={(e) => { if (e.delta <= 4) { e.stopPropagation(); onSelect(); } }}>
        <sphereGeometry args={[radius, 40, 28]} />
        <meshBasicMaterial map={texture} color={color} />
      </mesh>
      <sprite scale={[radius * 7.5, radius * 7.5, 1]}>
        <spriteMaterial map={glow} color={glowColor} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={[radius * 3.2, radius * 3.2, 1]}>
        <spriteMaterial map={glow} color={color} transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight color={glowColor} intensity={900} distance={0} decay={2} />
    </group>
  );
}

function Scene({
  system,
  selectedObject,
  onSelectObject,
  modeRef,
}: {
  system: StarSystem;
  selectedObject: SelectedObject;
  onSelectObject: (selection: SelectedObject) => void;
  modeRef: { readonly current: GameMode };
}) {
  const star = getStar(system.starId)!;
  const galaxy = getGalaxy(system.galaxyId) ?? getGalaxy("GAL-001")!;
  const planets = getSystemPlanets(system);
  const station = system.stationId ? getStation(system.stationId) ?? null : null;
  const anomaly = system.anomalyId ? getAnomaly(system.anomalyId) ?? null : null;
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (modeRef.current !== "paused") timeRef.current += Math.min(delta, 0.05);
  });

  const focus = useMemo<FocusTarget>(() => {
    if (selectedObject?.kind === "planet") {
      const planet = getPlanet(selectedObject.id);
      if (planet) {
        return {
          id: planet.id,
          distance: Math.max(7, planet.size * 7),
          getPosition: (t) => planetPositionAt(planet, t, system.inclination),
        };
      }
    }
    if (selectedObject?.kind === "station" && station) {
      const target = station;
      return { id: target.id, distance: 11, getPosition: (t) => stationPositionAt(target, t, system.inclination) };
    }
    if (selectedObject?.kind === "anomaly" && anomaly) {
      const target = anomaly;
      return { id: target.id, distance: 12, getPosition: (t) => anomalyPositionAt(target, t, system.inclination) };
    }
    return { id: "__home", distance: 46, getPosition: () => [0, 0, 0] as [number, number, number] };
  }, [selectedObject, system, station, anomaly]);

  return (
    <>
      <color attach="background" args={["#010208"]} />
      <ambientLight intensity={0.16} />
      <GalaxyBackdrop galaxy={galaxy} modeRef={modeRef} />
      <StarMesh
        color={star.visualProperties.color}
        glowColor={star.visualProperties.glowColor}
        radius={star.visualProperties.radius}
        seed={17}
        onSelect={() => onSelectObject(null)}
      />
      {planets.map((planet) => (
        <OrbitRing
          key={`ring-${planet.id}`}
          radius={planet.orbitRadius}
          inclination={system.inclination}
          highlighted={selectedObject?.kind === "planet" && selectedObject.id === planet.id}
        />
      ))}
      {system.belt ? <AsteroidBelt system={system} timeRef={timeRef} /> : null}
      {planets.map((planet) => (
        <OrbitingPlanet
          key={planet.id}
          planet={planet}
          inclination={system.inclination}
          timeRef={timeRef}
          selected={selectedObject?.kind === "planet" && selectedObject.id === planet.id}
          onSelect={(id) => onSelectObject({ kind: "planet", id })}
        />
      ))}
      {station ? (
        <StationMesh
          station={station}
          inclination={system.inclination}
          timeRef={timeRef}
          selected={selectedObject?.kind === "station" && selectedObject.id === station.id}
          onSelect={() => onSelectObject({ kind: "station", id: station.id })}
        />
      ) : null}
      {anomaly ? (
        <AnomalyMesh
          anomaly={anomaly}
          inclination={system.inclination}
          timeRef={timeRef}
          selected={selectedObject?.kind === "anomaly" && selectedObject.id === anomaly.id}
          onSelect={() => onSelectObject({ kind: "anomaly", id: anomaly.id })}
        />
      ) : null}
      <CameraRig timeRef={timeRef} focus={focus} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={3.5} maxDistance={240} />
    </>
  );
}

export function StarSystemCanvas({
  system,
  selectedObject,
  onSelectObject,
  modeRef,
}: {
  system: StarSystem;
  selectedObject: SelectedObject;
  onSelectObject: (selection: SelectedObject) => void;
  modeRef: { readonly current: GameMode };
}) {
  return (
    <Canvas
      camera={{ position: [30, 17, 38], fov: 50, near: 0.1, far: 1400 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={(state) => {
        state.gl.toneMappingExposure = 1.12;
      }}
      aria-hidden="true"
      style={{ touchAction: "none" }}
    >
      <Scene system={system} selectedObject={selectedObject} onSelectObject={onSelectObject} modeRef={modeRef} />
    </Canvas>
  );
}
