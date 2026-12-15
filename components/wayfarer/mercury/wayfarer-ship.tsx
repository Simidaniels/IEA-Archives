"use client";

import { useRef } from "react";
import type { MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type ShipPhase =
  | "approach"
  | "landed"
  | "exploring"
  | "collected"
  | "boarding"
  | "depart-interior"
  | "depart-startup"
  | "depart-liftoff"
  | "depart-ascent"
  | "depart-space";

/**
 * Detailed original procedural model of THE WAYFARER (IEA-EXPLORER-01).
 * Multi-part hull, cockpit canopy, engines, landing gear, boarding ramp, lights.
 * (Original fallback asset; not an imported GLB.)
 */
export function WayfarerShip({ phase, shipPosRef }: { phase: ShipPhase; shipPosRef?: MutableRefObject<THREE.Vector3> }) {
  const ref = useRef<THREE.Group>(null);
  const ramp = useRef<THREE.Group>(null);
  const thruster = useRef<THREE.PointLight>(null);
  const thrusterGlow = useRef<THREE.Mesh>(null);
  const liftoffStart = useRef<number | null>(null);
  const lastPhase = useRef<ShipPhase>(phase);

  useFrame((state, dt) => {
    if (!ref.current) return;
    if (phase !== lastPhase.current) {
      // capture liftoff start time
      if (phase === "depart-liftoff" && lastPhase.current !== "depart-liftoff") {
        liftoffStart.current = state.clock.elapsedTime;
      }
      lastPhase.current = phase;
    }

    if (phase === "approach") {
      const t = Math.min(1, state.clock.elapsedTime / 3.5);
      const ease = 1 - Math.pow(1 - t, 3);
      ref.current.position.y = 8 * (1 - ease) + 0.55;
      ref.current.position.z = -18 * (1 - ease);
      ref.current.rotation.x = (1 - ease) * 0.18;
    } else if (phase === "depart-liftoff" || phase === "depart-ascent" || phase === "depart-space") {
      const t0 = liftoffStart.current ?? state.clock.elapsedTime;
      const t = Math.max(0, state.clock.elapsedTime - t0);
      // liftoff: slow rise then accelerate
      const y = 0.55 + Math.pow(t, 1.7) * 1.35;
      const z = -Math.pow(t, 1.35) * 0.9;
      ref.current.position.y = y;
      ref.current.position.z = z;
      // slight pitch forward/up
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -0.18 - Math.min(t * 0.04, 0.25), Math.min(1, dt * 1.5));
      // subtle vibration
      ref.current.position.x = Math.sin(state.clock.elapsedTime * 40) * 0.01;
    } else if (phase === "depart-startup" || phase === "depart-interior") {
      // rumble on pad
      ref.current.position.y = 0.55 + Math.sin(state.clock.elapsedTime * 30) * 0.005;
      ref.current.position.z += (0 - ref.current.position.z) * Math.min(1, dt * 2.5);
      ref.current.rotation.x *= 0.9;
    } else {
      ref.current.position.y += (0.55 - ref.current.position.y) * Math.min(1, dt * 2.5);
      ref.current.position.z += (0 - ref.current.position.z) * Math.min(1, dt * 2.5);
      ref.current.rotation.x *= 0.9;
    }

    // ramp deploy when landed/exploring/collected; retract on boarding+
    const rampTarget =
      phase === "approach" || phase === "depart-interior" || phase === "depart-startup" || phase === "depart-liftoff" || phase === "depart-ascent" || phase === "depart-space" || phase === "boarding"
        ? 0
        : phase === "landed"
          ? 0.15
          : 1;
    if (ramp.current) {
      ramp.current.rotation.x += ((-0.15 - rampTarget * 0.85) - ramp.current.rotation.x) * Math.min(1, dt * 2);
    }

    const thrustOn = phase === "approach" || phase === "depart-startup" || phase === "depart-liftoff" || phase === "depart-ascent" || phase === "depart-space";
    const thrustPower = phase === "depart-liftoff" || phase === "depart-ascent" || phase === "depart-space" ? 18 : phase === "depart-startup" ? 3 : phase === "approach" ? 10 : 0.4;
    if (thruster.current) thruster.current.intensity = thrustOn ? thrustPower : 0.2;
    if (thrusterGlow.current) {
      const s = phase === "depart-liftoff" || phase === "depart-ascent" || phase === "depart-space" ? 1.6 : phase === "depart-startup" ? 0.45 : phase === "approach" ? 1 : 0.05;
      thrusterGlow.current.scale.set(s, phase === "depart-liftoff" || phase === "depart-ascent" ? 1.8 : thrustOn ? 1 : 0.1, s);
      (thrusterGlow.current.material as THREE.MeshBasicMaterial).opacity = thrustOn ? 0.85 : 0.15;
    }
    if (shipPosRef) shipPosRef.current.copy(ref.current.position);
  });

  const hull = "#c7d3dc";
  const hullDark = "#8f9ca8";
  const metal = "#6f7d89";
  const glass = "#6fc8e8";
  const accent = "#66e6ff";

  return (
    <group ref={ref} position={[0, 8, -18]}>
      {/* main fuselage */}
      <mesh castShadow receiveShadow position={[0, 0.1, 0]}>
        <boxGeometry args={[1.7, 0.75, 4.2]} />
        <meshStandardMaterial color={hull} roughness={0.42} metalness={0.45} />
      </mesh>
      {/* upper spine */}
      <mesh castShadow position={[0, 0.62, -0.2]}>
        <boxGeometry args={[1.0, 0.35, 2.8]} />
        <meshStandardMaterial color={hullDark} roughness={0.45} metalness={0.4} />
      </mesh>
      {/* nose */}
      <mesh castShadow position={[0, 0.05, 2.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.35, 0.85, 1.2, 8]} />
        <meshStandardMaterial color={hull} roughness={0.4} metalness={0.45} />
      </mesh>
      <mesh castShadow position={[0, 0.2, 2.85]}>
        <boxGeometry args={[0.9, 0.35, 0.5]} />
        <meshStandardMaterial color={hullDark} roughness={0.45} metalness={0.4} />
      </mesh>

      {/* cockpit canopy */}
      <mesh castShadow position={[0, 0.62, 1.25]}>
        <boxGeometry args={[1.05, 0.45, 1.2]} />
        <meshStandardMaterial color="#aebccc" roughness={0.35} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.67, 1.55]}>
        <boxGeometry args={[0.92, 0.32, 0.7]} />
        <meshStandardMaterial color={glass} roughness={0.05} metalness={0.1} transparent opacity={0.45} emissive={glass} emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 0.72, 1.05]}>
        <boxGeometry args={[0.92, 0.26, 0.45]} />
        <meshStandardMaterial color={glass} roughness={0.05} metalness={0.1} transparent opacity={0.35} emissive={glass} emissiveIntensity={0.2} />
      </mesh>

      {/* wings */}
      <mesh castShadow receiveShadow position={[1.65, -0.02, -0.2]}>
        <boxGeometry args={[1.9, 0.12, 2.2]} />
        <meshStandardMaterial color={hullDark} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh castShadow receiveShadow position={[-1.65, -0.02, -0.2]}>
        <boxGeometry args={[1.9, 0.12, 2.2]} />
        <meshStandardMaterial color={hullDark} roughness={0.5} metalness={0.4} />
      </mesh>
      {/* wing tips */}
      <mesh castShadow position={[2.55, 0.08, -0.4]}>
        <boxGeometry args={[0.12, 0.42, 1.0]} />
        <meshStandardMaterial color={metal} roughness={0.55} metalness={0.45} />
      </mesh>
      <mesh castShadow position={[-2.55, 0.08, -0.4]}>
        <boxGeometry args={[0.12, 0.42, 1.0]} />
        <meshStandardMaterial color={metal} roughness={0.55} metalness={0.45} />
      </mesh>

      {/* tail fins */}
      <mesh castShadow position={[0.7, 0.55, -1.7]}>
        <boxGeometry args={[0.1, 0.9, 1.0]} />
        <meshStandardMaterial color={hullDark} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh castShadow position={[-0.7, 0.55, -1.7]}>
        <boxGeometry args={[0.1, 0.9, 1.0]} />
        <meshStandardMaterial color={hullDark} roughness={0.5} metalness={0.4} />
      </mesh>

      {/* engine block */}
      <mesh castShadow position={[0, 0.05, -2.25]}>
        <boxGeometry args={[1.5, 0.7, 0.7]} />
        <meshStandardMaterial color={metal} roughness={0.45} metalness={0.55} />
      </mesh>
      {[-0.45, 0, 0.45].map((x) => (
        <group key={x} position={[x, 0.02, -2.62]}>
          <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.3, 0.35, 14]} />
            <meshStandardMaterial color="#55616d" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.1, 14]} />
            <meshStandardMaterial color="#2f3a44" roughness={0.5} metalness={0.4} />
          </mesh>
        </group>
      ))}

      {/* thruster glow */}
      <mesh ref={thrusterGlow} position={[0, 0.02, -2.95]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.28, 1.2, 12]} />
        <meshBasicMaterial color="#7fdfff" transparent opacity={0.75} />
      </mesh>
      <pointLight ref={thruster} position={[0, -0.2, -3.2]} intensity={0.4} color="#7fdfff" distance={14} />

      {/* landing gear */}
      {([ 
        [0.9, -0.35, 1.1],
        [-0.9, -0.35, 1.1],
        [0.9, -0.35, -1.1],
        [-0.9, -0.35, -1.1],
      ] as [number, number, number][]).map((p, i) => (
        <group key={i} position={[p[0], p[1], p[2]]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.75, 8]} />
            <meshStandardMaterial color={metal} roughness={0.5} metalness={0.55} />
          </mesh>
          <mesh castShadow position={[0, -0.42, 0]}>
            <boxGeometry args={[0.28, 0.06, 0.4]} />
            <meshStandardMaterial color="#4f5963" roughness={0.7} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* boarding ramp (hinged) */}
      <group position={[0, -0.28, 0.9]} ref={ramp}>
        <mesh castShadow position={[0, -0.02, 0.8]}>
          <boxGeometry args={[0.9, 0.08, 1.6]} />
          <meshStandardMaterial color="#7e8a96" roughness={0.6} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.03, 0.8]}>
          <boxGeometry args={[0.75, 0.02, 1.3]} />
          <meshStandardMaterial color="#55626d" roughness={0.8} metalness={0.2} />
        </mesh>
      </group>
      {/* ramp housing */}
      <mesh position={[0, -0.15, 0.85]}>
        <boxGeometry args={[1.0, 0.22, 0.8]} />
        <meshStandardMaterial color="#6f7d89" roughness={0.55} metalness={0.4} />
      </mesh>

      {/* details: antennas / sensors / markings */}
      <mesh castShadow position={[0.35, 0.95, -0.2]}>
        <cylinderGeometry args={[0.015, 0.015, 0.5, 6]} />
        <meshStandardMaterial color="#9aa7b2" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0.35, 1.22, -0.2]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
      </mesh>
      <mesh castShadow position={[-0.55, 0.85, 0.4]}>
        <boxGeometry args={[0.2, 0.08, 0.2]} />
        <meshStandardMaterial color="#7f8c98" roughness={0.5} metalness={0.4} />
      </mesh>

      {/* nav lights */}
      <mesh position={[2.62, 0.08, -0.2]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#66ff99" emissive="#66ff99" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-2.62, 0.08, -0.2]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#ff7a7a" emissive="#ff7a7a" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0, 0.35, 3.05]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#dff7ff" emissive="#dff7ff" emissiveIntensity={1.5} />
      </mesh>

      {/* I.E.A. marking (simple decal plane) */}
      <mesh position={[0.86, 0.18, 0.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.2, 0.28]} />
        <meshStandardMaterial color="#9fb2c0" roughness={0.7} metalness={0.1} />
      </mesh>
    </group>
  );
}

export function LiftoffDust({ active }: { active: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const count = 180;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = 0.5 + (i % 9) * 0.35;
    const jitter = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = jitter * 0.4;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }

  useFrame((state, dt) => {
    if (!ref.current) return;
    ref.current.visible = active;
    if (!active) return;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);
      x += x * dt * 0.8;
      z += z * dt * 0.8;
      y += dt * (0.6 + (i % 5) * 0.08);
      if (y > 2.8) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.4 + Math.random() * 1.2;
        x = Math.cos(a) * r;
        z = Math.sin(a) * r;
        y = Math.random() * 0.2;
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    (ref.current.material as THREE.PointsMaterial).opacity = 0.35 + Math.sin(state.clock.elapsedTime * 10) * 0.05;
  });

  return (
    <points ref={ref} position={[0, 0.1, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#c8b9a4" size={0.12} transparent opacity={0.35} depthWrite={false} />
    </points>
  );
}
