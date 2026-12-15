"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function MercuryTerrain() {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(260, 260, 180, 180);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    if (!pos) return g;

    const crater = (x: number, z: number, cx: number, cz: number, r: number, depth: number) => {
      const d = Math.hypot(x - cx, z - cz);
      if (d > r) return 0;
      const t = d / r;
      const rim = Math.exp(-Math.pow((t - 0.82) / 0.08, 2)) * depth * 0.35;
      const bowl = -(1 - Math.pow(t, 1.6)) * depth;
      return bowl + rim;
    };

    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      let y =
        Math.sin(x * 0.08) * 0.9 +
        Math.cos(z * 0.1) * 0.7 +
        Math.sin((x + z) * 0.05) * 1.1 +
        Math.sin(x * 0.23 + 0.4) * 0.25 +
        Math.cos(x * 0.17 - z * 0.12) * 0.35;
      // deterministic micro noise
      const n = ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5);
      y += n * 0.28;
      // craters
      y += crater(x, z, 18, -14, 5.5, 1.1);
      y += crater(x, z, -25, 20, 8, 1.6);
      y += crater(x, z, 35, 30, 10, 2.0);
      y += crater(x, z, -40, -35, 12, 2.4);
      y += crater(x, z, 55, -45, 7, 1.3);
      y += crater(x, z, -10, -50, 6, 1.0);
      y += crater(x, z, 8, 35, 4.2, 0.9);
      y += crater(x, z, -55, 10, 9, 1.8);
      // flatten landing area
      const dShip = Math.hypot(x - 0, z - 0);
      const flatten = dShip < 9 ? 1 - dShip / 9 : 0;
      y = y * (1 - flatten * 0.95);
      pos.setY(i, y);

      // color variation (regolith)
      const shade = 0.42 + (y + 2.5) * 0.04 + n * 0.06;
      const warm = 0.02 + Math.max(0, y) * 0.01;
      c.setRGB(shade + warm, shade * 0.96, shade * 0.9);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <group>
      <mesh geometry={geom} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={1} metalness={0.03} />
      </mesh>
      {/* distant hills / horizon ring */}
      <mesh position={[0, -1.5, 0]} receiveShadow>
        <cylinderGeometry args={[120, 140, 6, 64, 1, true]} />
        <meshStandardMaterial color="#5f5852" roughness={1} metalness={0.02} side={THREE.DoubleSide} />
      </mesh>
      <Rocks />
    </group>
  );
}

function Rocks() {
  const data = useMemo(() => {
    const items: { p: [number, number, number]; s: [number, number, number]; r: [number, number, number]; c: string }[] = [];
    const seed = (n: number) => {
      const v = Math.sin(n * 127.1) * 43758.5453;
      return v - Math.floor(v);
    };
    const colors = ["#6f6861", "#7a726a", "#8a8178", "#5f5954", "#9a9086"];
    for (let i = 0; i < 120; i++) {
      const a = seed(i * 3 + 1) * Math.PI * 2;
      const d = 6 + seed(i * 3 + 2) * 80;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d;
      // keep landing area clearer
      if (Math.hypot(x, z) < 10) continue;
      const sx = 0.3 + seed(i * 7 + 1) * 1.8;
      const sy = 0.2 + seed(i * 7 + 2) * 1.2;
      const sz = 0.3 + seed(i * 7 + 3) * 1.6;
      const y = sampleTerrainHeightLocal(x, z);
      items.push({
        p: [x, y + sy * 0.35, z],
        s: [sx, sy, sz],
        r: [seed(i * 5) * 0.5, seed(i * 5 + 1) * Math.PI, seed(i * 5 + 2) * 0.4],
        c: colors[i % colors.length]!,
      });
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

function sampleTerrainHeightLocal(x: number, z: number): number {
  let y = Math.sin(x * 0.08) * 0.9 + Math.cos(z * 0.1) * 0.7 + Math.sin((x + z) * 0.05) * 1.1 + Math.sin(x * 0.23 + 0.4) * 0.25 + Math.cos(x * 0.17 - z * 0.12) * 0.35;
  y += ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5) * 0.28;
  const crater = (cx:number,cz:number,r:number,depth:number)=>{const d=Math.hypot(x-cx,z-cz); if(d>r) return 0; const t=d/r; return Math.exp(-Math.pow((t-0.82)/0.08,2))*depth*0.35 + (-(1-Math.pow(t,1.6))*depth);};
  y += crater(18,-14,5.5,1.1)+crater(-25,20,8,1.6)+crater(35,30,10,2.0)+crater(-40,-35,12,2.4)+crater(55,-45,7,1.3)+crater(-10,-50,6,1.0)+crater(8,35,4.2,0.9)+crater(-55,10,9,1.8);
  const dShip = Math.hypot(x, z); const flatten = dShip < 9 ? 1 - dShip / 9 : 0; y = y * (1 - flatten * 0.95);
  return y;
}

export function MercurySky() {
  return (
    <group>
      {/* sun */}
      <mesh position={[60, 45, -80]}>
        <sphereGeometry args={[4.5, 24, 24]} />
        <meshBasicMaterial color="#fff2cc" />
      </mesh>
      <mesh position={[60, 45, -80]}>
        <sphereGeometry args={[7, 24, 24]} />
        <meshBasicMaterial color="#ffdca0" transparent opacity={0.18} />
      </mesh>
      <mesh position={[60, 45, -80]}>
        <sphereGeometry args={[11, 24, 24]} />
        <meshBasicMaterial color="#ffcc88" transparent opacity={0.06} />
      </mesh>
    </group>
  );
}

export function DiscoveryArtifact({ position }: { position: THREE.Vector3 }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y += 0.01;
    ref.current.position.y = position.y + Math.sin(state.clock.elapsedTime * 2) * 0.08;
  });
  return (
    <group ref={ref} position={[position.x, position.y, position.z]}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color="#8e8a96" roughness={0.25} metalness={0.9} emissive="#4de8ff" emissiveIntensity={0.35} />
      </mesh>
      <mesh castShadow rotation={[0.6, 0.4, 0.2]}>
        <boxGeometry args={[0.5, 0.08, 0.22]} />
        <meshStandardMaterial color="#7a7682" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, -0.18, 0]}>
        <ringGeometry args={[0.5, 0.58, 40]} />
        <meshBasicMaterial color="#7fdfff" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 0.5, 0]} intensity={5} color="#7fdfff" distance={7} />
    </group>
  );
}

// ---- shared terrain/collision for Mercury (used by Astronaut + camera) ----
export function sampleMercuryHeight(x: number, z: number): number {
  let y = Math.sin(x * 0.08) * 0.9 + Math.cos(z * 0.1) * 0.7 + Math.sin((x + z) * 0.05) * 1.1 + Math.sin(x * 0.23 + 0.4) * 0.25 + Math.cos(x * 0.17 - z * 0.12) * 0.35;
  y += ((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 - 0.5) * 0.28;
  const crater=(cx:number,cz:number,r:number,depth:number)=>{const d=Math.hypot(x-cx,z-cz); if(d>r) return 0; const t=d/r; return Math.exp(-Math.pow((t-0.82)/0.08,2))*depth*0.35 + (-(1-Math.pow(t,1.6))*depth);};
  y += crater(18,-14,5.5,1.1)+crater(-25,20,8,1.6)+crater(35,30,10,2.0)+crater(-40,-35,12,2.4)+crater(55,-45,7,1.3)+crater(-10,-50,6,1.0)+crater(8,35,4.2,0.9)+crater(-55,10,9,1.8);
  const dShip = Math.hypot(x, z); const flatten = dShip < 9 ? 1 - dShip / 9 : 0; y = y * (1 - flatten * 0.95);
  return y;
}

type CircleCollider = { x: number; z: number; r: number };
export function resolveMercuryCollisions(x: number, z: number, radius: number): { x: number; z: number } {
  const shipBoxes: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [
    { minX: -1.2, maxX: 1.2, minZ: -3.2, maxZ: 3.2 },
    { minX: -2.8, maxX: 2.8, minZ: -1.6, maxZ: 1.2 },
  ];
  for (const b of shipBoxes) {
    const cx = Math.max(b.minX, Math.min(x, b.maxX));
    const cz = Math.max(b.minZ, Math.min(z, b.maxZ));
    const dx = x - cx; const dz = z - cz; const dist = Math.hypot(dx, dz);
    if (dist < radius && dist > 0.0001) { const push = (radius - dist); x += (dx / dist) * push; z += (dz / dist) * push; }
    else if (dist <= 0.0001) { const left = x - b.minX; const right = b.maxX - x; const down = z - b.minZ; const up = b.maxZ - z; const minPen = Math.min(left, right, down, up); if (minPen === left) x = b.minX - radius; else if (minPen === right) x = b.maxX + radius; else if (minPen === down) z = b.minZ - radius; else z = b.maxZ + radius; }
  }
  const rocks: CircleCollider[] = [
    { x: 10, z: 10, r: 1.4 }, { x: -12, z: -18, r: 1.5 }, { x: 28, z: -30, r: 1.8 }, { x: -30, z: 5, r: 1.6 },
    { x: -25, z: 20, r: 2.2 }, { x: 35, z: 30, r: 2.4 }, { x: -40, z: -35, r: 2.6 }, { x: 55, z: -45, r: 1.8 }, { x: -55, z: 10, r: 2.0 },
  ];
  for (const rock of rocks) { const dx = x - rock.x; const dz = z - rock.z; const dist = Math.hypot(dx, dz); const minDist = radius + rock.r; if (dist < minDist && dist > 0.0001) { const push = (minDist - dist); x += (dx / dist) * push; z += (dz / dist) * push; } }
  return { x, z };
}
