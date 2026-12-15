"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const ANOMALY_BOUNDS = { minX: -55, maxX: 55, minZ: -55, maxZ: 45 };

const STRUCTURE_POS = new THREE.Vector3(0, 0, -28);
const ALIEN_POS = new THREE.Vector3(6, 0, -22);

export function getAlienPosition() { return ALIEN_POS.clone(); }
export function getStructurePosition() { return STRUCTURE_POS.clone(); }

function hash2(x: number, z: number) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise2(x: number, z: number) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
function fbm(x: number, z: number) {
  let v = 0, a = 0.55, f = 0.06;
  for (let i = 0; i < 5; i++) { v += a * noise2(x * f, z * f); a *= 0.5; f *= 2.05; }
  return v;
}

export function sampleAnomalyHeight(x: number, z: number): number {
  let h = fbm(x, z) * 5.2;
  // gentle basin around spawn
  const ds = Math.hypot(x, z - 8);
  h += Math.max(0, 1 - ds / 18) * -0.8;
  // raised mound near structure
  const dSt = Math.hypot(x - STRUCTURE_POS.x, z - STRUCTURE_POS.z);
  h += Math.exp(-(dSt * dSt) / 120) * 1.8;
  // shallow channel
  h += Math.sin(x * 0.08 + 1.2) * Math.cos(z * 0.05) * 0.35;
  return h;
}

type Obstacle = { x: number; z: number; r: number };
const OBSTACLES: Obstacle[] = [
  { x: 0, z: -28, r: 4.2 }, // central structure base
  { x: 6, z: -22, r: 1.2 }, // alien area (soft)
  { x: -10, z: -10, r: 2.2 },
  { x: 14, z: -6, r: 2.0 },
  { x: -18, z: -24, r: 2.6 },
  { x: 20, z: -30, r: 2.4 },
  { x: -6, z: 10, r: 2.0 },
  { x: 10, z: 14, r: 1.8 },
];

export function resolveAnomalyCollisions(x: number, z: number, radius: number): { x: number; z: number } {
  let nx = x, nz = z;
  nx = Math.max(ANOMALY_BOUNDS.minX + radius, Math.min(ANOMALY_BOUNDS.maxX - radius, nx));
  nz = Math.max(ANOMALY_BOUNDS.minZ + radius, Math.min(ANOMALY_BOUNDS.maxZ - radius, nz));
  for (const o of OBSTACLES) {
    const dx = nx - o.x;
    const dz = nz - o.z;
    const d = Math.hypot(dx, dz);
    const min = o.r + radius;
    if (d < min && d > 0.0001) {
      const push = (min - d);
      nx += (dx / d) * push;
      nz += (dz / d) * push;
    }
  }
  return { x: nx, z: nz };
}

export function AnomalyTerrain() {
  const geom = useMemo(() => {
    const size = 140;
    const seg = 180;
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = sampleAnomalyHeight(x, z);
      pos.setY(i, y);
      // color by height / region
      const n = fbm(x * 2.3, z * 2.3);
      const dSt = Math.hypot(x - STRUCTURE_POS.x, z - STRUCTURE_POS.z);
      const near = Math.max(0, 1 - dSt / 30);
      const base = 0.16 + n * 0.12 + y * 0.01;
      c.setRGB(base * 0.55 + near * 0.05, base * 0.58 + near * 0.12, base * 0.62 + near * 0.18);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <mesh geometry={geom} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.96} metalness={0.06} />
      </mesh>
      {/* darker ground plane underlay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, 0]} receiveShadow>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial color="#0b1016" roughness={1} />
      </mesh>
    </group>
  );
}

export function AnomalySky() {
  return (
    <group>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[220, 32, 24]} />
        <meshBasicMaterial side={THREE.BackSide} color="#0a1018" />
      </mesh>
      {/* atmospheric haze */}
      <mesh position={[0, 18, -60]} rotation={[0, 0, 0]}>
        <planeGeometry args={[260, 60]} />
        <meshBasicMaterial color="#1a2a3a" transparent opacity={0.18} />
      </mesh>
      <fogExp2 attach="fog" args={["#0a121a", 0.012]} />
    </group>
  );
}

export function AlienFlora() {
  const items = useMemo(() => {
    const arr: { x: number; z: number; s: number; h: number; c: string }[] = [];
    for (let i = 0; i < 90; i++) {
      const x = (hash2(i, 7) - 0.5) * 100;
      const z = (hash2(i, 19) - 0.5) * 90 - 5;
      const dSt = Math.hypot(x - STRUCTURE_POS.x, z - STRUCTURE_POS.z);
      if (dSt < 7) continue;
      if (Math.hypot(x, z - 8) < 6) continue;
      arr.push({ x, z, s: 0.5 + hash2(i, 33) * 1.1, h: 0.8 + hash2(i, 44) * 2.2, c: i % 3 === 0 ? "#5a3a6e" : i % 3 === 1 ? "#2f5a63" : "#6a5a3a" });
    }
    return arr;
  }, []);
  return (
    <group>
      {items.map((it, i) => (
        <group key={i} position={[it.x, sampleAnomalyHeight(it.x, it.z), it.z]}>
          <mesh castShadow position={[0, it.h * 0.5, 0]}>
            <cylinderGeometry args={[0.02 * it.s, 0.08 * it.s, it.h, 6]} />
            <meshStandardMaterial color={it.c} roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, it.h, 0]}>
            <icosahedronGeometry args={[0.18 * it.s, 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#8a6ac0" : "#5ec4b8"} emissive={i % 2 === 0 ? "#3a1a60" : "#123a38"} emissiveIntensity={0.6} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function RockFormations() {
  const rocks = useMemo(() => {
    const arr: { x: number; z: number; sx: number; sy: number; sz: number; ry: number }[] = [];
    for (let i = 0; i < 70; i++) {
      const x = (hash2(i, 101) - 0.5) * 110;
      const z = (hash2(i, 131) - 0.5) * 100 - 5;
      const dSt = Math.hypot(x - STRUCTURE_POS.x, z - STRUCTURE_POS.z);
      if (dSt < 6) continue;
      arr.push({ x, z, sx: 0.6 + hash2(i, 151) * 2.2, sy: 0.4 + hash2(i, 161) * 1.8, sz: 0.6 + hash2(i, 171) * 1.8, ry: hash2(i, 181) * Math.PI * 2 });
    }
    return arr;
  }, []);
  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} castShadow receiveShadow position={[r.x, sampleAnomalyHeight(r.x, r.z) + r.sy * 0.35, r.z]} rotation={[0, r.ry, 0]} scale={[r.sx, r.sy, r.sz]}>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={i % 4 === 0 ? "#3a3f46" : "#2e343c"} roughness={0.95} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

export function UnidentifiedStructure({ glitchIntensity = 0 }: { glitchIntensity?: number }) {
  const ring = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ring.current) { ring.current.rotation.y = t * 0.15; ring.current.rotation.x = Math.sin(t * 0.2) * 0.08; }
    if (core.current) {
      const m = core.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 0.8 + Math.sin(t * 2.0) * 0.25 + glitchIntensity * 2.5;
    }
  });
  const baseY = sampleAnomalyHeight(STRUCTURE_POS.x, STRUCTURE_POS.z);
  return (
    <group position={[STRUCTURE_POS.x, baseY, STRUCTURE_POS.z]}>
      <pointLight position={[0, 5, 0]} color="#7ef6ff" intensity={6 + glitchIntensity * 12} distance={40} />
      {/* base plinth */}
      <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
        <cylinderGeometry args={[3.8, 4.6, 1.2, 8]} />
        <meshStandardMaterial color="#2a313a" roughness={0.8} metalness={0.2} />
      </mesh>
      {/* monolith */}
      <mesh castShadow receiveShadow position={[0, 3.8, 0]}>
        <boxGeometry args={[1.6, 5.8, 0.9]} />
        <meshStandardMaterial color="#1f2732" roughness={0.35} metalness={0.55} emissive="#0a1a24" emissiveIntensity={0.4} />
      </mesh>
      <mesh castShadow position={[0, 3.8, 0.48]}>
        <boxGeometry args={[1.0, 4.6, 0.08]} />
        <meshStandardMaterial color="#2a3a48" roughness={0.25} metalness={0.7} />
      </mesh>
      {/* inner glyph seam */}
      <mesh position={[0, 3.8, 0.53]}>
        <boxGeometry args={[0.08, 4.0, 0.02]} />
        <meshStandardMaterial color="#7ef6ff" emissive="#7ef6ff" emissiveIntensity={1.2 + glitchIntensity * 2} />
      </mesh>
      <mesh position={[0, 5.2, 0.53]}>
        <boxGeometry args={[0.7, 0.06, 0.02]} />
        <meshStandardMaterial color="#7ef6ff" emissive="#7ef6ff" emissiveIntensity={1.2 + glitchIntensity * 2} />
      </mesh>
      <mesh position={[0, 2.8, 0.53]}>
        <boxGeometry args={[0.5, 0.06, 0.02]} />
        <meshStandardMaterial color="#7ef6ff" emissive="#7ef6ff" emissiveIntensity={1.2 + glitchIntensity * 2} />
      </mesh>
      {/* floating ring */}
      <mesh ref={ring} position={[0, 5.2, 0]}>
        <torusGeometry args={[2.4, 0.07, 16, 80]} />
        <meshStandardMaterial color="#9befff" emissive="#6be9ff" emissiveIntensity={1.1 + glitchIntensity * 2.2} roughness={0.15} metalness={0.7} />
      </mesh>
      {/* core */}
      <mesh ref={core} position={[0, 5.2, 0]}>
        <octahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color="#bff8ff" emissive="#7ef6ff" emissiveIntensity={0.8} roughness={0.1} metalness={0.5} />
      </mesh>
      {/* side pylons */}
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} castShadow receiveShadow position={[x, 1.8, 1.2]} rotation={[0.08, 0, x > 0 ? -0.12 : 0.12]}>
          <boxGeometry args={[0.45, 3.2, 0.45]} />
          <meshStandardMaterial color="#2a333d" roughness={0.7} metalness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export function DistantLights() {
  const lights = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
    x: (hash2(i, 501) - 0.5) * 180,
    z: -40 - hash2(i, 511) * 90,
    y: 6 + hash2(i, 521) * 22,
    s: 0.12 + hash2(i, 531) * 0.25,
    c: i % 3 === 0 ? "#7ef6ff" : i % 3 === 1 ? "#b79cff" : "#ffd28a",
  })), []);
  return (
    <group>
      {lights.map((l, i) => (
        <mesh key={i} position={[l.x, l.y, l.z]}>
          <sphereGeometry args={[l.s, 8, 8]} />
          <meshBasicMaterial color={l.c} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
}

function rand01(seed: number) {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

export function AnomalyParticles({ intensity = 0 }: { intensity?: number }) {
  const count = 260;
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (rand01(i * 3 + 1) - 0.5) * 80;
      a[i * 3 + 1] = rand01(i * 3 + 2) * 10;
      a[i * 3 + 2] = (rand01(i * 3 + 3) - 0.5) * 80 - 10;
    }
    return a;
  }, []);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.01;
    const mat = ref.current.material as THREE.PointsMaterial;
    mat.opacity = 0.25 + intensity * 0.35;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#9befff" size={0.08} transparent opacity={0.25} sizeAttenuation />
    </points>
  );
}
