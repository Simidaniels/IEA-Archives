"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { ObstacleData } from "@/lib/flight-simulator/game-types";
import { mulberry32 } from "@/lib/flight-simulator/game-state";

const ROCK_TONES = ["#6e6257", "#7a7268", "#5d5850", "#84745f"] as const;

/** Deterministic hash of a vertex position so shared vertices deform together. */
function hashVertex(x: number, y: number, z: number, seed: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 0.137) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * One asteroid: a seeded, vertex-displaced icosahedron with flat shading.
 * A quarter of seeds get a small companion fragment fused to the main rock.
 */
export function Asteroid({
  data,
  registerRef,
}: {
  data: ObstacleData;
  registerRef: (id: number, group: THREE.Group | null) => void;
}) {
  const geometry = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const pos = geo.getAttribute("position") as THREE.BufferAttribute;
    const rand = mulberry32(data.seed);
    const stretch = 0.75 + rand() * 0.7;
    const vertex = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 1) {
      vertex.fromBufferAttribute(pos, i);
      const n = hashVertex(vertex.x, vertex.y, vertex.z, data.seed);
      const scale = 0.72 + n * 0.55;
      vertex.multiplyScalar(scale);
      vertex.x *= stretch;
      pos.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, [data.seed]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const tone = ROCK_TONES[data.seed % ROCK_TONES.length] ?? ROCK_TONES[0];
  const hasFragment = data.seed % 4 === 0;

  return (
    <group ref={(group) => registerRef(data.id, group)} scale={data.scale} position={[data.baseX, data.baseY, data.z]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={tone} roughness={0.96} metalness={0.06} flatShading />
      </mesh>
      {hasFragment ? (
        <mesh geometry={geometry} position={[0.85, 0.35, 0.25]} scale={0.42} rotation={[0.7, 1.9, 0.3]}>
          <meshStandardMaterial color={tone} roughness={0.96} metalness={0.06} flatShading />
        </mesh>
      ) : null}
    </group>
  );
}
