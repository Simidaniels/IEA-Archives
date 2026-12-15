"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const VENUS_BIKE_POS = new THREE.Vector3(4, 0, 5);
export const VENUS_ARTIFACT_POS = new THREE.Vector3(62, 0.4, -48);

export function sampleVenusHeight(x: number, z: number): number {
  let y =
    Math.sin(x * 0.045) * 1.6 +
    Math.cos(z * 0.055) * 1.3 +
    Math.sin((x + z) * 0.035) * 1.8 +
    Math.sin(x * 0.12 + 0.6) * 0.35 +
    Math.cos(z * 0.14 - 0.3) * 0.3;
  y += ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5) * 0.25;
  // volcanic basins / rises
  const crater = (cx:number,cz:number,r:number,depth:number)=>{const d=Math.hypot(x-cx,z-cz); if(d>r) return 0; const t=d/r; return Math.exp(-Math.pow((t-0.82)/0.08,2))*depth*0.35 + (-(1-Math.pow(t,1.6))*depth);};
  y += crater(62,-48,7.5,1.8); // artifact basin
  y += crater(-30,35,10,2.0);
  y += crater(20,60,8,1.4);
  y += crater(-55,-20,12,2.4);
  y += crater(85,10,9,1.6);
  y += crater(-10,-70,11,2.2);
  // a gentle ridge
  y += Math.max(0, 1.2 - Math.abs(x + 20) * 0.04) * Math.max(0, 1 - Math.abs(z - 10) * 0.015);
  // flatten landing pad
  const dShip = Math.hypot(x, z);
  const flatten = dShip < 10 ? 1 - dShip / 10 : 0;
  y = y * (1 - flatten * 0.92);
  // flatten around bike spawn
  const dBike = Math.hypot(x - VENUS_BIKE_POS.x, z - VENUS_BIKE_POS.z);
  const fb = dBike < 4 ? 1 - dBike / 4 : 0;
  y = y * (1 - fb * 0.9) + sampleBaseNear(x, z) * fb * 0.1;
  return y;
}

function sampleBaseNear(x:number,z:number){ return Math.sin(x*0.045)*1.6 + Math.cos(z*0.055)*1.3; }

type BoxCol = { minX: number; maxX: number; minZ: number; maxZ: number };
type CircleCol = { x: number; z: number; r: number };

export function resolveVenusCollisions(x: number, z: number, radius: number): { x: number; z: number } {
  const boxes: BoxCol[] = [
    { minX: -1.2, maxX: 1.2, minZ: -3.2, maxZ: 3.2 },
    { minX: -2.8, maxX: 2.8, minZ: -1.6, maxZ: 1.2 },
  ];
  for (const b of boxes) {
    const cx = Math.max(b.minX, Math.min(x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - cx; const dz = z - cz; const dist = Math.hypot(dx, dz);
    if (dist < radius && dist > 0.0001) { const push = radius - dist; x += (dx / dist) * push; z += (dz / dist) * push; }
    else if (dist <= 0.0001) { const left = x - b.minX; const right = b.maxX - x; const down = z - b.minZ; const up = b.maxZ - z; const minPen = Math.min(left, right, down, up); if (minPen === left) x = b.minX - radius; else if (minPen === right) x = b.maxX + radius; else if (minPen === down) z = b.minZ - radius; else z = b.maxZ + radius; }
  }
  const rocks: CircleCol[] = [
    { x: 12, z: 10, r: 1.6 }, { x: -18, z: -14, r: 1.8 }, { x: 30, z: -25, r: 2.2 }, { x: -35, z: 12, r: 2.0 },
    { x: 50, z: -20, r: 2.0 }, { x: -50, z: -35, r: 2.4 }, { x: 75, z: -30, r: 2.2 }, { x: -15, z: 45, r: 1.8 },
    { x: 40, z: 35, r: 2.1 }, { x: -60, z: 30, r: 2.3 }, { x: 25, z: -60, r: 2.0 },
  ];
  for (const rock of rocks) { const dx = x - rock.x; const dz = z - rock.z; const dist = Math.hypot(dx, dz); const minDist = radius + rock.r; if (dist < minDist && dist > 0.0001) { const push = (minDist - dist); x += (dx / dist) * push; z += (dz / dist) * push; } }
  return { x, z };
}

export function VenusTerrain() {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(320, 320, 180, 180);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    if (!pos) return g;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sampleVenusHeight(x, z);
      pos.setY(i, y);
      // warm volcanic palette: ochre / rust / dark basalt
      const n = ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5);
      const slope = Math.abs(y) * 0.02;
      const base = 0.36 + n * 0.05 - slope;
      c.setRGB(base + 0.18, base * 0.72 + 0.08, base * 0.42);
      // darker in basins
      if (y < -0.5) { c.multiplyScalar(0.78); }
      // lighter on ridges
      if (y > 1.8) { c.r += 0.06; c.g += 0.03; }
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <mesh geometry={geom} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.95} metalness={0.04} />
      </mesh>
      {/* distant haze mountains */}
      <mesh position={[0, -1.2, 0]} receiveShadow>
        <cylinderGeometry args={[150, 170, 8, 64, 1, true]} />
        <meshStandardMaterial color="#8a5a32" roughness={1} metalness={0.02} side={THREE.DoubleSide} />
      </mesh>
      <VenusRocks />
    </group>
  );
}

function VenusRocks() {
  const data = useMemo(() => {
    const items: { p: [number, number, number]; s: [number, number, number]; r: [number, number, number]; c: string }[] = [];
    const seed = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
    const colors = ["#6a4a32", "#7a5a3c", "#5a3e2a", "#8a6848", "#4a3426"];
    for (let i = 0; i < 140; i++) {
      const a = seed(i * 3 + 1) * Math.PI * 2;
      const d = 8 + seed(i * 3 + 2) * 110;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      if (Math.hypot(x, z) < 12) continue;
      if (Math.hypot(x - VENUS_BIKE_POS.x, z - VENUS_BIKE_POS.z) < 5) continue;
      if (Math.hypot(x - VENUS_ARTIFACT_POS.x, z - VENUS_ARTIFACT_POS.z) < 8) continue;
      const sx = 0.4 + seed(i * 7 + 1) * 2.2;
      const sy = 0.25 + seed(i * 7 + 2) * 1.4;
      const sz = 0.4 + seed(i * 7 + 3) * 2.0;
      const y = sampleVenusHeight(x, z);
      items.push({ p: [x, y + sy * 0.35, z], s: [sx, sy, sz], r: [seed(i * 5) * 0.5, seed(i * 5 + 1) * Math.PI, seed(i * 5 + 2) * 0.4], c: colors[i % colors.length]! });
    }
    return items;
  }, []);
  return (
    <group>
      {data.map((r, i) => (
        <mesh key={i} position={r.p} scale={r.s} rotation={r.r} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={r.c} roughness={1} metalness={0.03} />
        </mesh>
      ))}
    </group>
  );
}

export function VenusSky() {
  return (
    <group>
      {/* thick atmosphere dome */}
      <mesh>
        <sphereGeometry args={[220, 32, 16]} />
        <meshBasicMaterial color="#c98a3a" side={THREE.BackSide} />
      </mesh>
      {/* upper haze layers */}
      <mesh position={[0, 30, 0]}>
        <sphereGeometry args={[180, 24, 12]} />
        <meshBasicMaterial color="#e2b45a" transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>
      {/* sun diffused through clouds */}
      <mesh position={[70, 35, -90]}>
        <sphereGeometry args={[9, 20, 20]} />
        <meshBasicMaterial color="#ffe6a8" transparent opacity={0.7} />
      </mesh>
      <mesh position={[70, 35, -90]}>
        <sphereGeometry args={[18, 20, 20]} />
        <meshBasicMaterial color="#ffd27a" transparent opacity={0.18} />
      </mesh>
      {/* cloud bands (simple translucent planes/boxes) */}
      <CloudBand y={28} z={-40} scale={1} opacity={0.12} />
      <CloudBand y={34} z={20} scale={1.3} opacity={0.09} />
      <CloudBand y={24} z={70} scale={0.9} opacity={0.1} />
    </group>
  );
}

function CloudBand({ y, z, scale, opacity }: { y: number; z: number; scale: number; opacity: number }) {
  return (
    <mesh position={[0, y, z]} scale={[scale, 1, scale]}>
      <boxGeometry args={[180, 3, 28]} />
      <meshBasicMaterial color="#e8c47a" transparent opacity={opacity} />
    </mesh>
  );
}

function seeded(n: number) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function VenusDust() {
  const ref = useRef<THREE.Points>(null);
  const count = 250;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (seeded(i * 3 + 1) - 0.5) * 120;
      arr[i * 3 + 1] = seeded(i * 3 + 2) * 8;
      arr[i * 3 + 2] = (seeded(i * 3 + 3) - 0.5) * 120;
    }
    return arr;
  }, []);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.005;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.2;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e6c88a" size={0.12} transparent opacity={0.25} sizeAttenuation />
    </points>
  );
}

export function VenusArtifact({ position, revealed }: { position: THREE.Vector3; revealed: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.006;
    ref.current.position.y = position.y + Math.sin(state.clock.elapsedTime * 1.4) * 0.05;
  });
  return (
    <group ref={ref} position={[position.x, position.y, position.z]}>
      {/* partially buried alien-looking relic (original) */}
      <mesh castShadow position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.55, 0.7, 0.5, 8]} />
        <meshStandardMaterial color="#5a4a42" roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.55, 0]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#7a6a60" roughness={0.25} metalness={0.85} emissive="#ffb86a" emissiveIntensity={revealed ? 0.8 : 0.25} />
      </mesh>
      <mesh castShadow position={[0, 1.0, 0]} rotation={[0.4, 0.2, 0.1]}>
        <torusGeometry args={[0.32, 0.05, 10, 24]} />
        <meshStandardMaterial color="#8a7a6a" roughness={0.3} metalness={0.8} />
      </mesh>
      {/* signal glow */}
      <pointLight position={[0, 0.8, 0]} intensity={revealed ? 10 : 3} color="#ffbe7a" distance={10} />
      <mesh rotation-x={Math.PI / 2} position={[0, -0.05, 0]}>
        <ringGeometry args={[0.8, 0.95, 40]} />
        <meshBasicMaterial color="#ffbe7a" transparent opacity={revealed ? 0.55 : 0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
