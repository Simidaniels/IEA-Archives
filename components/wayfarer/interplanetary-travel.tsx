"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { getPlanetDef, formatKm, kmToAu, lightTravelTimeSeconds, formatLightTime, gameplayTravelDurationMs } from "@/lib/wayfarer/data";

type Props = {
  fromPlanetId: string;
  toPlanetId: string;
  onArrived: () => void;
  onCancel: () => void;
};

const PLANET_TEXTURES: Record<string, string> = {
  mercury: "/textures/planets/2k_mercury.jpg",
  venus: "/textures/planets/2k_venus_surface.jpg",
  earth: "/textures/planets/2k_earth_daymap.jpg",
  mars: "/textures/planets/2k_mars.jpg",
  jupiter: "/textures/planets/2k_jupiter.jpg",
  saturn: "/textures/planets/2k_saturn.jpg",
  uranus: "/textures/planets/2k_uranus.jpg",
  neptune: "/textures/planets/2k_neptune.jpg",
  pluto: "/textures/planets/2k_mercury.jpg",
};

export function InterplanetaryTravel({ fromPlanetId, toPlanetId, onArrived, onCancel }: Props) {
  const from = getPlanetDef(fromPlanetId);
  const to = getPlanetDef(toPlanetId);
  const distanceKm = useMemo(() => {
    // representative mean difference
    const SOLAR_DIST_KM: Record<string, number> = {
      mercury: 57_909_000, venus: 108_209_000, earth: 149_598_000, mars: 227_939_000,
      jupiter: 778_479_000, saturn: 1_432_041_000, uranus: 2_867_043_000, neptune: 4_514_953_000, pluto: 5_906_380_000,
    };
    return Math.abs((SOLAR_DIST_KM[toPlanetId] ?? 0) - (SOLAR_DIST_KM[fromPlanetId] ?? 0));
  }, [fromPlanetId, toPlanetId]);
  const totalMs = useMemo(() => gameplayTravelDurationMs(distanceKm), [distanceKm]);
  const [progress, setProgress] = useState(0); // 0..1
  const [phase, setPhase] = useState<"align" | "burn" | "cruise" | "approach" | "arrival">("align");
  const startRef = useRef<number>(0);
  const arrivedRef = useRef(false);
  const onArrivedRef = useRef(onArrived);
  useEffect(() => { onArrivedRef.current = onArrived; }, [onArrived]);

  useEffect(() => {
    startRef.current = performance.now();
    const id = window.setInterval(() => {
      const elapsed = performance.now() - startRef.current;
      const p = Math.min(1, elapsed / totalMs);
      setProgress(p);
      if (p < 0.08) setPhase("align");
      else if (p < 0.22) setPhase("burn");
      else if (p < 0.78) setPhase("cruise");
      else if (p < 0.96) setPhase("approach");
      else setPhase("arrival");
      if (p >= 1 && !arrivedRef.current) {
        arrivedRef.current = true;
        window.setTimeout(() => onArrivedRef.current(), 1200);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [totalMs]);

  const remainingKm = Math.max(0, Math.round(distanceKm * (1 - progress)));
  const etaSec = Math.max(0, Math.ceil(((1 - progress) * totalMs) / 1000));

  return (
    <div className="absolute inset-0 bg-[#010208] text-ink">
      <div className="absolute inset-0">
        <Canvas camera={{ position: [0, 0.6, 3.5], fov: 62 }} dpr={[1, 1.5]}>
          <color attach="background" args={["#01030a"]} />
          <ambientLight intensity={0.15} />
          <directionalLight position={[5, 3, 5]} intensity={1.2} color="#fff2d8" />
          <Suspense fallback={null}>
            <Stars radius={220} depth={120} count={7000} factor={3.5} fade speed={phase === "cruise" || phase === "burn" ? 2.2 : 0.3} />
            <TravelScene progress={progress} phase={phase} toPlanetId={toPlanetId} fromPlanetId={fromPlanetId} />
          </Suspense>
        </Canvas>
      </div>

      {/* Vignette / cockpit frame */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_45%,transparent_0%,rgba(0,0,0,0.25)_60%,rgba(0,0,0,0.78)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#02060d] to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#02060d]/80 to-transparent" />

      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-3 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.5rem))] sm:px-5">
        <div className="border border-line bg-void/70 px-4 py-3 backdrop-blur-md">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Interplanetary transit — THE WAYFARER</p>
          <p className="mt-1 font-display text-[0.72rem] tracking-[0.12em] text-ink uppercase">{from?.name ?? fromPlanetId} → {to?.name ?? toPlanetId}</p>
          <p className="mt-1 font-mono text-[0.58rem] text-muted">
            {phase === "align" ? "Navigation alignment in progress..." :
             phase === "burn" ? "Departure burn — accelerating to transit vector." :
             phase === "cruise" ? "Cruise transit nominal. Destination tracking active." :
             phase === "approach" ? "Destination approach. Deceleration burn active." :
             "Arrival corridor confirmed. Preparing orbital insertion."}
          </p>
        </div>
        <button type="button" onClick={onCancel} className="pointer-events-auto border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.18em] text-muted uppercase backdrop-blur-md hover:border-cyan hover:text-cyan">
          Abort to map
        </button>
      </div>

      {/* Center destination label */}
      <div className="pointer-events-none absolute left-1/2 top-[28%] z-10 -translate-x-1/2 text-center">
        <p className="font-display text-[0.52rem] tracking-[0.3em] text-cyan/80 uppercase">Destination</p>
        <p className="headline mt-1 text-[clamp(1.8rem,5vw,3.6rem)] text-ink">{(to?.name ?? toPlanetId).toUpperCase()}</p>
        <p className="mt-1 font-mono text-[0.6rem] tracking-[0.16em] text-muted uppercase">{to?.designation} — {to?.classification}</p>
      </div>

      {/* Bottom telemetry */}
      <div className="pointer-events-none absolute inset-x-3 bottom-4 z-20 mx-auto max-w-4xl border border-line bg-abyss/82 p-4 backdrop-blur-md sm:inset-x-6">
        <div className="grid gap-3 sm:grid-cols-4">
          <Telem label="Distance remaining" value={`${formatKm(remainingKm)} km`} />
          <Telem label="Distance (AU)" value={kmToAu(remainingKm).toFixed(4)} />
          <Telem label="Light-travel (total)" value={formatLightTime(lightTravelTimeSeconds(distanceKm))} />
          <Telem label="ETA (gameplay)" value={etaSec > 0 ? `${etaSec} s` : "ARRIVAL"} />
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className="font-display text-[0.48rem] tracking-[0.16em] text-dim uppercase">Transit</span>
          <div className="h-1.5 flex-1 overflow-hidden bg-void/80">
            <div className="h-full bg-cyan transition-all duration-300" style={{ width: `${progress * 100}%` }} />
          </div>
          <span className="font-mono text-[0.58rem] text-cyan">{Math.round(progress * 100)}%</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.54rem] tracking-[0.1em] text-muted uppercase">
          <span>Vessel: <span className="text-cyan">THE WAYFARER</span></span>
          <span>Hull: <span className="text-cyan">NOMINAL</span></span>
          <span>Nav: <span className="text-cyan">{phase === "arrival" ? "ARRIVAL LOCK" : "LOCKED"}</span></span>
          <span>Engines: <span className="text-cyan">{phase === "burn" || phase === "approach" ? "BURN" : phase === "cruise" ? "CRUISE" : "STANDBY"}</span></span>
        </div>
        <p className="mt-2 text-[10px] text-dim">Representative solar-system distances shown for navigation context. Gameplay transit time is compressed.</p>
      </div>
    </div>
  );
}

function Telem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-[0.46rem] tracking-[0.16em] text-dim uppercase">{label}</p>
      <p className="mt-1 font-mono text-[0.72rem] tracking-[0.06em] text-ink">{value}</p>
    </div>
  );
}

function TravelScene({ progress, phase, toPlanetId, fromPlanetId }: { progress: number; phase: string; toPlanetId: string; fromPlanetId: string }) {
  const toUrl = PLANET_TEXTURES[toPlanetId] ?? PLANET_TEXTURES.mercury ?? "/textures/planets/2k_mercury.jpg";
  const fromUrl = PLANET_TEXTURES[fromPlanetId] ?? PLANET_TEXTURES.mercury ?? "/textures/planets/2k_mercury.jpg";
  const toTex = useTexture(toUrl) as THREE.Texture;
  const fromTex = useTexture(fromUrl) as THREE.Texture;
  const planetRef = useRef<THREE.Mesh>(null);
  const fromRef = useRef<THREE.Mesh>(null);
  const engineRef = useRef<THREE.PointLight>(null);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (planetRef.current) {
      planetRef.current.rotation.y += dt * 0.06;
      // Approach: planet grows and comes closer
      const scale = 0.6 + progress * 2.4;
      planetRef.current.scale.setScalar(scale);
      planetRef.current.position.z = -18 + progress * 12;
      planetRef.current.position.y = 1.2 - progress * 0.3;
    }
    if (fromRef.current) {
      fromRef.current.rotation.y += dt * 0.03;
      const s = Math.max(0.05, 0.8 - progress * 0.9);
      fromRef.current.scale.setScalar(s);
      fromRef.current.position.z = 10 + progress * 18;
      fromRef.current.position.x = -3 - progress * 2;
    }
    if (engineRef.current) {
      const burn = phase === "burn" || phase === "approach" ? 2.2 : 0.8;
      engineRef.current.intensity = burn + Math.sin(t * 8) * 0.15;
    }
  });

  return (
    <group>
      {/* Destination planet */}
      <mesh ref={planetRef} position={[1.8, 1.2, -18]}>
        <sphereGeometry args={[2, 48, 48]} />
        <meshStandardMaterial map={toTex} roughness={0.85} metalness={0.02} />
      </mesh>
      {/* subtle destination glow */}
      <mesh position={[1.8, 1.2, -18.5]} scale={1 + progress * 2.2}>
        <sphereGeometry args={[2.3, 24, 24]} />
        <meshBasicMaterial color={getPlanetDef(toPlanetId)?.accent ?? "#7fdfff"} transparent opacity={0.05} />
      </mesh>

      {/* Departure planet receding */}
      <mesh ref={fromRef} position={[-3, -0.8, 10]}>
        <sphereGeometry args={[1.6, 32, 32]} />
        <meshStandardMaterial map={fromTex} roughness={0.9} metalness={0.02} />
      </mesh>

      {/* Cockpit interior suggestion (simple frame) */}
      <group position={[0, 0.2, 2.2]}>
        {/* canopy frame */}
        <mesh position={[0, 0.55, -0.2]}>
          <boxGeometry args={[3.2, 0.06, 0.06]} />
          <meshStandardMaterial color="#4a5a66" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[-1.6, 0.1, -0.2]}>
          <boxGeometry args={[0.06, 0.95, 0.06]} />
          <meshStandardMaterial color="#4a5a66" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[1.6, 0.1, -0.2]}>
          <boxGeometry args={[0.06, 0.95, 0.06]} />
          <meshStandardMaterial color="#4a5a66" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.35, 0]}>
          <boxGeometry args={[3.4, 0.18, 1.2]} />
          <meshStandardMaterial color="#2a333b" roughness={0.7} metalness={0.35} />
        </mesh>
        {/* console */}
        <mesh position={[0, -0.18, -0.25]}>
          <boxGeometry args={[1.8, 0.08, 0.5]} />
          <meshStandardMaterial color="#1f2a33" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, -0.12, -0.3]}>
          <boxGeometry args={[0.9, 0.02, 0.25]} />
          <meshStandardMaterial color="#0b2a33" emissive="#4de8ff" emissiveIntensity={0.8} roughness={0.2} metalness={0.2} />
        </mesh>
        {/* side lights */}
        <pointLight position={[-0.8, 0.1, -0.1]} intensity={0.6} color="#7fdfff" distance={2.5} />
        <pointLight position={[0.8, 0.1, -0.1]} intensity={0.6} color="#7fdfff" distance={2.5} />
      </group>

      {/* engine glow behind */}
      <pointLight ref={engineRef} position={[0, 0, 6]} intensity={1.2} color="#7fdfff" distance={12} />
    </group>
  );
}
