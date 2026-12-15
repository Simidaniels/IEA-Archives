"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mulberry32 } from "@/lib/flight-simulator/game-state";
import type { ObstacleData } from "@/lib/flight-simulator/game-types";

type Register = (id: number, group: THREE.Group | null) => void;

function seededRotation(seed: number): [number, number, number] {
  const rand = mulberry32(seed);
  return [rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2];
}

/** A torn hull panel with frame rails, conduit and one dead marker light. */
export function DebrisPanel({ data, registerRef }: { data: ObstacleData; registerRef: Register }) {
  const rotation = useMemo(() => seededRotation(data.seed), [data.seed]);
  return (
    <group ref={(g) => registerRef(data.id, g)} scale={data.scale} rotation={rotation} position={[data.baseX, data.baseY, data.z]}>
      <mesh>
        <boxGeometry args={[2.7, 1.7, 0.09]} />
        <meshStandardMaterial color="#4d5664" metalness={0.68} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[2.75, 0.12, 0.16]} />
        <meshStandardMaterial color="#333c4a" metalness={0.7} roughness={0.48} />
      </mesh>
      <mesh position={[-1.15, -0.2, 0.1]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[0.9, 0.55, 0.07]} />
        <meshStandardMaterial color="#5d6878" metalness={0.65} roughness={0.52} />
      </mesh>
      {/* conduit running along the panel */}
      <mesh position={[0.4, -0.55, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 2.2, 10]} />
        <meshStandardMaterial color="#2c3542" metalness={0.75} roughness={0.45} />
      </mesh>
      {/* greeble boxes */}
      <mesh position={[-0.8, 0.45, 0.14]}>
        <boxGeometry args={[0.5, 0.34, 0.22]} />
        <meshStandardMaterial color="#404a5a" metalness={0.7} roughness={0.5} />
      </mesh>
      <mesh position={[0.95, 0.3, -0.1]}>
        <boxGeometry args={[0.42, 0.3, 0.18]} />
        <meshStandardMaterial color="#39434f" metalness={0.7} roughness={0.5} />
      </mesh>
      {/* dead red marker light */}
      <mesh position={[1.25, -0.72, 0.08]}>
        <sphereGeometry args={[0.07, 10, 8]} />
        <meshStandardMaterial color="#14060a" emissive="#ff2d4d" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

/** A shattered satellite: bus, two solar wings, dish and whip antenna. */
export function SatelliteFragment({ data, registerRef }: { data: ObstacleData; registerRef: Register }) {
  const rotation = useMemo(() => seededRotation(data.seed + 7), [data.seed]);
  return (
    <group ref={(g) => registerRef(data.id, g)} scale={data.scale} rotation={rotation} position={[data.baseX, data.baseY, data.z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.55, 1.25, 16]} />
        <meshStandardMaterial color="#6d7684" metalness={0.7} roughness={0.45} />
      </mesh>
      {/* gold-foil wrapped equipment deck remnant */}
      <mesh position={[0, 0.52, 0.3]}>
        <boxGeometry args={[0.8, 0.24, 0.7]} />
        <meshStandardMaterial color="#8a6d3f" metalness={0.75} roughness={0.5} />
      </mesh>
      {([1, -1] as const).map((side) => (
        <group key={side} position={[side * 1.85, 0, 0]} rotation={[0, 0, side * 0.08]}>
          <mesh>
            <boxGeometry args={[2.5, 0.05, 1.05]} />
            <meshStandardMaterial color="#1d2f4a" metalness={0.6} roughness={0.38} />
          </mesh>
          <mesh position={[side * -0.4, 0.04, 0]}>
            <boxGeometry args={[1.6, 0.03, 0.12]} />
            <meshStandardMaterial color="#41597c" metalness={0.65} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* bent dish */}
      <mesh position={[0, 0.75, -0.25]} rotation={[0.8, 0.2, 0]}>
        <coneGeometry args={[0.58, 0.4, 20, 1, true]} />
        <meshStandardMaterial color="#9aa3b1" metalness={0.65} roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.3, -0.75, 0.1]} rotation={[0, 0, 2.6]}>
        <cylinderGeometry args={[0.02, 0.035, 1.1, 8]} />
        <meshStandardMaterial color="#aab3c0" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
}

/**
 * A large derelict exploration hull: snapped in two, one wing torn off,
 * running lights dead except for one dim amber emergency beacon that
 * stutters irregularly. Visually distinct from rocks by its intact
 * engineered surfaces and scale.
 */
export function DerelictSpacecraft({ data, registerRef }: { data: ObstacleData; registerRef: Register }) {
  const rotation = useMemo(() => seededRotation(data.seed + 13), [data.seed]);
  const beacon = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (!beacon.current) return;
    const t = state.clock.elapsedTime;
    const burst = Math.sin(t * 1.7) + Math.sin(t * 4.3) * 0.6 + Math.sin(t * 11.7) * 0.35;
    beacon.current.emissiveIntensity = burst > 0.9 ? 1.8 : 0.08;
  });

  return (
    <group ref={(g) => registerRef(data.id, g)} scale={data.scale} rotation={rotation} position={[data.baseX, data.baseY, data.z]}>
      {/* forward hull section, wrenched at the break */}
      <group position={[0, 0.15, -1.5]} rotation={[0.1, 0.22, 0.08]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.68, 2.1, 6, 18]} />
          <meshStandardMaterial color="#5f6a7a" metalness={0.6} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.45, -0.7]} scale={[0.75, 0.45, 1.2]}>
          <sphereGeometry args={[0.55, 18, 12]} />
          <meshStandardMaterial color="#0d1c26" metalness={0.4} roughness={0.3} emissive="#0e3a47" emissiveIntensity={0.25} />
        </mesh>
        {/* snapped wing stub */}
        <mesh position={[1.25, -0.1, 0.7]} rotation={[0, -0.35, 0.12]}>
          <boxGeometry args={[1.6, 0.08, 0.85]} />
          <meshStandardMaterial color="#46536a" metalness={0.62} roughness={0.52} />
        </mesh>
      </group>
      {/* aft section drifting off the fracture line */}
      <group position={[0.55, -0.3, 1.9]} rotation={[-0.14, -0.3, 0.22]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.78, 0.62, 1.9, 18]} />
          <meshStandardMaterial color="#525f72" metalness={0.62} roughness={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.25]}>
          <cylinderGeometry args={[0.34, 0.5, 0.55, 18, 1, true]} />
          <meshStandardMaterial color="#232b38" metalness={0.75} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.55, -0.4]} rotation={[0, 0, 0.4]}>
          <boxGeometry args={[0.08, 0.9, 0.9]} />
          <meshStandardMaterial color="#3a4759" metalness={0.65} roughness={0.5} />
        </mesh>
      </group>
      {/* fracture spar connecting the two sections */}
      <mesh position={[0.25, -0.05, 0.25]} rotation={[0.5, 0.35, 0]}>
        <cylinderGeometry args={[0.09, 0.13, 1.4, 8]} />
        <meshStandardMaterial color="#39434f" metalness={0.7} roughness={0.55} />
      </mesh>
      {/* emergency beacon */}
      <mesh position={[-0.2, 0.95, -0.9]}>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial ref={beacon} color="#140d06" emissive="#ffb454" emissiveIntensity={0.4} />
      </mesh>
      {/* scorched panel */}
      <mesh position={[0.62, 0.2, -1.6]} rotation={[0, 0.2, 0.1]}>
        <boxGeometry args={[0.04, 0.5, 1.1]} />
        <meshStandardMaterial color="#1c2026" metalness={0.4} roughness={0.8} />
      </mesh>
    </group>
  );
}
