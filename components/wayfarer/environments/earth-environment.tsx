"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const EARTH_INSTALLATION_POS = new THREE.Vector3(55, 0, 42);
// Relay is just outside the building entrance so the player can interact with it.
export const EARTH_RELAY_POS = new THREE.Vector3(55, 0.4, 46.2);

export function sampleEarthHeight(x: number, z: number): number {
  let y =
    Math.sin(x * 0.04) * 2.0 +
    Math.cos(z * 0.05) * 1.6 +
    Math.sin((x + z) * 0.03) * 1.4 +
    Math.sin(x * 0.11 + 0.4) * 0.35;
  y += ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5) * 0.2;
  // gentle hills
  y += hill(x, z, -40, -30, 18, 2.5);
  y += hill(x, z, 70, -20, 22, 3.0);
  y += hill(x, z, -20, 70, 16, 2.2);
  // valley flatten near lake
  const dLake = Math.hypot(x - (-35), z - 35);
  if (dLake < 18) {
    const t = dLake / 18;
    y = y * t + (-0.6) * (1 - t);
  }
  // flatten landing pad
  const dShip = Math.hypot(x, z);
  const flatten = dShip < 10 ? 1 - dShip / 10 : 0;
  y = y * (1 - flatten * 0.92);
  // flatten around installation
  const dInst = Math.hypot(x - EARTH_INSTALLATION_POS.x, z - EARTH_INSTALLATION_POS.z);
  const fi = dInst < 10 ? 1 - dInst / 10 : 0;
  y = y * (1 - fi * 0.95) + 0.4 * fi;
  return y;
}
function hill(x:number,z:number,cx:number,cz:number,r:number,h:number){
  const d = Math.hypot(x-cx, z-cz);
  if (d > r) return 0;
  const t = 1 - d / r;
  return t * t * h;
}

type BoxCol = { minX: number; maxX: number; minZ: number; maxZ: number };
type CircleCol = { x: number; z: number; r: number };

export function resolveEarthCollisions(x: number, z: number, radius: number): { x: number; z: number } {
  const boxes: BoxCol[] = [
    { minX: -1.2, maxX: 1.2, minZ: -3.2, maxZ: 3.2 },
    { minX: -2.8, maxX: 2.8, minZ: -1.6, maxZ: 1.2 },
    // installation structures (leave doorway gap at front center)
    { minX: EARTH_INSTALLATION_POS.x - 4.2, maxX: EARTH_INSTALLATION_POS.x - 0.9, minZ: EARTH_INSTALLATION_POS.z - 3.2, maxZ: EARTH_INSTALLATION_POS.z + 3.2 },
    { minX: EARTH_INSTALLATION_POS.x + 0.9, maxX: EARTH_INSTALLATION_POS.x + 4.2, minZ: EARTH_INSTALLATION_POS.z - 3.2, maxZ: EARTH_INSTALLATION_POS.z + 3.2 },
    { minX: EARTH_INSTALLATION_POS.x - 0.9, maxX: EARTH_INSTALLATION_POS.x + 0.9, minZ: EARTH_INSTALLATION_POS.z - 3.2, maxZ: EARTH_INSTALLATION_POS.z + 1.8 },
  ];
  for (const b of boxes) {
    const cx = Math.max(b.minX, Math.min(x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - cx; const dz = z - cz; const dist = Math.hypot(dx, dz);
    if (dist < radius && dist > 0.0001) { const push = radius - dist; x += (dx / dist) * push; z += (dz / dist) * push; }
    else if (dist <= 0.0001) { const left = x - b.minX; const right = b.maxX - x; const down = z - b.minZ; const up = b.maxZ - z; const minPen = Math.min(left, right, down, up); if (minPen === left) x = b.minX - radius; else if (minPen === right) x = b.maxX + radius; else if (minPen === down) z = b.minZ - radius; else z = b.maxZ + radius; }
  }
  const rocks: CircleCol[] = [
    { x: 12, z: 14, r: 1.2 }, { x: -18, z: -14, r: 1.5 }, { x: 30, z: -25, r: 1.8 }, { x: -35, z: 12, r: 1.6 },
    { x: 70, z: 20, r: 1.8 }, { x: -55, z: -35, r: 2.0 }, { x: -10, z: 55, r: 1.5 }, { x: 40, z: 65, r: 1.6 },
  ];
  // trees as colliders too (trunks)
  const trees = getTreeData();
  for (const t of trees) { rocks.push({ x: t.p[0], z: t.p[2], r: 0.6 }); }
  for (const rock of rocks) { const dx = x - rock.x; const dz = z - rock.z; const dist = Math.hypot(dx, dz); const minDist = radius + rock.r; if (dist < minDist && dist > 0.0001) { const push = (minDist - dist); x += (dx / dist) * push; z += (dz / dist) * push; } }
  return { x, z };
}

export function EarthTerrain() {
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
      const y = sampleEarthHeight(x, z);
      pos.setY(i, y);
      const n = ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5);
      // color by height: low = sandy/earth, mid = grass, high = rock
      if (y < -0.2) {
        c.setRGB(0.38 + n*0.03, 0.34 + n*0.03, 0.24);
      } else if (y < 1.2) {
        c.setRGB(0.28 + n*0.04, 0.42 + n*0.05, 0.22 + n*0.02); // grass
      } else if (y < 3.0) {
        c.setRGB(0.34 + n*0.04, 0.40 + n*0.03, 0.26 + n*0.02); // dry grass
      } else {
        c.setRGB(0.46 + n*0.03, 0.44 + n*0.03, 0.40 + n*0.03); // rock
      }
      // near installation a bit worn
      const dInst = Math.hypot(x - EARTH_INSTALLATION_POS.x, z - EARTH_INSTALLATION_POS.z);
      if (dInst < 12) { c.lerp(new THREE.Color("#7a7265"), (1 - dInst/12) * 0.45); }
      colors[i*3]=c.r; colors[i*3+1]=c.g; colors[i*3+2]=c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <mesh geometry={geom} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={1} metalness={0.02} />
      </mesh>
      {/* distant hills */}
      <mesh position={[0, -1.5, 0]} receiveShadow>
        <cylinderGeometry args={[150, 170, 10, 64, 1, true]} />
        <meshStandardMaterial color="#6f7a62" roughness={1} metalness={0.02} side={THREE.DoubleSide} />
      </mesh>
      <EarthRocks />
      <EarthTrees />
      <Lake />
      <ResearchInstallation />
    </group>
  );
}

function EarthRocks() {
  const data = useMemo(() => {
    const items: { p: [number, number, number]; s: [number, number, number]; r: [number, number, number]; c: string }[] = [];
    const seed = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
    const colors = ["#7a7a72", "#8a8a80", "#6a6a64", "#9a968c"];
    for (let i = 0; i < 70; i++) {
      const a = seed(i * 3 + 1) * Math.PI * 2;
      const d = 10 + seed(i * 3 + 2) * 100;
      const x = Math.cos(a) * d; const z = Math.sin(a) * d;
      if (Math.hypot(x, z) < 12) continue;
      if (Math.hypot(x - EARTH_INSTALLATION_POS.x, z - EARTH_INSTALLATION_POS.z) < 14) continue;
      const sx = 0.4 + seed(i * 7 + 1) * 1.8; const sy = 0.25 + seed(i * 7 + 2) * 1.1; const sz = 0.4 + seed(i * 7 + 3) * 1.5;
      const y = sampleEarthHeight(x, z);
      items.push({ p: [x, y + sy * 0.35, z], s: [sx, sy, sz], r: [seed(i * 5) * 0.5, seed(i * 5 + 1) * Math.PI, seed(i * 5 + 2) * 0.4], c: colors[i % colors.length]! });
    }
    return items;
  }, []);
  return <group>{data.map((r, i) => (<mesh key={i} position={r.p} scale={r.s} rotation={r.r} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} /><meshStandardMaterial color={r.c} roughness={1} metalness={0.03} /></mesh>))}</group>;
}

type TreeItem = { p: [number, number, number]; s: number };
function getTreeData(): TreeItem[] {
  const items: TreeItem[] = [];
  const seed = (n: number) => { const v = Math.sin(n * 91.7) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < 90; i++) {
    const a = seed(i * 4 + 1) * Math.PI * 2;
    const d = 14 + seed(i * 4 + 2) * 105;
    const x = Math.cos(a) * d; const z = Math.sin(a) * d;
    if (Math.hypot(x, z) < 14) continue;
    if (Math.hypot(x - EARTH_INSTALLATION_POS.x, z - EARTH_INSTALLATION_POS.z) < 16) continue;
    if (Math.hypot(x - (-35), z - 35) < 20) continue; // keep lake clear
    const y = sampleEarthHeight(x, z);
    if (y < -0.3) continue;
    items.push({ p: [x, y, z], s: 0.7 + seed(i * 9) * 0.8 });
  }
  return items;
}
const TREE_DATA = getTreeData();

function EarthTrees() {
  return (
    <group>
      {TREE_DATA.map((t, i) => (
        <group key={i} position={t.p} scale={t.s}>
          <mesh castShadow receiveShadow position={[0, 1.1, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 2.2, 7]} />
            <meshStandardMaterial color="#6a4a2e" roughness={1} />
          </mesh>
          <mesh castShadow position={[0, 2.6, 0]}>
            <coneGeometry args={[1.1, 2.2, 7]} />
            <meshStandardMaterial color={i % 3 === 0 ? "#355f2f" : "#2f5a2a"} roughness={1} />
          </mesh>
          <mesh castShadow position={[0, 3.5, 0]}>
            <coneGeometry args={[0.8, 1.6, 7]} />
            <meshStandardMaterial color={i % 3 === 0 ? "#3f6f38" : "#3a6833"} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Lake() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[-35, -0.35, 35]} receiveShadow>
      <circleGeometry args={[12, 40]} />
      <meshStandardMaterial color="#3e7ea8" roughness={0.15} metalness={0.2} transparent opacity={0.85} />
    </mesh>
  );
}

function ResearchInstallation() {
  const p = EARTH_INSTALLATION_POS;
  const baseY = sampleEarthHeight(p.x, p.z);
  return (
    <group position={[p.x, baseY, p.z]}>
      {/* main building */}
      <mesh castShadow receiveShadow position={[0, 1.1, 0]}>
        <boxGeometry args={[6.5, 2.2, 4.5]} />
        <meshStandardMaterial color="#7a8086" roughness={0.85} metalness={0.15} />
      </mesh>
      <mesh castShadow position={[0, 2.35, 0]}>
        <boxGeometry args={[6.8, 0.2, 4.8]} />
        <meshStandardMaterial color="#5f666d" roughness={0.8} metalness={0.2} />
      </mesh>
      {/* door frame */}
      <mesh castShadow position={[0, 0.9, 2.28]}>
        <boxGeometry args={[1.2, 1.8, 0.1]} />
        <meshStandardMaterial color="#3e454b" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* antenna */}
      <mesh castShadow position={[2.6, 3.2, -1.4]}>
        <cylinderGeometry args={[0.06, 0.08, 3.5, 8]} />
        <meshStandardMaterial color="#9aa3aa" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[2.6, 5.0, -1.4]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#ff7a6a" emissive="#ff5a4a" emissiveIntensity={1.2} />
      </mesh>
      {/* side equipment */}
      <mesh castShadow receiveShadow position={[-4.2, 0.7, 0.5]}>
        <boxGeometry args={[1.4, 1.4, 1.8]} />
        <meshStandardMaterial color="#6a727a" roughness={0.8} metalness={0.2} />
      </mesh>
      {/* damaged panel */}
      <mesh castShadow position={[3.4, 0.6, 1.2]} rotation={[0.2, 0.4, 0.1]}>
        <boxGeometry args={[1.2, 0.1, 1.8]} />
        <meshStandardMaterial color="#656d74" roughness={0.9} metalness={0.15} />
      </mesh>
      {/* small marker light */}
      <pointLight position={[0, 1.4, 2.8]} intensity={2} color="#7fdfff" distance={8} />
    </group>
  );
}

export function EarthSky() {
  return (
    <group>
      {/* sky dome */}
      <mesh>
        <sphereGeometry args={[220, 32, 16]} />
        <meshBasicMaterial color="#7eb6e6" side={THREE.BackSide} />
      </mesh>
      {/* horizon haze */}
      <mesh position={[0, -10, 0]}>
        <sphereGeometry args={[200, 32, 16]} />
        <meshBasicMaterial color="#d7eaf8" transparent opacity={0.25} side={THREE.BackSide} />
      </mesh>
      {/* sun */}
      <mesh position={[90, 70, -100]}>
        <sphereGeometry args={[6, 20, 20]} />
        <meshBasicMaterial color="#fff6d0" />
      </mesh>
      <mesh position={[90, 70, -100]}>
        <sphereGeometry args={[12, 20, 20]} />
        <meshBasicMaterial color="#fff0b0" transparent opacity={0.15} />
      </mesh>
      {/* simple cloud sprites */}
      <Cloud x={-40} y={35} z={-60} s={1.2} />
      <Cloud x={50} y={40} z={-20} s={1.0} />
      <Cloud x={10} y={32} z={70} s={1.4} />
      <Cloud x={-80} y={38} z={30} s={1.1} />
      <Cloud x={90} y={45} z={50} s={1.3} />
    </group>
  );
}

function Cloud({ x, y, z, s }: { x: number; y: number; z: number; s: number }) {
  return (
    <group position={[x, y, z]} scale={s}>
      <mesh><sphereGeometry args={[4, 10, 10]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.75} /></mesh>
      <mesh position={[3.5, -0.3, 0.5]}><sphereGeometry args={[3, 10, 10]} /><meshBasicMaterial color="#f6fbff" transparent opacity={0.7} /></mesh>
      <mesh position={[-3.2, -0.4, -0.4]}><sphereGeometry args={[2.8, 10, 10]} /><meshBasicMaterial color="#f6fbff" transparent opacity={0.7} /></mesh>
      <mesh position={[1.5, 0.2, -2.2]}><sphereGeometry args={[2.6, 10, 10]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.68} /></mesh>
    </group>
  );
}

export function EarthSignalRelay({ position, revealed }: { position: THREE.Vector3; revealed: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.01;
    ref.current.position.y = position.y + Math.sin(state.clock.elapsedTime * 2) * 0.05;
  });
  return (
    <group ref={ref} position={[position.x, position.y, position.z]}>
      {/* damaged relay module */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.35, 0.5]} />
        <meshStandardMaterial color="#6a737b" roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.35, 8]} />
        <meshStandardMaterial color="#9aa4ad" roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <sphereGeometry args={[0.09, 10, 10]} />
        <meshStandardMaterial color="#7fdfff" emissive="#7fdfff" emissiveIntensity={revealed ? 2 : 0.8} />
      </mesh>
      <mesh castShadow position={[0.25, 0.05, 0.28]} rotation={[0.2, 0.4, 0]}>
        <boxGeometry args={[0.2, 0.08, 0.3]} />
        <meshStandardMaterial color="#556068" roughness={0.8} metalness={0.3} />
      </mesh>
      <pointLight position={[0, 0.6, 0]} intensity={revealed ? 6 : 2} color="#7fdfff" distance={7} />
      <mesh rotation-x={Math.PI / 2} position={[0, -0.18, 0]}>
        <ringGeometry args={[0.55, 0.65, 36]} />
        <meshBasicMaterial color="#7fdfff" transparent opacity={revealed ? 0.5 : 0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
