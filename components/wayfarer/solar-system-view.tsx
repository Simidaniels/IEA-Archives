"use client";

import { Suspense, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, Billboard, Text, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, Lock, ChevronRight, Navigation } from "lucide-react";
import { PLANETS, getDistanceBetweenPlanetsKm, formatKm, kmToAu, lightTravelTimeSeconds, formatLightTime, gameplayTravelDurationMs } from "@/lib/wayfarer/data";
import { isPlanetUnlocked, isMissionCompleted } from "@/lib/wayfarer/progress";
import type { WayfarerProgress, PlanetDef } from "@/lib/wayfarer/types";
import { getMissionForPlanet } from "@/lib/wayfarer/data";

type Props = {
  progress: WayfarerProgress;
  currentPlanetId: string;
  onBack: () => void;
  /** Begin an actual interplanetary travel sequence (handled by parent). */
  onBeginTravel: (destinationId: string) => void;
};

const PLANET_TEXTURES: Record<string, { map: string; clouds?: string; ring?: string }> = {
  mercury: { map: "/textures/planets/2k_mercury.jpg" },
  venus: { map: "/textures/planets/2k_venus_surface.jpg" },
  earth: { map: "/textures/planets/2k_earth_daymap.jpg", clouds: "/textures/planets/2k_earth_clouds.jpg" },
  mars: { map: "/textures/planets/2k_mars.jpg" },
  jupiter: { map: "/textures/planets/2k_jupiter.jpg" },
  saturn: { map: "/textures/planets/2k_saturn.jpg", ring: "/textures/planets/2k_saturn_ring_alpha.png" },
  uranus: { map: "/textures/planets/2k_uranus.jpg" },
  neptune: { map: "/textures/planets/2k_neptune.jpg" },
  pluto: { map: "/textures/planets/2k_mercury.jpg" },
};

export function SolarSystemView({ progress, currentPlanetId, onBack, onBeginTravel }: Props) {
  const [selectedId, setSelectedId] = useState<string>(currentPlanetId || "mercury");
  const selected: PlanetDef = PLANETS.find((p) => p.id === selectedId) ?? PLANETS[0]!;
  const unlocked = isPlanetUnlocked(progress, selected.id);
  const mission = getMissionForPlanet(selected.id);
  const missionDone = mission ? isMissionCompleted(progress, mission.id) : false;
  const from = PLANETS.find((p) => p.id === currentPlanetId) ?? PLANETS[0]!;
  const distanceKm = getDistanceBetweenPlanetsKm(currentPlanetId, selected.id);
  const distanceAu = kmToAu(distanceKm);
  const lightSeconds = lightTravelTimeSeconds(distanceKm);
  const travelMs = gameplayTravelDurationMs(distanceKm);
  const isHere = selected.id === currentPlanetId;

  return (
    <div className="absolute inset-0 bg-[#02050b] text-ink">
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 22, 38], fov: 50 }} dpr={[1, 1.5]}>
          <color attach="background" args={["#02050b"]} />
          <ambientLight intensity={0.08} />
          <pointLight position={[0, 0, 0]} intensity={260} distance={260} decay={2} color="#ffd89a" />
          <Suspense fallback={null}>
            <Stars radius={180} depth={80} count={5000} factor={3} fade speed={0.12} />
            <Sun />
            {PLANETS.map((planet) => (
              <PlanetNode
                key={planet.id}
                planet={planet}
                selected={selectedId === planet.id}
                unlocked={isPlanetUnlocked(progress, planet.id)}
                completed={(() => { const m = getMissionForPlanet(planet.id); return m ? isMissionCompleted(progress, m.id) : false; })()}
                onSelect={() => setSelectedId(planet.id)}
              />
            ))}
            <MapShip parkedAt={from} />
            <CameraFocus selected={selected} />
            <OrbitControls enablePan={false} minDistance={12} maxDistance={95} maxPolarAngle={Math.PI / 2.1} />
          </Suspense>
        </Canvas>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-3 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.5rem))] sm:px-5">
        <button type="button" onClick={onBack} className="pointer-events-auto inline-flex items-center gap-2 border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.2em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Universe archive
        </button>
        <div className="border border-line bg-void/70 px-4 py-3 backdrop-blur-md">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">UNI-001 — The Origin</p>
          <p className="mt-1 font-display text-[0.72rem] tracking-[0.14em] text-ink uppercase">Solar System Expedition Map</p>
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3 z-20 max-w-[28rem] border border-line bg-abyss/88 p-5 backdrop-blur-md sm:inset-x-auto sm:right-5 sm:bottom-5">
        <p className="font-mono text-[0.58rem] tracking-[0.16em] text-cyan/90">{selected.designation} — {selected.classification}</p>
        <h2 className="headline mt-1 text-2xl text-ink">{selected.name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{selected.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2 font-display text-[0.48rem] tracking-[0.16em] uppercase">
          <span className={`border px-2 py-1 ${unlocked ? "border-cyan/40 text-cyan" : "border-line text-dim"}`}>{unlocked ? "UNLOCKED" : "LOCKED"}</span>
          {mission ? <span className="border border-line px-2 py-1 text-muted">{mission.id}</span> : null}
          {missionDone ? <span className="border border-cyan/40 px-2 py-1 text-cyan">COMPLETED</span> : null}
          {!selected.landable ? <span className="border border-amber-400/40 px-2 py-1 text-amber-200">NO SURFACE LANDING</span> : null}
          {selected.id === "pluto" ? <span className="border border-violet-300/30 px-2 py-1 text-violet-200">DWARF PLANET</span> : null}
        </div>

        {/* Navigation / distance panel */}
        <div className="mt-4 border border-line/70 bg-void/35 p-3">
          <div className="flex items-center gap-2">
            <Navigation aria-hidden="true" className="size-3.5 text-cyan" />
            <p className="font-display text-[0.5rem] tracking-[0.18em] text-cyan uppercase">Interplanetary navigation</p>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[0.56rem] tracking-[0.08em] text-muted">
            <span>CURRENT LOCATION</span><span className="text-ink">{from.name.toUpperCase()}</span>
            <span>DESTINATION</span><span className="text-ink">{selected.name.toUpperCase()}</span>
            <span>DISTANCE</span><span className="text-ink">{isHere ? "—" : `${formatKm(distanceKm)} km`}</span>
            <span>ASTRONOMICAL (AU)</span><span className="text-ink">{isHere ? "—" : distanceAu.toFixed(4)}</span>
            <span>LIGHT-TRAVEL TIME</span><span className="text-ink">{isHere ? "—" : formatLightTime(lightSeconds)}</span>
            <span>EST. JOURNEY (GAMEPLAY)</span><span className="text-ink">{isHere ? "—" : `${Math.round(travelMs / 1000)} s`}</span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-dim">Distances shown as representative mean interplanetary values (not live ephemeris). Light-time is physical; gameplay duration is compressed for playability.</p>
        </div>

        {!unlocked ? (
          <p className="mt-4 flex items-center gap-2 font-display text-[0.58rem] tracking-[0.14em] text-dim uppercase">
            <Lock aria-hidden="true" className="size-3.5" /> Complete the previous mission to unlock
          </p>
        ) : isHere ? (
          <button type="button" onClick={() => onBeginTravel(selected.id)} className="mt-4 inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-5 py-3 font-display text-[0.6rem] tracking-[0.22em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void">
            {missionDone ? "Revisit surface" : "Descend to surface"}
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <button type="button" onClick={() => onBeginTravel(selected.id)} className="mt-4 inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-5 py-3 font-display text-[0.6rem] tracking-[0.22em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void">
            Begin journey to {selected.name}
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        )}
        <p className="mt-3 font-display text-[0.48rem] tracking-[0.14em] text-dim uppercase">
          Real planetary textures (NASA/Solar System Scope) — Pluto classified as dwarf planet.
        </p>
      </div>
    </div>
  );
}

function Sun() {
  const tex = useTexture("/textures/planets/2k_sun.jpg") as THREE.Texture;
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.02; });
  return (
    <group>
      <mesh ref={ref}>
        <sphereGeometry args={[2.6, 48, 48]} />
        <meshBasicMaterial map={tex} />
      </mesh>
      <mesh>
        <sphereGeometry args={[3.1, 32, 32]} />
        <meshBasicMaterial color="#ffb85a" transparent opacity={0.16} />
      </mesh>
      <mesh>
        <sphereGeometry args={[4.2, 32, 32]} />
        <meshBasicMaterial color="#ff9a40" transparent opacity={0.07} />
      </mesh>
      <pointLight position={[0, 0, 0]} intensity={80} distance={40} color="#ffcc88" />
    </group>
  );
}

function PlanetNode({
  planet, selected, unlocked, completed, onSelect,
}: { planet: PlanetDef; selected: boolean; unlocked: boolean; completed: boolean; onSelect: () => void }) {
  const group = useRef<THREE.Group>(null);
  const mesh = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const textures = PLANET_TEXTURES[planet.id] ?? { map: "/textures/planets/2k_mercury.jpg" };
  const map = useTexture(textures.map) as THREE.Texture;
  const cloudsMap = useTexture(textures.clouds ?? textures.map) as THREE.Texture;
  const ringMap = useTexture(textures.ring ?? textures.map) as THREE.Texture;

  useFrame((state, dt) => {
    const a = planet.order * 0.9 + state.clock.elapsedTime * planet.orbitSpeed * 0.18;
    if (group.current) {
      group.current.position.x = Math.cos(a) * planet.orbit;
      group.current.position.z = Math.sin(a) * planet.orbit;
    }
    if (mesh.current) mesh.current.rotation.y += dt * planet.rotationSpeed;
    if (cloudsRef.current) cloudsRef.current.rotation.y += dt * (planet.rotationSpeed * 1.2);
  });

  const color = unlocked ? "#ffffff" : "#7a848f";
  const emissive = selected ? planet.accent : "#000000";
  const isEarth = planet.id === "earth";
  const isVenus = planet.id === "venus";
  const isSaturn = planet.id === "saturn";
  const isPluto = planet.id === "pluto";

  return (
    <>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[planet.orbit - 0.03, planet.orbit + 0.03, 160]} />
        <meshBasicMaterial color={selected ? "#4de8ff" : "#6a7f92"} transparent opacity={selected ? 0.35 : 0.1} side={THREE.DoubleSide} />
      </mesh>
      <group ref={group}>
        <mesh ref={mesh} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
          <sphereGeometry args={[planet.radius, 48, 48]} />
          <meshStandardMaterial
            map={map}
            color={isPluto ? (unlocked ? "#d8cfc2" : "#8a9098") : color}
            emissive={emissive}
            emissiveIntensity={selected ? 0.22 : 0}
            roughness={isEarth ? 0.75 : 0.92}
            metalness={0.02}
          />
        </mesh>
        {isEarth ? (
          <mesh ref={cloudsRef}>
            <sphereGeometry args={[planet.radius * 1.02, 48, 48]} />
            <meshStandardMaterial map={cloudsMap} transparent opacity={unlocked ? 0.42 : 0.15} depthWrite={false} />
          </mesh>
        ) : null}
        {(isEarth || isVenus) ? (
          <mesh>
            <sphereGeometry args={[planet.radius * (isVenus ? 1.05 : 1.035), 32, 32]} />
            <meshBasicMaterial color={isEarth ? "#7fc8ff" : "#f0d090"} transparent opacity={isVenus ? 0.14 : 0.08} side={THREE.FrontSide} />
          </mesh>
        ) : null}
        {isSaturn ? (
          <mesh rotation-x={Math.PI / 2.25}>
            <ringGeometry args={[planet.radius * 1.35, planet.radius * 2.35, 96]} />
            <meshBasicMaterial map={ringMap} color={unlocked ? "#e6d7a8" : "#8f9498"} transparent opacity={unlocked ? 0.9 : 0.25} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        {selected ? (
          <mesh rotation-x={Math.PI / 2}>
            <ringGeometry args={[planet.radius + 0.25, planet.radius + 0.32, 64]} />
            <meshBasicMaterial color="#4de8ff" transparent opacity={0.85} side={THREE.DoubleSide} />
          </mesh>
        ) : null}
        <Billboard position={[0, planet.radius + 0.95, 0]}>
          <Text fontSize={0.48} letterSpacing={0.16} color={selected ? "#4de8ff" : unlocked ? "#c2ccd6" : "#66707a"} anchorX="center" anchorY="bottom">
            {`${planet.name.toUpperCase()}${planet.id === "pluto" ? " (DWARF)" : ""}${completed ? " [DONE]" : ""}${!unlocked ? " [LOCKED]" : ""}`}
          </Text>
        </Billboard>
      </group>
    </>
  );
}

function MapShip({ parkedAt }: { parkedAt: PlanetDef }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const angle = parkedAt.order * 0.9 + t * parkedAt.orbitSpeed * 0.18;
    const pos = new THREE.Vector3(Math.cos(angle) * parkedAt.orbit, 0, Math.sin(angle) * parkedAt.orbit);
    const parkPos = pos.clone().add(new THREE.Vector3(1.8, 0.7, 1.2));
    ref.current.position.lerp(parkPos, 0.06);
    ref.current.lookAt(pos);
  });
  return (
    <group ref={ref} scale={0.45}>
      <mesh castShadow position={[0, 0, 0]}> <boxGeometry args={[0.7, 0.28, 1.6]} /> <meshStandardMaterial color="#c7d3dc" roughness={0.45} metalness={0.45} /> </mesh>
      <mesh position={[0, 0.04, 0.95]} rotation={[Math.PI / 2, 0, 0]}> <cylinderGeometry args={[0.12, 0.34, 0.6, 8]} /> <meshStandardMaterial color="#c7d3dc" roughness={0.45} metalness={0.45} /> </mesh>
      <mesh position={[0.7, -0.02, -0.1]}> <boxGeometry args={[0.9, 0.05, 0.8]} /> <meshStandardMaterial color="#8f9ca8" roughness={0.5} metalness={0.4} /> </mesh>
      <mesh position={[-0.7, -0.02, -0.1]}> <boxGeometry args={[0.9, 0.05, 0.8]} /> <meshStandardMaterial color="#8f9ca8" roughness={0.5} metalness={0.4} /> </mesh>
      <mesh position={[0, 0.02, -0.95]} rotation={[Math.PI / 2, 0, 0]}> <coneGeometry args={[0.12, 0.55, 10]} /> <meshBasicMaterial color="#7fdfff" transparent opacity={0.25} /> </mesh>
    </group>
  );
}

function CameraFocus({ selected }: { selected: PlanetDef }) {
  const { camera } = useThree();
  const lastId = useRef(selected.id);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = selected.order * 0.9 + t * selected.orbitSpeed * 0.18;
    const targetPos = new THREE.Vector3(Math.cos(angle) * selected.orbit, 0, Math.sin(angle) * selected.orbit);
    if (lastId.current !== selected.id) {
      const desired = targetPos.clone().add(new THREE.Vector3(6, 5, 8));
      camera.position.lerp(desired, 0.015);
      camera.lookAt(targetPos);
      if (camera.position.distanceTo(desired) < 1.5) lastId.current = selected.id;
    }
  });
  return null;
}
