"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Text } from "@react-three/drei";
import * as THREE from "three";

export type ExplorerKeys = { forward: boolean; back: boolean; left: boolean; right: boolean; run: boolean };

export type TerrainSampler = (x: number, z: number) => number;
export type CollisionResolver = (x: number, z: number, radius: number) => { x: number; z: number };

type Props = {
  posRef: React.MutableRefObject<THREE.Vector3>;
  yawRef: React.MutableRefObject<number>;
  cameraAngleRef: React.MutableRefObject<number>;
  keysRef: React.MutableRefObject<ExplorerKeys>;
  frozen?: boolean;
  sampleHeight?: TerrainSampler;
  resolveCollision?: CollisionResolver;
  speedMul?: number;
  destination?: { x: number; y: number; z: number } | THREE.Vector3;
  displayName?: string;
};

export function Astronaut({
  posRef,
  yawRef,
  cameraAngleRef,
  keysRef,
  frozen = false,
  sampleHeight,
  resolveCollision,
  speedMul = 1,
  destination,
  displayName,
}: Props) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);
  const vel = useRef(new THREE.Vector2(0, 0));
  const groundedY = useRef(0);

  const trailRefs = useRef<THREE.Mesh[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.matchMedia("(max-width: 768px)").matches || ("ontouchstart" in window && window.innerWidth < 1024));
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useFrame((state, dt) => {
    const keys = keysRef.current;
    const dtClamped = Math.min(dt, 0.05);
    const heightAt = sampleHeight ?? (() => 0);
    const collide = resolveCollision ?? ((x: number, z: number) => ({ x, z }));

    const targetY = heightAt(posRef.current.x, posRef.current.z);
    groundedY.current = THREE.MathUtils.lerp(groundedY.current, targetY, 1 - Math.exp(-14 * dtClamped));
    posRef.current.y = groundedY.current;

    let actualMoving = false;
    let isRunning = false;

    if (frozen) {
      if (group.current) { group.current.position.copy(posRef.current); group.current.rotation.y = yawRef.current; }
      walkPhase.current += dtClamped * 0.6;
      const idleBob = Math.sin(walkPhase.current * 2) * 0.006;
      if (body.current) body.current.position.y = 0.55 + idleBob;
      if (head.current) head.current.rotation.y = Math.sin(walkPhase.current) * 0.06;
      if (leftArm.current) { leftArm.current.rotation.x = Math.sin(walkPhase.current * 1.5) * 0.02; leftArm.current.rotation.z = 0.08; }
      if (rightArm.current) { rightArm.current.rotation.x = -Math.sin(walkPhase.current * 1.5) * 0.02; rightArm.current.rotation.z = -0.08; }
      if (leftLeg.current) leftLeg.current.rotation.x = 0;
      if (rightLeg.current) rightLeg.current.rotation.x = 0;
      vel.current.multiplyScalar(Math.exp(-10 * dtClamped));
    } else {
      const cam = cameraAngleRef.current;
      const forwardX = Math.sin(cam);
      const forwardZ = Math.cos(cam);
      const rightX = Math.cos(cam);
      const rightZ = -Math.sin(cam);

      let inputX = 0, inputZ = 0;
      if (keys.forward) { inputX += forwardX; inputZ += forwardZ; }
      if (keys.back) { inputX -= forwardX; inputZ -= forwardZ; }
      if (keys.left) { inputX += rightX; inputZ += rightZ; }
      if (keys.right) { inputX -= rightX; inputZ -= rightZ; }

      const inputLen = Math.hypot(inputX, inputZ);
      const moving = inputLen > 0.001;
      const walkSpeed = 3.8 * speedMul;
      const runSpeed = 8.5 * speedMul;
      const maxSpeed = keys.run ? runSpeed : walkSpeed;
      isRunning = keys.run && moving;

      let targetVX = 0, targetVZ = 0;
      if (moving) { targetVX = (inputX / inputLen) * maxSpeed; targetVZ = (inputZ / inputLen) * maxSpeed; }

      const accel = moving ? 14 : 10;
      const lerpV = 1 - Math.exp(-accel * dtClamped);
      vel.current.x += (targetVX - vel.current.x) * lerpV;
      vel.current.y += (targetVZ - vel.current.y) * lerpV;

      if (!moving && vel.current.length() < 0.02) vel.current.set(0, 0);

      actualMoving = vel.current.lengthSq() > 0.0004;
      if (actualMoving) {
        const nextX = posRef.current.x + vel.current.x * dtClamped;
        const nextZ = posRef.current.z + vel.current.y * dtClamped;
        const resolved = collide(nextX, nextZ, 0.5);
        posRef.current.x = resolved.x;
        posRef.current.z = resolved.z;
        const faceX = vel.current.x, faceZ = vel.current.y;
        if (Math.hypot(faceX, faceZ) > 0.05) {
          const targetYaw = Math.atan2(faceX, faceZ);
          let dy = targetYaw - yawRef.current;
          dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          yawRef.current += dy * (1 - Math.exp(-10 * dtClamped));
        }
        const speedRatio = Math.min(1, vel.current.length() / runSpeed);
        walkPhase.current += dtClamped * (6 + speedRatio * 8);
      } else {
        walkPhase.current += dtClamped * 1.5;
      }

      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x, -140, 140);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z, -140, 140);
      groundedY.current = THREE.MathUtils.lerp(groundedY.current, heightAt(posRef.current.x, posRef.current.z), 1 - Math.exp(-18 * dtClamped));
      posRef.current.y = groundedY.current;

      if (group.current) { group.current.position.copy(posRef.current); group.current.rotation.y = yawRef.current; }

      const speedRatio = Math.min(1, vel.current.length() / runSpeed);
      const bob = actualMoving ? Math.abs(Math.sin(walkPhase.current)) * (0.015 + speedRatio * 0.02) : Math.sin(walkPhase.current * 2) * 0.004;
      const swing = actualMoving ? Math.sin(walkPhase.current) * (0.55 + speedRatio * 0.5) : 0;
      const armSwing = actualMoving ? Math.sin(walkPhase.current) * (0.4 + speedRatio * 0.35) : Math.sin(walkPhase.current * 1.5) * 0.03;

      if (body.current) body.current.position.y = 0.55 + bob;
      if (head.current) { head.current.rotation.y = Math.sin(walkPhase.current * 0.4) * (actualMoving ? 0.05 : 0.08); head.current.rotation.x = actualMoving ? 0.02 : 0; }
      if (leftArm.current) { leftArm.current.rotation.x = armSwing * 0.7; leftArm.current.rotation.z = 0.1; }
      if (rightArm.current) { rightArm.current.rotation.x = -armSwing * 0.7; rightArm.current.rotation.z = -0.1; }
      if (leftLeg.current) leftLeg.current.rotation.x = swing;
      if (rightLeg.current) rightLeg.current.rotation.x = -swing;
    }

    // Trail
    if (isMobile && trailRefs.current.length) {
      let dirX = Math.sin(yawRef.current), dirZ = Math.cos(yawRef.current);
      if (destination) {
        const ddx = destination.x - posRef.current.x, ddz = destination.z - posRef.current.z;
        const dlen = Math.hypot(ddx, ddz);
        if (dlen > 0.5) { dirX = ddx / dlen; dirZ = ddz / dlen; }
      }
      const trailYaw = Math.atan2(dirX, dirZ);
      for (let i = 0; i < trailRefs.current.length; i++) {
        const m = trailRefs.current[i];
        if (!m) continue;
        const dist = 0.9 + i * 0.42;
        m.position.set(posRef.current.x + dirX * dist, heightAt(posRef.current.x + dirX * dist, posRef.current.z + dirZ * dist) + 0.1, posRef.current.z + dirZ * dist);
        m.rotation.set(-Math.PI / 2, 0, trailYaw);
        const mat = m.material as THREE.MeshBasicMaterial;
        if (mat) { const pulse = 0.6 + 0.4 * Math.sin(state.clock.elapsedTime * 4 + i * 0.9); mat.opacity = Math.max(0.08, (0.2 + pulse * 0.35) - i * 0.05); }
        m.visible = true;
      }
    } else if (trailRefs.current.length) {
      for (const m of trailRefs.current) if (m) m.visible = false;
    }
  });

  const shell = "#e8edf2";
  const shellDark = "#9aa6b2";
  const joint = "#3d4650";
  const accent = "#4de8ff";
  const rawName = (displayName || "").trim();
  const name = rawName.length > 0 ? rawName.toUpperCase() : "EXPLORER";
  const NAMEPLATE_Y = 1.77;

  return (
    <group ref={group} scale={2.2}>
      {isMobile && [0,1,2,3,4].map((i) => (
        <mesh key={i} ref={(el) => { if (el) trailRefs.current[i] = el; }} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, 0.28]} />
          <meshBasicMaterial color={accent} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}

      {/* Slim tall astronaut */}
      <group ref={body} position={[0, 0.55, 0]}>
        {/* Torso - slim, slightly taller */}
        <mesh castShadow position={[0, 0.46, 0]}>
          <boxGeometry args={[0.38, 0.78, 0.22]} />
          <meshStandardMaterial color={shell} roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.56, 0.115]}>
          <boxGeometry args={[0.2, 0.14, 0.02]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0.24, 0.78, 0]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshStandardMaterial color={joint} roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[-0.24, 0.78, 0]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshStandardMaterial color={joint} roughness={0.5} metalness={0.6} />
        </mesh>

        {/* Helmet */}
        <group ref={head} position={[0, 1.02, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.15, 24, 24]} />
            <meshStandardMaterial color={shell} roughness={0.3} metalness={0.45} />
          </mesh>
          <mesh position={[0, -0.01, 0.1]}>
            <boxGeometry args={[0.22, 0.1, 0.12]} />
            <meshStandardMaterial color="#0a1520" roughness={0.15} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.01, 0.165]}>
            <boxGeometry args={[0.18, 0.02, 0.01]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} />
          </mesh>
        </group>

        {/* Arms - slim */}
        <group ref={leftArm} position={[0.28, 0.74, 0]}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.05, 0.26, 4, 8]} />
            <meshStandardMaterial color={shell} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={joint} roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.54, 0]}>
            <capsuleGeometry args={[0.045, 0.24, 4, 8]} />
            <meshStandardMaterial color={shellDark} roughness={0.4} metalness={0.35} />
          </mesh>
        </group>
        <group ref={rightArm} position={[-0.28, 0.74, 0]}>
          <mesh castShadow position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.05, 0.26, 4, 8]} />
            <meshStandardMaterial color={shell} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={joint} roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh castShadow position={[0, -0.54, 0]}>
            <capsuleGeometry args={[0.045, 0.24, 4, 8]} />
            <meshStandardMaterial color={shellDark} roughness={0.4} metalness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Legs - slim and longer */}
      <group ref={leftLeg} position={[0.1, 0.55, 0]}>
        <mesh castShadow position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.065, 0.4, 4, 8]} />
          <meshStandardMaterial color={shell} roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh position={[0, -0.54, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color={joint} roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0, -0.8, 0.02]}>
          <capsuleGeometry args={[0.055, 0.34, 4, 8]} />
          <meshStandardMaterial color={shellDark} roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh castShadow position={[0, -1.05, 0.05]}>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color={joint} roughness={0.5} metalness={0.5} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[-0.1, 0.55, 0]}>
        <mesh castShadow position={[0, -0.28, 0]}>
          <capsuleGeometry args={[0.065, 0.4, 4, 8]} />
          <meshStandardMaterial color={shell} roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh position={[0, -0.54, 0]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color={joint} roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0, -0.8, 0.02]}>
          <capsuleGeometry args={[0.055, 0.34, 4, 8]} />
          <meshStandardMaterial color={shellDark} roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh castShadow position={[0, -1.05, 0.05]}>
          <boxGeometry args={[0.12, 0.08, 0.18]} />
          <meshStandardMaterial color={joint} roughness={0.5} metalness={0.5} />
        </mesh>
      </group>

      {/* Floating name bubble (3D, no DOM root) */}
      <Billboard position={[0, NAMEPLATE_Y, 0]} follow={true}>
        <group>
          {/* Neon glow layers */}
          <mesh position={[0, 0, -0.03]}>
            <planeGeometry args={[0.52, 0.22]} />
            <meshBasicMaterial color="#4de8ff" transparent opacity={0.15} depthWrite={false} depthTest={false} />
          </mesh>
          <mesh position={[0, 0, -0.02]}>
            <planeGeometry args={[0.46, 0.19]} />
            <meshBasicMaterial color="#4de8ff" transparent opacity={0.25} depthWrite={false} depthTest={false} />
          </mesh>
          {/* Border */}
          <mesh position={[0, 0, -0.01]}>
            <planeGeometry args={[0.44, 0.17]} />
            <meshBasicMaterial color="#4de8ff" transparent opacity={0.95} depthWrite={false} depthTest={false} />
          </mesh>
          {/* Main panel */}
          <mesh position={[0, 0, -0.003]}>
            <planeGeometry args={[0.42, 0.15]} />
            <meshBasicMaterial color="rgba(2,10,18,0.85)" transparent opacity={0.95} depthWrite={false} depthTest={false} />
          </mesh>
          <Text
            position={[0, 0, 0.01]}
            fontSize={0.038}
            color="#d9f6ff"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.003}
            outlineColor="#4de8ff"
            maxWidth={0.4}
          >
            {name}
          </Text>
          {/* Glow under text feel */}
          <Text
            position={[0, 0, 0.008]}
            fontSize={0.038}
            color="#4de8ff"
            anchorX="center"
            anchorY="middle"
            fillOpacity={0.35}
            outlineWidth={0}
            maxWidth={0.4}
          >
            {name}
          </Text>
          {/* Tail: 5px wide, 3px tall approx */}
          <mesh position={[0, -0.095, -0.012]}>
            <coneGeometry args={[0.03, 0.045, 3]} />
            <meshBasicMaterial color="#4de8ff" transparent opacity={0.9} depthWrite={false} depthTest={false} />
          </mesh>
          <mesh position={[0, -0.085, -0.006]}>
            <coneGeometry args={[0.022, 0.035, 3]} />
            <meshBasicMaterial color="#4de8ff" transparent opacity={0.35} depthWrite={false} depthTest={false} />
          </mesh>
          <mesh position={[0, -0.078, 0.001]}>
            <coneGeometry args={[0.018, 0.028, 3]} />
            <meshBasicMaterial color="rgba(2,10,18,0.85)" transparent opacity={0.95} depthWrite={false} depthTest={false} />
          </mesh>
        </group>
      </Billboard>
    </group>
  );
}
