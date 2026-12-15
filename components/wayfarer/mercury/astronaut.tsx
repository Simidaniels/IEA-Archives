"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type ExplorerKeys = { forward: boolean; back: boolean; left: boolean; right: boolean; run: boolean };

export type TerrainSampler = (x: number, z: number) => number;
export type CollisionResolver = (x: number, z: number, radius: number) => { x: number; z: number };

type Props = {
  posRef: React.MutableRefObject<THREE.Vector3>;
  yawRef: React.MutableRefObject<number>;
  /** Camera orbit yaw around the player (radians). Mouse drag controls this. */
  cameraAngleRef: React.MutableRefObject<number>;
  keysRef: React.MutableRefObject<ExplorerKeys>;
  frozen?: boolean;
  /** Planet-specific terrain height sampler. Defaults to flat 0. */
  sampleHeight?: TerrainSampler;
  /** Planet-specific collision resolver. */
  resolveCollision?: CollisionResolver;
  /** Movement speed multiplier (e.g. lower gravity feel). */
  speedMul?: number;
};

/**
 * I.E.A. Explorer Suit - procedural astronaut with stable camera-relative movement.
 */
export function Astronaut({
  posRef,
  yawRef,
  cameraAngleRef,
  keysRef,
  frozen = false,
  sampleHeight,
  resolveCollision,
  speedMul = 1,
}: Props) {
  const group = useRef<THREE.Group>(null);
  const hip = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);
  const vel = useRef(new THREE.Vector2(0, 0));
  const groundedY = useRef(0);

  useFrame((_, dt) => {
    const keys = keysRef.current;
    const dtClamped = Math.min(dt, 0.05);
    const heightAt = sampleHeight ?? (() => 0);
    const collide = resolveCollision ?? ((x: number, z: number) => ({ x, z }));

    const targetY = heightAt(posRef.current.x, posRef.current.z);
    groundedY.current = THREE.MathUtils.lerp(groundedY.current, targetY, 1 - Math.exp(-14 * dtClamped));
    posRef.current.y = groundedY.current;

    if (frozen) {
      if (group.current) {
        group.current.position.copy(posRef.current);
        group.current.rotation.y = yawRef.current;
      }
      walkPhase.current += dtClamped * 0.8;
      const idleSwing = Math.sin(walkPhase.current) * 0.02;
      if (hip.current) hip.current.position.y = 1.02 + Math.sin(walkPhase.current * 0.8) * 0.004;
      if (leftLeg.current) leftLeg.current.rotation.x = idleSwing;
      if (rightLeg.current) rightLeg.current.rotation.x = -idleSwing;
      if (leftArm.current) { leftArm.current.rotation.x = -idleSwing * 0.5; leftArm.current.rotation.z = 0.12; }
      if (rightArm.current) { rightArm.current.rotation.x = idleSwing * 0.5; rightArm.current.rotation.z = -0.12; }
      if (head.current) { head.current.rotation.y = Math.sin(walkPhase.current * 0.5) * 0.04; head.current.rotation.x = 0; }
      vel.current.multiplyScalar(Math.exp(-10 * dtClamped));
      return;
    }

    const cam = cameraAngleRef.current;
    const forwardX = Math.sin(cam);
    const forwardZ = Math.cos(cam);
    const rightX = Math.cos(cam);
    const rightZ = -Math.sin(cam);

    let inputX = 0;
    let inputZ = 0;
    if (keys.forward) { inputX += forwardX; inputZ += forwardZ; }
    if (keys.back) { inputX -= forwardX; inputZ -= forwardZ; }
    if (keys.right) { inputX += rightX; inputZ += rightZ; }
    if (keys.left) { inputX -= rightX; inputZ -= rightZ; }

    const inputLen = Math.hypot(inputX, inputZ);
    const moving = inputLen > 0.001;
    const walkSpeed = 3.8 * speedMul;
    const runSpeed = 8.5 * speedMul;
    const maxSpeed = keys.run ? runSpeed : walkSpeed;

    let targetVX = 0;
    let targetVZ = 0;
    if (moving) {
      targetVX = (inputX / inputLen) * maxSpeed;
      targetVZ = (inputZ / inputLen) * maxSpeed;
    }

    const accel = moving ? 14 : 10;
    const lerpV = 1 - Math.exp(-accel * dtClamped);
    vel.current.x += (targetVX - vel.current.x) * lerpV;
    vel.current.y += (targetVZ - vel.current.y) * lerpV;

    const vLen = vel.current.length();
    if (!moving && vLen < 0.02) { vel.current.set(0, 0); }

    const actualMoving = vel.current.lengthSq() > 0.0004;
    if (actualMoving) {
      const nextX = posRef.current.x + vel.current.x * dtClamped;
      const nextZ = posRef.current.z + vel.current.y * dtClamped;
      const resolved = collide(nextX, nextZ, 0.45);
      posRef.current.x = resolved.x;
      posRef.current.z = resolved.z;

      const faceX = vel.current.x;
      const faceZ = vel.current.y;
      if (Math.hypot(faceX, faceZ) > 0.05) {
        const targetYaw = Math.atan2(faceX, faceZ);
        let dy = targetYaw - yawRef.current;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        const turnLerp = 1 - Math.exp(-10 * dtClamped);
        yawRef.current += dy * turnLerp;
      }

      const speedRatio = Math.min(1, vel.current.length() / runSpeed);
      walkPhase.current += dtClamped * (4.5 + speedRatio * 6.5);
    } else {
      walkPhase.current += dtClamped * 1.2;
    }

    posRef.current.x = THREE.MathUtils.clamp(posRef.current.x, -140, 140);
    posRef.current.z = THREE.MathUtils.clamp(posRef.current.z, -140, 140);

    const targetY2 = heightAt(posRef.current.x, posRef.current.z);
    groundedY.current = THREE.MathUtils.lerp(groundedY.current, targetY2, 1 - Math.exp(-18 * dtClamped));
    posRef.current.y = groundedY.current;

    if (group.current) {
      group.current.position.copy(posRef.current);
      group.current.rotation.y = yawRef.current;
    }

    const speedRatio = Math.min(1, vel.current.length() / runSpeed);
    const swing = actualMoving ? Math.sin(walkPhase.current) * (0.18 + speedRatio * 0.55) : Math.sin(walkPhase.current) * 0.03;
    const bob = actualMoving ? Math.abs(Math.sin(walkPhase.current)) * (0.015 + speedRatio * 0.045) : Math.sin(walkPhase.current * 0.8) * 0.005;

    if (hip.current) hip.current.position.y = 1.02 + bob;
    if (leftLeg.current) leftLeg.current.rotation.x = swing;
    if (rightLeg.current) rightLeg.current.rotation.x = -swing;
    if (leftArm.current) { leftArm.current.rotation.x = -swing * 0.75; leftArm.current.rotation.z = 0.12; }
    if (rightArm.current) { rightArm.current.rotation.x = swing * 0.75; rightArm.current.rotation.z = -0.12; }
    if (head.current) { head.current.rotation.y = Math.sin(walkPhase.current * 0.5) * (actualMoving ? 0.03 : 0.06); head.current.rotation.x = actualMoving ? 0.04 + speedRatio * 0.05 : 0; }
  });

  const suit = "#e6ecef";
  const suitDark = "#c8d3da";
  const joint = "#2f3a42";
  const accent = "#66e6ff";
  const visor = "#2a5f78";

  return (
    <group ref={group}>
      <group ref={hip} position={[0, 1.02, 0]}>
        <mesh castShadow receiveShadow position={[0, -0.05, 0]}>
          <boxGeometry args={[0.36, 0.2, 0.24]} />
          <meshStandardMaterial color={suitDark} roughness={0.65} metalness={0.15} />
        </mesh>
        <mesh castShadow position={[0, -0.16, 0]}>
          <boxGeometry args={[0.32, 0.08, 0.22]} />
          <meshStandardMaterial color={joint} roughness={0.7} metalness={0.25} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.32, 0]}>
          <boxGeometry args={[0.44, 0.52, 0.28]} />
          <meshStandardMaterial color={suit} roughness={0.6} metalness={0.12} />
        </mesh>
        <mesh castShadow position={[0, 0.36, 0.145]}>
          <boxGeometry args={[0.26, 0.22, 0.03]} />
          <meshStandardMaterial color={"#d7e2ea"} roughness={0.45} metalness={0.2} />
        </mesh>
        <mesh position={[0.06, 0.4, 0.165]}>
          <boxGeometry args={[0.06, 0.02, 0.01]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} />
        </mesh>
        <mesh castShadow position={[0, 0.62, 0]}>
          <cylinderGeometry args={[0.13, 0.16, 0.1, 14]} />
          <meshStandardMaterial color={"#c5d1d9"} roughness={0.55} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[0.28, 0.5, 0]}>
          <boxGeometry args={[0.16, 0.12, 0.2]} />
          <meshStandardMaterial color={suitDark} roughness={0.6} metalness={0.18} />
        </mesh>
        <mesh castShadow position={[-0.28, 0.5, 0]}>
          <boxGeometry args={[0.16, 0.12, 0.2]} />
          <meshStandardMaterial color={suitDark} roughness={0.6} metalness={0.18} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 0.34, -0.2]}>
          <boxGeometry args={[0.34, 0.46, 0.18]} />
          <meshStandardMaterial color={"#d2dce3"} roughness={0.7} metalness={0.15} />
        </mesh>
        <mesh castShadow position={[0, 0.42, -0.3]}>
          <boxGeometry args={[0.2, 0.26, 0.06]} />
          <meshStandardMaterial color={"#b8c6d0"} roughness={0.65} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[0.1, 0.3, -0.32]}>
          <cylinderGeometry args={[0.045, 0.045, 0.38, 10]} />
          <meshStandardMaterial color={"#cfd8de"} roughness={0.35} metalness={0.35} />
        </mesh>
        <mesh castShadow position={[-0.1, 0.3, -0.32]}>
          <cylinderGeometry args={[0.045, 0.045, 0.38, 10]} />
          <meshStandardMaterial color={"#cfd8de"} roughness={0.35} metalness={0.35} />
        </mesh>

        <group ref={head} position={[0, 0.84, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.2, 22, 22]} />
            <meshStandardMaterial color={"#e8eff3"} roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, -0.01, 0.09]}>
            <sphereGeometry args={[0.155, 20, 20, 0, Math.PI * 2, 0.2, Math.PI * 0.55]} />
            <meshStandardMaterial color={visor} roughness={0.08} metalness={0.5} transparent opacity={0.92} />
          </mesh>
          <mesh position={[0, -0.01, 0.06]} rotation={[0.15, 0, 0]}>
            <torusGeometry args={[0.155, 0.015, 10, 28, Math.PI]} />
            <meshStandardMaterial color={"#cfd9df"} roughness={0.4} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0, -0.05]}>
            <sphereGeometry args={[0.16, 14, 14]} />
            <meshStandardMaterial color={"#dfe8ee"} roughness={0.5} metalness={0.15} />
          </mesh>
        </group>

        <group ref={leftArm} position={[0.33, 0.45, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
            <meshStandardMaterial color={suit} roughness={0.6} metalness={0.12} />
          </mesh>
          <mesh castShadow position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color={joint} roughness={0.7} metalness={0.2} />
          </mesh>
          <mesh castShadow position={[0, -0.56, 0]}>
            <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
            <meshStandardMaterial color={suitDark} roughness={0.65} metalness={0.12} />
          </mesh>
          <mesh castShadow position={[0, -0.78, 0.02]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color={"#d8e1e8"} roughness={0.55} metalness={0.2} />
          </mesh>
        </group>

        <group ref={rightArm} position={[-0.33, 0.45, 0]}>
          <mesh castShadow position={[0, -0.16, 0]}>
            <capsuleGeometry args={[0.075, 0.28, 6, 10]} />
            <meshStandardMaterial color={suit} roughness={0.6} metalness={0.12} />
          </mesh>
          <mesh castShadow position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color={joint} roughness={0.7} metalness={0.2} />
          </mesh>
          <mesh castShadow position={[0, -0.56, 0]}>
            <capsuleGeometry args={[0.065, 0.26, 6, 10]} />
            <meshStandardMaterial color={suitDark} roughness={0.65} metalness={0.12} />
          </mesh>
          <mesh castShadow position={[0, -0.78, 0.02]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color={"#d8e1e8"} roughness={0.55} metalness={0.2} />
          </mesh>
        </group>
      </group>

      <group ref={leftLeg} position={[0.12, 0.86, 0]}>
        <mesh castShadow position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.095, 0.32, 6, 10]} />
          <meshStandardMaterial color={suit} roughness={0.62} metalness={0.12} />
        </mesh>
        <mesh castShadow position={[0, -0.44, 0.02]}>
          <sphereGeometry args={[0.085, 10, 10]} />
          <meshStandardMaterial color={joint} roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[0, -0.68, 0]}>
          <capsuleGeometry args={[0.085, 0.34, 6, 10]} />
          <meshStandardMaterial color={suitDark} roughness={0.65} metalness={0.12} />
        </mesh>
        <mesh castShadow position={[0, -0.98, 0.07]}>
          <boxGeometry args={[0.14, 0.12, 0.32]} />
          <meshStandardMaterial color={"#dfe7ec"} roughness={0.7} metalness={0.18} />
        </mesh>
      </group>

      <group ref={rightLeg} position={[-0.12, 0.86, 0]}>
        <mesh castShadow position={[0, -0.2, 0]}>
          <capsuleGeometry args={[0.095, 0.32, 6, 10]} />
          <meshStandardMaterial color={suit} roughness={0.62} metalness={0.12} />
        </mesh>
        <mesh castShadow position={[0, -0.44, 0.02]}>
          <sphereGeometry args={[0.085, 10, 10]} />
          <meshStandardMaterial color={joint} roughness={0.7} metalness={0.2} />
        </mesh>
        <mesh castShadow position={[0, -0.68, 0]}>
          <capsuleGeometry args={[0.085, 0.34, 6, 10]} />
          <meshStandardMaterial color={suitDark} roughness={0.65} metalness={0.12} />
        </mesh>
        <mesh castShadow position={[0, -0.98, 0.07]}>
          <boxGeometry args={[0.14, 0.12, 0.32]} />
          <meshStandardMaterial color={"#dfe7ec"} roughness={0.7} metalness={0.18} />
        </mesh>
      </group>
    </group>
  );
}
