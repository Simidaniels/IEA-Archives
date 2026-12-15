"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import type { Group, PointLight } from "three";

/**
 * IEA-EXPLORER-01 "The Wayfarer" — original procedural Three.js vessel and
 * environment for the extended Void Breach journey. The ship stays small
 * against the gateway/wormhole scale; the environment is the spectacle.
 *
 * Stage rig (driven by the Void Breach timeline):
 *  0 departure · 1 hyperdrive · 2 leaving the Multiverse · 3 wormhole
 *  appears · 4 traversal · 5 instability · 6 crash · 7 message (dark) ·
 *  8 arrival. Mounted only while the transition runs (lazy, client-side).
 */

interface RigTarget {
  pos: [number, number, number];
  scale: number;
  rotY: number;
  rotZ: number;
}

const RIG: RigTarget[] = [
  { pos: [-3.4, -1.1, -1], scale: 0.32, rotY: 0.7, rotZ: 0.1 }, // 0 departure, distant
  { pos: [-1.4, -0.4, -2], scale: 0.42, rotY: 0.4, rotZ: 0.05 }, // 1 hyperdrive acceleration
  { pos: [-0.2, -0.2, -3], scale: 0.45, rotY: 0.15, rotZ: 0 }, // 2 leaving the Multiverse
  { pos: [-0.5, -0.5, -2.5], scale: 0.48, rotY: 0.2, rotZ: 0.04 }, // 3 wormhole ahead
  { pos: [0, 0, -3], scale: 0.5, rotY: 0, rotZ: 0 }, // 4 inside the tunnel
  { pos: [0.15, 0.1, -2.6], scale: 0.5, rotY: 0.15, rotZ: 0.12 }, // 5 instability (jitter added live)
  { pos: [0.7, -0.5, 0.8], scale: 0.62, rotY: 0.4, rotZ: 0.9 }, // 6 crash tumble — the one permitted close shot
  { pos: [-2.4, -1.3, -2], scale: 0.42, rotY: 0.5, rotZ: 0.35 }, // 7 message — dark, near-still
  { pos: [2.0, 0.4, -2.5], scale: 0.45, rotY: -0.55, rotZ: 0.18 }, // 8 arrival, damaged tilt
];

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

/** Ambient dust whose density of light falls away as the Multiverse is left behind. */
function DustField({ stage }: { stage: number }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const { positions, colors } = useMemo(() => {
    const rand = mulberry32(901);
    const count = 550;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cyan = new THREE.Color("#4de8ff");
    const violet = new THREE.Color("#8b5cf6");
    const silver = new THREE.Color("#cfd6ea");
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 16;
      positions[i * 3 + 1] = (rand() - 0.5) * 10;
      positions[i * 3 + 2] = -rand() * 9 - 1;
      const pick = rand();
      const color = pick > 0.75 ? silver : pick > 0.4 ? violet : cyan;
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    return { positions, colors };
  }, []);

  useFrame((_, delta) => {
    if (points.current) points.current.rotation.z += delta * 0.012;
    if (material.current) {
      const target = stage === 2 ? 0.35 : stage === 3 ? 0.25 : stage === 6 ? 0.15 : stage === 7 ? 0.05 : stage === 8 ? 0.7 : 0.8;
      material.current.opacity += (target - material.current.opacity) * 0.03;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        size={0.035}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Streaming star streaks: slow drift normally, stretched rush in hyperdrive/traversal. */
function StarStreaks({ stage }: { stage: number }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const positions = useMemo(() => {
    const rand = mulberry32(451);
    const count = 420;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 1 + rand() * 7;
      const angle = rand() * Math.PI * 2;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = Math.sin(angle) * radius;
      arr[i * 3 + 2] = -rand() * 30;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const obj = points.current;
    if (!obj) return;
    const speed = stage === 1 || stage === 2 || stage === 4 ? 26 : stage === 5 ? 11 : stage === 3 ? 5 : 0.8;
    const attr = obj.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 2; i < arr.length; i += 3) {
      arr[i]! += speed * delta;
      if (arr[i]! > 6) arr[i]! -= 30;
    }
    attr.needsUpdate = true;
    if (material.current) {
      const targetSize = stage === 1 || stage === 2 ? 0.11 : stage === 4 ? 0.085 : 0.04;
      const targetOpacity = stage === 7 ? 0.12 : stage === 6 ? 0.3 : 0.9;
      material.current.size += (targetSize - material.current.size) * 0.05;
      material.current.opacity += (targetOpacity - material.current.opacity) * 0.05;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        size={0.04}
        color="#bfe9ff"
        transparent
        opacity={0.9}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** The wormhole: layered rotating rings around a dark centre, far ahead of the ship. */
function Wormhole({ stage }: { stage: number }) {
  const group = useRef<Group>(null);
  const rings = useMemo(
    () =>
      [
        { radius: 2.3, color: "#4de8ff", opacity: 0.85 },
        { radius: 2.9, color: "#8b5cf6", opacity: 0.7 },
        { radius: 3.6, color: "#4de8ff", opacity: 0.5 },
        { radius: 4.4, color: "#e14fd0", opacity: 0.38 },
        { radius: 5.3, color: "#8b5cf6", opacity: 0.28 },
        { radius: 6.3, color: "#4de8ff", opacity: 0.18 },
      ] as const,
    [],
  );

  useFrame((state, delta) => {
    const obj = group.current;
    if (!obj) return;
    const active = stage >= 3 && stage <= 6;
    obj.visible = active;
    if (!active) return;
    const t = state.clock.elapsedTime;
    const speed = stage === 3 ? 0.25 : stage === 4 ? 0.85 : stage === 5 ? 0.5 + Math.sin(t * 7) * 0.45 : 0.3;
    obj.rotation.z += delta * speed;
    const targetScale = stage === 3 ? 0.8 : stage === 4 ? 1.05 : stage === 5 ? 1.12 : 0.85;
    const next = obj.scale.x + (targetScale - obj.scale.x) * 0.04;
    obj.scale.setScalar(next);
    obj.rotation.x = stage === 5 ? Math.sin(t * 2.3) * 0.14 : stage === 6 ? 0.2 : 0.06;
    obj.rotation.y = stage === 5 ? Math.cos(t * 1.9) * 0.12 : 0;
  });

  return (
    <group ref={group} position={[0, 0, -7]} visible={false}>
      {rings.map((ring, index) => (
        <mesh key={ring.radius} rotation={[0, 0, index * 0.35]}>
          <torusGeometry args={[ring.radius, 0.035, 10, 128]} />
          <meshBasicMaterial color={ring.color} transparent opacity={ring.opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
      <mesh position={[0, 0, -0.4]}>
        <circleGeometry args={[2.15, 64]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.96} />
      </mesh>
      <mesh position={[0, 0, -0.2]}>
        <ringGeometry args={[2.15, 2.32, 64]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Wayfarer({ stage }: { stage: number }) {
  const group = useRef<Group>(null);
  const engineGlow = useRef<THREE.MeshBasicMaterial>(null);
  const engineLight = useRef<PointLight>(null);
  const ringMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const shieldMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const redLight = useRef<THREE.MeshStandardMaterial>(null);
  const greenLight = useRef<THREE.MeshStandardMaterial>(null);
  const whiteLight = useRef<THREE.MeshStandardMaterial>(null);
  const reduced = useReducedMotion();

  useFrame((state, delta) => {
    const ship = group.current;
    if (!ship) return;
    const t = state.clock.elapsedTime;
    const rig = RIG[stage] ?? RIG[0]!;
    const damp = 1 - Math.exp(-2.2 * Math.max(delta, 0.001));

    ship.position.x += (rig.pos[0] - ship.position.x) * damp;
    ship.position.y += (rig.pos[1] - ship.position.y) * damp;
    ship.position.z += (rig.pos[2] - ship.position.z) * damp;

    let rotZ = rig.rotZ;
    if (!reduced && stage === 5) {
      rotZ += Math.sin(t * 13) * 0.07 + Math.sin(t * 23) * 0.03;
      ship.position.y += Math.sin(t * 19) * 0.0035;
      ship.position.x += Math.cos(t * 15) * 0.003;
    }
    if (!reduced && stage === 6) {
      // Crash tumble: continuous roll while the wreck drifts.
      ship.rotation.x += delta * 2.1;
    } else if (ship.rotation.x > 0.01 || ship.rotation.x < -0.01) {
      ship.rotation.x += (0 - ship.rotation.x) * damp;
    }
    if (!reduced && stage === 3) {
      rotZ += Math.sin(t * 9) * 0.03;
    }
    ship.rotation.y += (rig.rotY - ship.rotation.y) * damp;
    ship.rotation.z += (rotZ - ship.rotation.z) * damp;
    const nextScale = ship.scale.x + (rig.scale - ship.scale.x) * damp;
    ship.scale.setScalar(nextScale);

    // Engine/light behaviour per stage: spool, burst, fight, sputter, dark, recover.
    let glow: number;
    switch (stage) {
      case 0:
        glow = 0.35 + Math.sin(t * 2) * 0.06;
        break;
      case 1:
        glow = 0.85 + Math.sin(t * 9) * 0.08;
        break;
      case 2:
        glow = 0.65;
        break;
      case 5:
        glow = 0.5 + (Math.sin(t * 31) * 0.5 + Math.sin(t * 47) * 0.3) * 0.35;
        break;
      case 6:
        glow = Math.abs(Math.sin(t * 3.7)) < 0.35 ? 0.06 : 0.3; // failing engines
        break;
      case 7:
        glow = 0.04;
        break;
      case 8:
        glow = 0.22 + Math.sin(t * 1.6) * 0.05; // damaged, recovering
        break;
      default:
        glow = 0.55;
    }
    if (engineGlow.current) engineGlow.current.opacity = THREE.MathUtils.clamp(glow, 0.03, 0.95);
    if (engineLight.current) engineLight.current.intensity = 4 + glow * 16;

    if (ringMaterial.current) {
      ringMaterial.current.emissiveIntensity =
        stage === 5 ? 1.7 + Math.sin(t * 8) * 0.7 : stage >= 2 ? 1.2 : 0.9;
    }
    if (shieldMaterial.current) {
      const shieldTarget = stage === 5 || stage === 6 ? 0.22 : 0;
      shieldMaterial.current.opacity += (shieldTarget - shieldMaterial.current.opacity) * damp;
    }
    const blink = (phase: number) => (Math.sin(t * 4 + phase) > 0.3 ? 2.6 : 0.15);
    if (stage === 7) {
      // Message hold: remaining lights flicker weakly and irregularly.
      const weak = Math.sin(t * 13) + Math.sin(t * 7.3) > 1.2 ? 0.9 : 0.08;
      if (redLight.current) redLight.current.emissiveIntensity = weak;
      if (greenLight.current) greenLight.current.emissiveIntensity = 0;
      if (whiteLight.current) whiteLight.current.emissiveIntensity = weak * 0.7;
    } else if (stage === 8) {
      // Damaged arrival: red flickers, green is dead, mast light steady-dim.
      if (redLight.current) redLight.current.emissiveIntensity = Math.sin(t * 11) > 0.2 ? 1.6 : 0.2;
      if (greenLight.current) greenLight.current.emissiveIntensity = 0;
      if (whiteLight.current) whiteLight.current.emissiveIntensity = 0.8;
    } else {
      if (redLight.current) redLight.current.emissiveIntensity = blink(0);
      if (greenLight.current) greenLight.current.emissiveIntensity = blink(2.1);
      if (whiteLight.current) whiteLight.current.emissiveIntensity = blink(4.2);
    }
  });

  return (
    <group ref={group} position={RIG[0]!.pos} scale={RIG[0]!.scale}>
      {/* Main hull */}
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <capsuleGeometry args={[0.42, 2.2, 6, 20]} />
        <meshStandardMaterial color="#8fa3bf" metalness={0.85} roughness={0.35} />
      </mesh>
      {/* Nose cone */}
      <mesh position={[1.85, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.4, 1.15, 24]} />
        <meshStandardMaterial color="#aebfd6" metalness={0.9} roughness={0.28} />
      </mesh>
      {/* Canopy */}
      <mesh position={[1.15, 0.3, 0]} scale={[1.25, 0.55, 0.72]}>
        <sphereGeometry args={[0.42, 24, 18]} />
        <meshStandardMaterial
          color="#0b2f3f"
          metalness={0.4}
          roughness={0.15}
          emissive="#155e75"
          emissiveIntensity={0.7}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Engine block */}
      <mesh position={[-1.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.58, 0.68, 0.95, 24]} />
        <meshStandardMaterial color="#2a3448" metalness={0.8} roughness={0.45} />
      </mesh>
      {/* Engine glow cone */}
      <mesh position={[-2.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.36, 1.6, 20]} />
        <meshBasicMaterial
          ref={engineGlow}
          color="#67e8f9"
          transparent
          opacity={0.4}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <pointLight ref={engineLight} position={[-2, 0, 0]} color="#4de8ff" intensity={8} distance={9} />
      {/* Dimensional lattice ring */}
      <mesh position={[0.45, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.8, 0.07, 12, 48]} />
        <meshStandardMaterial
          ref={ringMaterial}
          color="#134e5e"
          metalness={0.7}
          roughness={0.3}
          emissive="#22b8d4"
          emissiveIntensity={0.9}
        />
      </mesh>
      {/* Stabiliser fins */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle) => (
        <mesh
          key={angle}
          position={[-0.95, Math.sin(angle) * 0.55, Math.cos(angle) * 0.55]}
          rotation={[angle, 0, 0]}
        >
          <boxGeometry args={[1.15, 0.95, 0.07]} />
          <meshStandardMaterial color="#3d4a63" metalness={0.8} roughness={0.4} />
        </mesh>
      ))}
      {/* Sensor pods */}
      {([0.55, -0.55] as const).map((offset) => (
        <mesh key={offset} position={[0.95, offset * 0.45, offset]} rotation={[0, 0, -Math.PI / 2]}>
          <capsuleGeometry args={[0.13, 0.55, 4, 12]} />
          <meshStandardMaterial color="#5b6b86" metalness={0.85} roughness={0.35} />
        </mesh>
      ))}
      {/* Dorsal sensor mast */}
      <mesh position={[0.3, 0.62, 0]}>
        <cylinderGeometry args={[0.045, 0.06, 0.55, 10]} />
        <meshStandardMaterial color="#93a5c0" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[0.3, 0.95, 0]}>
        <sphereGeometry args={[0.09, 16, 12]} />
        <meshStandardMaterial ref={whiteLight} color="#111827" emissive="#ffffff" emissiveIntensity={2} />
      </mesh>
      {/* Navigation lights: port red, starboard green */}
      <mesh position={[-0.95, 0.62, 0.62]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial ref={redLight} color="#1a0b12" emissive="#ff4d6d" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-0.95, -0.62, 0.62]}>
        <sphereGeometry args={[0.07, 12, 10]} />
        <meshStandardMaterial ref={greenLight} color="#0b1a12" emissive="#34d399" emissiveIntensity={2} />
      </mesh>
      {/* I.E.A. identity stripes */}
      {[0.15, 0.3, 0.45].map((offset) => (
        <mesh key={offset} position={[offset, 0.34, 0.3]} rotation={[0, 0, -Math.PI / 2]}>
          <boxGeometry args={[0.08, 0.02, 0.34]} />
          <meshBasicMaterial color="#e9edf9" transparent opacity={0.85} />
        </mesh>
      ))}
      {/* Dimensional shield bubble (resistance stages) */}
      <mesh>
        <sphereGeometry args={[2.1, 24, 18]} />
        <meshBasicMaterial
          ref={shieldMaterial}
          color="#4de8ff"
          transparent
          opacity={0}
          wireframe
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/** Lazily-mounted Wayfarer scene for the Void Breach stages. */
export default function WayfarerScene({ stage }: { stage: number }) {
  /* Pull the camera back on portrait viewports so the vessel stays framed
     (and small) on mobile; updated on resize only. */
  const [cameraZ, setCameraZ] = useState(7);
  useEffect(() => {
    const update = () => setCameraZ(window.innerWidth / Math.max(window.innerHeight, 1) < 1 ? 10.5 : 7);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0.5, cameraZ], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 6, 4]} intensity={1.3} color="#cfe8ff" />
      <pointLight position={[-6, -2, -3]} intensity={14} distance={24} color="#8b5cf6" />
      <DustField stage={stage} />
      <StarStreaks stage={stage} />
      <Wormhole stage={stage} />
      <Wayfarer stage={stage} />
    </Canvas>
  );
}
