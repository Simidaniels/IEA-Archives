"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import type { Group, Points } from "three";
import * as THREE from "three";

function mulberry32(seed: number): () => number {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Particles({ count = 900 }: { count?: number }) {
  const points = useRef<Points>(null);
  const reduced = useReducedMotion();

  const { positions, colors } = useMemo(() => {
    const rand = mulberry32(2847);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const magenta = new THREE.Color("#e14fd0");
    const cyan = new THREE.Color("#4de8ff");
    const violet = new THREE.Color("#8b5cf6");

    for (let i = 0; i < count; i += 1) {
      const radius = 1.6 + rand() * 2.6;
      const angle = rand() * Math.PI * 2;
      const height = (rand() - 0.5) * 1.1;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      const pick = rand();
      const color = pick > 0.8 ? magenta : pick > 0.45 ? violet : cyan;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    return { positions, colors };
  }, [count]);

  useFrame((_, delta) => {
    if (reduced || !points.current) return;
    points.current.rotation.y += delta * 0.045;
    points.current.rotation.z += delta * 0.008;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.022}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function PortalRings() {
  const group = useRef<Group>(null);
  const reduced = useReducedMotion();

  useFrame((state, delta) => {
    if (reduced || !group.current) return;
    group.current.rotation.z += delta * 0.05;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.08;
  });

  return (
    <group ref={group} rotation={[Math.PI / 2.2, 0, 0]}>
      {[
        { radius: 1.35, color: "#4de8ff", opacity: 0.85, width: 0.012 },
        { radius: 1.62, color: "#8b5cf6", opacity: 0.55, width: 0.008 },
        { radius: 1.95, color: "#e14fd0", opacity: 0.35, width: 0.006 },
      ].map((ring) => (
        <mesh key={ring.radius}>
          <torusGeometry args={[ring.radius, ring.width, 16, 160]} />
          <meshBasicMaterial color={ring.color} transparent opacity={ring.opacity} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
}

function ApertureCore() {
  const mesh = useRef<THREE.Mesh>(null);
  const reduced = useReducedMotion();

  useFrame((state) => {
    if (reduced || !mesh.current) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
    mesh.current.scale.setScalar(pulse);
  });

  return (
    <mesh ref={mesh} rotation={[Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.62, 96]} />
      <meshBasicMaterial color="#081228" transparent opacity={0.9} />
    </mesh>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <ApertureCore />
      <PortalRings />
      <Particles />
    </>
  );
}

/** Three.js portal. Loaded only on the homepage, client-side, after mount. */
export default function PortalScene() {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 4.2], fov: 46 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Scene />
    </Canvas>
  );
}
