"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ExplorerKeys, TerrainSampler, CollisionResolver } from "../mercury/astronaut";

type Props = {
  posRef: React.MutableRefObject<THREE.Vector3>;
  yawRef: React.MutableRefObject<number>;
  keysRef: React.MutableRefObject<ExplorerKeys>;
  active: boolean; // player is mounted
  sampleHeight: TerrainSampler;
  resolveCollision: CollisionResolver;
};

/**
 * I.E.A. Planetary Exploration Bike ? original procedural vehicle.
 * Simple, stable arcade physics: acceleration, braking, steering, ground follow.
 */
export function ExplorationBike({ posRef, yawRef, keysRef, active, sampleHeight, resolveCollision }: Props) {
  const group = useRef<THREE.Group>(null);
  const frontWheel = useRef<THREE.Group>(null);
  const rearWheel = useRef<THREE.Group>(null);
  const steerGroup = useRef<THREE.Group>(null);
  const speed = useRef(0);
  const steer = useRef(0);
  const groundedY = useRef(0);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    const keys = keysRef.current;

    if (active) {
      // Steering
      const steerInput = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);
      const targetSteer = steerInput * 0.55;
      steer.current += (targetSteer - steer.current) * (1 - Math.exp(-6 * d));

      // Acceleration / braking
      const accel = 10;
      const maxFwd = 18;
      const maxRev = -4;
      if (keys.forward) speed.current += accel * d;
      else if (keys.back) speed.current -= accel * 0.8 * d;
      else {
        // natural friction
        speed.current *= Math.exp(-1.8 * d);
        if (Math.abs(speed.current) < 0.05) speed.current = 0;
      }
      speed.current = THREE.MathUtils.clamp(speed.current, maxRev, maxFwd);

      // Turn rate depends on speed
      const speedAbs = Math.abs(speed.current);
      if (speedAbs > 0.2) {
        const turnRate = (0.9 + (1 - Math.min(speedAbs, maxFwd) / maxFwd) * 0.6) * Math.sign(speed.current);
        yawRef.current += steer.current * turnRate * d;
      }

      // Move
      const nx = posRef.current.x + Math.sin(yawRef.current) * speed.current * d;
      const nz = posRef.current.z + Math.cos(yawRef.current) * speed.current * d;
      const resolved = resolveCollision(nx, nz, 0.9);
      // If collision blocked us heavily, bleed speed
      const blocked = Math.hypot(resolved.x - nx, resolved.z - nz) > 0.05;
      if (blocked) speed.current *= 0.85;
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;

      // Keep in bounds
      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x, -140, 140);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z, -140, 140);
    } else {
      // parked: bleed speed
      speed.current *= Math.exp(-5 * d);
      steer.current *= Math.exp(-6 * d);
    }

    // Ground follow
    const ty = sampleHeight(posRef.current.x, posRef.current.z);
    groundedY.current = THREE.MathUtils.lerp(groundedY.current, ty, 1 - Math.exp(-10 * d));
    posRef.current.y = groundedY.current;

    if (group.current) {
      group.current.position.copy(posRef.current);
      group.current.rotation.y = yawRef.current;
      // small pitch based on terrain slope sample
      const aheadY = sampleHeight(posRef.current.x + Math.sin(yawRef.current) * 1.2, posRef.current.z + Math.cos(yawRef.current) * 1.2);
      const behindY = sampleHeight(posRef.current.x - Math.sin(yawRef.current) * 1.2, posRef.current.z - Math.cos(yawRef.current) * 1.2);
      const pitch = Math.atan2(aheadY - behindY, 2.4);
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, -pitch * 0.6, 1 - Math.exp(-5 * d));
      // lean into turn
      group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, -steer.current * Math.min(1, Math.abs(speed.current) / 12) * 0.25, 1 - Math.exp(-5 * d));
    }

    // Wheel spin
    const spin = speed.current * d * 1.8;
    if (frontWheel.current) frontWheel.current.rotation.x += spin;
    if (rearWheel.current) rearWheel.current.rotation.x += spin;
    if (steerGroup.current) steerGroup.current.rotation.y = steer.current * 0.6;
  });

  const frame = "#8f9aa5";
  const frameDark = "#5c6670";
  const accent = "#66e6ff";
  const tire = "#2f353a";

  return (
    <group ref={group}>
      {/* Frame */}
      <mesh castShadow position={[0, 0.72, 0]}>
        <boxGeometry args={[0.32, 0.12, 1.8]} />
        <meshStandardMaterial color={frame} roughness={0.45} metalness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.58, 0.25]}>
        <boxGeometry args={[0.26, 0.08, 1.0]} />
        <meshStandardMaterial color={frameDark} roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Seat */}
      <mesh castShadow position={[0, 0.88, -0.2]}>
        <boxGeometry args={[0.34, 0.1, 0.55]} />
        <meshStandardMaterial color="#2e3740" roughness={0.8} metalness={0.1} />
      </mesh>
      {/* Battery/power module */}
      <mesh castShadow position={[0, 0.62, -0.35]}>
        <boxGeometry args={[0.36, 0.22, 0.5]} />
        <meshStandardMaterial color="#55626d" roughness={0.5} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.68, -0.1]}>
        <boxGeometry args={[0.12, 0.02, 0.06]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
      </mesh>

      {/* Steering column + handlebars */}
      <group ref={steerGroup} position={[0, 0.72, 0.62]}>
        <mesh castShadow position={[0, 0.28, 0.05]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.7, 10]} />
          <meshStandardMaterial color={frameDark} roughness={0.45} metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.58, 0.2]}>
          <boxGeometry args={[0.8, 0.06, 0.08]} />
          <meshStandardMaterial color={frameDark} roughness={0.45} metalness={0.6} />
        </mesh>
        {/* grips */}
        <mesh castShadow position={[0.42, 0.58, 0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.16, 8]} />
          <meshStandardMaterial color="#2d353c" roughness={0.8} metalness={0.1} />
        </mesh>
        <mesh castShadow position={[-0.42, 0.58, 0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 0.16, 8]} />
          <meshStandardMaterial color="#2d353c" roughness={0.8} metalness={0.1} />
        </mesh>
        {/* Headlight */}
        <mesh castShadow position={[0, 0.45, 0.28]}>
          <boxGeometry args={[0.22, 0.12, 0.1]} />
          <meshStandardMaterial color="#d7e2ea" roughness={0.3} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.45, 0.34]}>
          <circleGeometry args={[0.06, 12]} />
          <meshStandardMaterial color="#fff6cc" emissive="#fff6cc" emissiveIntensity={1.5} />
        </mesh>
        <spotLight position={[0, 0.45, 0.35]} angle={0.5} penumbra={0.5} intensity={8} distance={18} color="#fff6d8" castShadow />
        {/* nav display */}
        <mesh position={[0, 0.32, 0.18]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[0.18, 0.1, 0.02]} />
          <meshStandardMaterial color="#0b2630" emissive="#4de8ff" emissiveIntensity={0.7} />
        </mesh>
      </group>

      {/* Front fork/wheel */}
      <group position={[0, 0.36, 0.95]}>
        <group ref={frontWheel}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.36, 0.12, 12, 24]} />
            <meshStandardMaterial color={tire} roughness={0.95} metalness={0.05} />
          </mesh>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 12]} />
            <meshStandardMaterial color="#9aa7b2" roughness={0.35} metalness={0.7} />
          </mesh>
        </group>
        <mesh castShadow position={[0, 0.28, -0.12]}>
          <boxGeometry args={[0.08, 0.5, 0.08]} />
          <meshStandardMaterial color={frameDark} roughness={0.45} metalness={0.6} />
        </mesh>
      </group>

      {/* Rear wheel */}
      <group position={[0, 0.36, -0.75]}>
        <group ref={rearWheel}>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.38, 0.13, 12, 24]} />
            <meshStandardMaterial color={tire} roughness={0.95} metalness={0.05} />
          </mesh>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.14, 12]} />
            <meshStandardMaterial color="#9aa7b2" roughness={0.35} metalness={0.7} />
          </mesh>
        </group>
      </group>

      {/* Rear suspension / fender */}
      <mesh castShadow position={[0, 0.52, -0.72]}>
        <boxGeometry args={[0.42, 0.06, 0.6]} />
        <meshStandardMaterial color={frame} roughness={0.5} metalness={0.45} />
      </mesh>
      {/* Rear light */}
      <mesh position={[0, 0.72, -0.95]}>
        <boxGeometry args={[0.16, 0.05, 0.02]} />
        <meshStandardMaterial color="#ff6a6a" emissive="#ff4a4a" emissiveIntensity={1.2} />
      </mesh>

      {/* Footrests */}
      <mesh castShadow position={[0.28, 0.42, -0.05]}>
        <boxGeometry args={[0.18, 0.04, 0.22]} />
        <meshStandardMaterial color={frameDark} roughness={0.6} metalness={0.5} />
      </mesh>
      <mesh castShadow position={[-0.28, 0.42, -0.05]}>
        <boxGeometry args={[0.18, 0.04, 0.22]} />
        <meshStandardMaterial color={frameDark} roughness={0.6} metalness={0.5} />
      </mesh>

      {/* I.E.A. panel */}
      <mesh position={[0.17, 0.72, -0.15]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.5, 0.12]} />
        <meshStandardMaterial color="#a8b7c2" roughness={0.7} metalness={0.2} />
      </mesh>
    </group>
  );
}
