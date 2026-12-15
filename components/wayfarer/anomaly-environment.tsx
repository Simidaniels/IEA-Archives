"use client";

import { useEffect, useMemo, useRef } from "react";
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
  { x: 0, z: -28, r: 6.5 }, // dimensional beacon base
  { x: 0, z: -19, r: 1.8 }, // dimensional access terminal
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

export type BeaconState = "normal" | "granted" | "denied";

export function DimensionalBeacon({ glitchIntensity = 0, beaconState = "normal" }: { glitchIntensity?: number; beaconState?: BeaconState }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const ring3 = useRef<THREE.Mesh>(null);
  const beamMat = useRef<THREE.MeshBasicMaterial>(null);
  const beamGlowMat = useRef<THREE.MeshBasicMaterial>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const beaconStateRef = useRef<BeaconState>("normal");
  useEffect(() => { beaconStateRef.current = beaconState; }, [beaconState]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const bs = beaconStateRef.current;
    const ringSpeedMul = bs === "granted" ? 2.2 : bs === "denied" ? 0.35 : 1;
    if (ring1.current) { ring1.current.rotation.y = t * 0.35 * ringSpeedMul; ring1.current.rotation.x = 0.12; }
    if (ring2.current) { ring2.current.rotation.y = -t * 0.22 * ringSpeedMul; ring2.current.rotation.z = 0.08; }
    if (ring3.current) { ring3.current.rotation.y = t * 0.5 * ringSpeedMul; }
    const beamColor = bs === "granted" ? "#c8ffe0" : bs === "denied" ? "#ffd0d0" : "#c9f7ff";
    const glowColor = bs === "granted" ? "#00ff85" : bs === "denied" ? "#ff0000" : "#008cff";
    const coreEmissive = bs === "granted" ? "#22e879" : bs === "denied" ? "#ff303a" : "#16cfff";
    const coreColor = bs === "granted" ? "#bff8ff" : bs === "denied" ? "#ffd0d0" : "#c9f7ff";
    if (beamMat.current) {
      beamMat.current.color.set(beamColor);
      const base = bs === "granted" ? 0.85 : bs === "denied" ? 0.4 : 0.6;
      beamMat.current.opacity = base + Math.sin(t * (bs === "denied" ? 6 : 3.2)) * (bs === "denied" ? 0.25 : 0.15) + glitchIntensity * 0.1;
    }
    if (beamGlowMat.current) {
      beamGlowMat.current.color.set(glowColor);
      const baseG = bs === "granted" ? 0.45 : bs === "denied" ? 0.15 : 0.25;
      beamGlowMat.current.opacity = baseG + Math.sin(t * (bs === "denied" ? 5 : 2.4)) * 0.08;
    }
    if (coreRef.current) {
      const m = coreRef.current.material as THREE.MeshStandardMaterial;
      if (m) {
        m.color.set(coreColor);
        m.emissive.set(coreEmissive);
        m.emissiveIntensity = (bs === "granted" ? 2.5 : bs === "denied" ? 1.8 : 1.4) + Math.sin(t * 2.8) * 0.4 + glitchIntensity * 1.2;
      }
    }
  });
  const baseY = sampleAnomalyHeight(STRUCTURE_POS.x, STRUCTURE_POS.z);
  const platformLightColor = beaconState === "granted" ? "#22e879" : beaconState === "denied" ? "#ff303a" : "#16cfff";
  return (
    <group position={[STRUCTURE_POS.x, baseY, STRUCTURE_POS.z]}>
      {/* Main point light */}
      <pointLight position={[0, 8, 0]} color={platformLightColor} intensity={beaconState === "granted" ? 18 : beaconState === "denied" ? 10 : 10} distance={70} />
      <pointLight position={[0, 20, 0]} color={beaconState === "granted" ? "#00ff85" : beaconState === "denied" ? "#ff0000" : "#008cff"} intensity={beaconState === "granted" ? 12 : beaconState === "denied" ? 4 : 6} distance={90} />

      {/* Raised circular platform */}
      <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[5.5, 6.2, 1.0, 24]} />
        <meshStandardMaterial color="#252d36" roughness={0.75} metalness={0.35} />
      </mesh>
      <mesh receiveShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[4.8, 4.8, 0.15, 24]} />
        <meshStandardMaterial color="#1a222c" roughness={0.6} metalness={0.5} />
      </mesh>
      {/* Illuminated ring on platform */}
      <mesh position={[0, 1.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.2, 3.6, 48]} />
        <meshBasicMaterial color={beaconState === "granted" ? "#22e879" : beaconState === "denied" ? "#ff303a" : "#16cfff"} transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.0, 4.15, 48]} />
        <meshBasicMaterial color={beaconState === "granted" ? "#00ff85" : beaconState === "denied" ? "#8a101a" : "#075985"} transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      {/* Central emitter base */}
      <mesh castShadow receiveShadow position={[0, 1.8, 0]}>
        <cylinderGeometry args={[1.4, 2.0, 1.4, 16]} />
        <meshStandardMaterial color="#2a3540" roughness={0.5} metalness={0.55} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.9, 1.2, 1.6, 12]} />
        <meshStandardMaterial color="#1f2a34" roughness={0.4} metalness={0.6} emissive={beaconState === "granted" ? "#0a4428" : beaconState === "denied" ? "#440a10" : "#053040"} emissiveIntensity={0.6} />
      </mesh>
      {/* Core emitter */}
      <mesh ref={coreRef} position={[0, 4.2, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial color="#c9f7ff" emissive="#16cfff" emissiveIntensity={1.4} roughness={0.1} metalness={0.4} />
      </mesh>

      {/* Vertical beam (core) */}
      <mesh position={[0, 22, 0]}>
        <cylinderGeometry args={[0.35, 0.6, 40, 16, 1, true]} />
        <meshBasicMaterial ref={beamMat} color="#c9f7ff" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Beam outer glow */}
      <mesh position={[0, 22, 0]}>
        <cylinderGeometry args={[1.2, 2.0, 40, 16, 1, true]} />
        <meshBasicMaterial ref={beamGlowMat} color="#008cff" transparent opacity={0.25} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Holographic rings */}
      <mesh ref={ring1} position={[0, 6, 0]}>
        <torusGeometry args={[3.5, 0.08, 12, 64]} />
        <meshBasicMaterial color={beaconState === "granted" ? "#7effb2" : beaconState === "denied" ? "#ff6b6b" : "#16cfff"} transparent opacity={0.85} />
      </mesh>
      <mesh ref={ring2} position={[0, 9, 0]}>
        <torusGeometry args={[4.5, 0.06, 10, 64]} />
        <meshBasicMaterial color={beaconState === "granted" ? "#22e879" : beaconState === "denied" ? "#ff303a" : "#008cff"} transparent opacity={0.6} />
      </mesh>
      <mesh ref={ring3} position={[0, 12, 0]}>
        <torusGeometry args={[2.8, 0.05, 10, 48]} />
        <meshBasicMaterial color={beaconState === "granted" ? "#c8ffe0" : beaconState === "denied" ? "#ffd0d0" : "#c9f7ff"} transparent opacity={0.5} />
      </mesh>

      {/* Small conduit details */}
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x = Math.cos(rad) * 4.2;
        const z = Math.sin(rad) * 4.2;
        return (
          <mesh key={deg} position={[x, 0.8, z]} rotation={[0, -rad, 0]}>
            <boxGeometry args={[0.15, 0.3, 0.8]} />
            <meshStandardMaterial color="#3a4550" roughness={0.6} metalness={0.4} emissive={beaconState === "granted" ? "#0a4428" : beaconState === "denied" ? "#440a10" : "#053040"} emissiveIntensity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

export type TerminalScreenState = {
  nearby: boolean;
  isOpen: boolean;
  status: 'idle' | 'verifying' | 'granted' | 'denied' | 'error';
  playerName: string;
  accessKey?: string | null;
};

export function DimensionalAccessTerminal({ screen }: { screen?: TerminalScreenState }) {
  const baseY = sampleAnomalyHeight(STRUCTURE_POS.x, STRUCTURE_POS.z);
  const pos: [number, number, number] = [STRUCTURE_POS.x, baseY, STRUCTURE_POS.z + 9];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);
  const matRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const animRef = useRef(0);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 420;
    canvasRef.current = canvas;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    textureRef.current = tex;
    if (matRef.current) {
      matRef.current.map = tex;
      matRef.current.needsUpdate = true;
    }
    return () => {
      tex.dispose();
      textureRef.current = null;
      canvasRef.current = null;
    };
  }, []);

  useFrame((state) => {
    const canvas = canvasRef.current;
    const tex = textureRef.current;
    if (!canvas || !tex) return;
    animRef.current = state.clock.elapsedTime;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const t = animRef.current;
    const st = screen;

    // Colors by state
    let primary = '#38E8FF';
    let accent = '#00BFFF';
    let dim = '#7896A8';
    let bg = '#030B14';
    let statusText = 'STANDBY';
    if (st?.status === 'granted') { primary = '#22E879'; accent = '#C8FFE0'; }
    else if (st?.status === 'denied' || st?.status === 'error') { primary = '#FF303A'; accent = '#FFD0D0'; }

    // Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    // Grid lines subtle
    ctx.strokeStyle = 'rgba(0,191,255,0.08)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
    for (let gy = 0; gy < h; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

    // Border
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.strokeStyle = 'rgba(56,232,255,0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Header
    ctx.fillStyle = primary;
    ctx.font = 'bold 22px monospace';
    ctx.fillText('I.E.A. // DIMENSIONAL ACCESS', 28, 50);
    ctx.fillStyle = dim;
    ctx.font = '14px monospace';
    ctx.fillText('TERMINAL NODE • ANOMALY SITE', 28, 72);

    // Determine display mode
    const nearby = !!st?.nearby;
    const isOpen = !!st?.isOpen;
    const status = st?.status || 'idle';
    const name = (st?.playerName || 'EXPLORER').toUpperCase();
    const key = st?.accessKey || '';

    let y = 110;
    ctx.font = '16px monospace';
    ctx.fillStyle = accent;

    if (status === 'granted') {
      ctx.fillStyle = '#22E879';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('IDENTITY CONFIRMED', 28, y); y += 34;
      ctx.fillStyle = '#D8FAFF';
      ctx.font = '15px monospace';
      ctx.fillText(`EXPLORER: ${name}`, 28, y); y += 28;
      ctx.fillStyle = '#22E879';
      ctx.fillText('OMNIVERSE ACCESS AUTHORISED', 28, y); y += 28;
      ctx.fillText('ACCESS KEY GENERATED', 28, y); y += 34;
      ctx.fillStyle = '#C8FFE0';
      ctx.font = 'bold 14px monospace';
      if (key) ctx.fillText(key, 28, y); y += 24;
      ctx.font = '14px monospace';
      ctx.fillStyle = '#22E879';
      ctx.fillText('STATUS: ACTIVE', 28, y); y += 28;
      ctx.fillStyle = accent;
      ctx.fillText('GATEWAY ACTIVATING...', 28, y);
    } else if (status === 'denied' || status === 'error') {
      ctx.fillStyle = '#FF303A';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(status === 'denied' ? 'IDENTITY VERIFICATION FAILED' : 'VERIFICATION ERROR', 28, y); y += 34;
      ctx.fillStyle = '#FFD0D0';
      ctx.font = '15px monospace';
      ctx.fillText('ACCESS DENIED', 28, y); y += 28;
      ctx.fillText('EXPLORER SIGNATURE NOT RECOGNISED', 28, y); y += 28;
      ctx.fillStyle = '#FF6B6B';
      ctx.fillText('GATEWAY ACCESS RESTRICTED', 28, y);
    } else if (isOpen && status === 'verifying') {
      ctx.fillStyle = primary;
      ctx.font = 'bold 18px monospace';
      ctx.fillText('INITIALISING ACCESS PROTOCOL', 28, y); y += 30;
      ctx.fillStyle = '#D8FAFF';
      ctx.font = '15px monospace';
      ctx.fillText('SCANNING EXPLORER SIGNATURE...', 28, y); y += 26;
      ctx.fillText('ESTABLISHING DIMENSIONAL LINK...', 28, y); y += 26;
      ctx.fillText('AWAITING IDENTITY CONFIRMATION', 28, y);
    } else if (nearby) {
      ctx.fillStyle = primary;
      ctx.font = 'bold 20px monospace';
      ctx.fillText('EXPLORER DETECTED', 28, y); y += 34;
      ctx.fillStyle = '#D8FAFF';
      ctx.font = '15px monospace';
      ctx.fillText(`WELCOME, ${name}`, 28, y); y += 28;
      ctx.fillStyle = accent;
      ctx.fillText('IDENTITY VERIFICATION REQUIRED', 28, y); y += 34;
      ctx.fillStyle = '#D8FAFF';
      ctx.font = '14px monospace';
      ctx.fillText('PRESS E / TAP INTERACT TO INITIALISE', 28, y);
    } else {
      ctx.fillStyle = accent;
      ctx.font = 'bold 18px monospace';
      ctx.fillText('GATEWAY STATUS: STANDBY', 28, y); y += 30;
      ctx.fillStyle = '#D8FAFF';
      ctx.font = '15px monospace';
      ctx.fillText('DIMENSIONAL SIGNATURE: DETECTED', 28, y); y += 26;
      ctx.fillText(`EXPLORER: ${name}`, 28, y); y += 26;
      ctx.fillStyle = dim;
      const scanDots = '.'.repeat(1 + Math.floor((t * 2) % 3));
      ctx.fillText(`[ SCANNING ENVIRONMENT${scanDots} ]`, 28, y); y += 26;
      ctx.fillStyle = accent;
      ctx.fillText('AWAITING EXPLORER INPUT', 28, y);
    }

    // Scanning line animation
    const scanY = 90 + ((t * 60) % (h - 140));
    ctx.fillStyle = primary + '33';
    ctx.fillRect(18, scanY, w - 36, 3);

    // Small signal bars
    ctx.fillStyle = primary;
    for (let i = 0; i < 5; i++) {
      const bh = 8 + Math.sin(t * 3 + i) * 6 + 6;
      ctx.fillRect(w - 120 + i * 18, h - 60 - bh, 10, bh);
    }
    ctx.fillStyle = dim;
    ctx.font = '11px monospace';
    ctx.fillText('SIGNAL', w - 120, h - 38);

    tex.needsUpdate = true;
  });

  const screenColor = screen?.status === 'granted' ? '#22E879' : screen?.status === 'denied' || screen?.status === 'error' ? '#FF303A' : '#4de8ff';

  return (
    <group position={pos}>
      {/* Wide ground base plate */}
      <mesh castShadow receiveShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[2.4, 0.24, 1.6]} />
        <meshStandardMaterial color="#1f2830" roughness={0.7} metalness={0.4} />
      </mesh>
      {/* Pedestal column extending to ground */}
      <mesh castShadow receiveShadow position={[0, 1.1, 0]}>
        <boxGeometry args={[0.9, 2.0, 0.7]} />
        <meshStandardMaterial color="#2d3842" roughness={0.55} metalness={0.5} />
      </mesh>
      {/* Control panel housing */}
      <mesh castShadow receiveShadow position={[0, 2.35, 0.15]}>
        <boxGeometry args={[1.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#25303a" roughness={0.5} metalness={0.55} />
      </mesh>
      {/* Holographic display mount */}
      <mesh castShadow position={[0, 3.4, 0]}>
        <boxGeometry args={[1.8, 1.6, 0.18]} />
        <meshStandardMaterial color="#18222c" roughness={0.35} metalness={0.6} emissive="#071a22" emissiveIntensity={0.5} />
      </mesh>
      {/* Holographic screen (dynamic texture) */}
      <mesh position={[0, 3.4, 0.12]}>
        <planeGeometry args={[1.5, 1.25]} />
        <meshBasicMaterial ref={matRef} transparent opacity={0.95} />
      </mesh>
      {/* Cyan/colored trim strips */}
      <mesh position={[0, 2.1, 0.38]}>
        <boxGeometry args={[1.2, 0.04, 0.02]} />
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[0, 4.15, 0.12]}>
        <boxGeometry args={[1.4, 0.03, 0.01]} />
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={1.2} />
      </mesh>
      {/* I.E.A. mark block */}
      <mesh position={[0, 2.35, 0.42]}>
        <boxGeometry args={[0.35, 0.08, 0.02]} />
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={1.8} />
      </mesh>
      {/* Top status light */}
      <mesh position={[0, 4.35, 0]}>
        <boxGeometry args={[0.3, 0.1, 0.3]} />
        <meshStandardMaterial color={screenColor} emissive={screenColor} emissiveIntensity={2.2} />
      </mesh>
      <pointLight position={[0, 4.5, 0.6]} color={screenColor} intensity={4} distance={10} />
    </group>
  );
}

// Keep old export name for compatibility during transition
export const UnidentifiedStructure = DimensionalBeacon;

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
