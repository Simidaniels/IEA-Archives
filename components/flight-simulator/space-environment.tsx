"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import { mulberry32 } from "@/lib/flight-simulator/game-state";
import type { SimSharedState } from "@/lib/flight-simulator/game-types";
import type { GameMode } from "@/lib/exploration/types";
import { Galaxy } from "./galaxy";
import type { QualityTier } from "@/lib/exploration/galaxy-generator";
import { makeGlowTexture, makeNebulaTexture } from "./procedural-textures";

/**
 * Deep-space environment: near-black void, layered star fields, streaming
 * near-field dust, four distant spiral galaxies, faint nebula veils and a
 * ringed planet with a moon. Distant layers are parallax-locked to the ship
 * so they read as being at effective infinity; only the near dust streams
 * past at flight speed.
 */

const NEAR_DUST_COUNT = 650;
const NEAR_DUST_DEPTH = 160;

function NearDust({
  sharedRef,
  modeRef,
}: {
  sharedRef: { readonly current: SimSharedState };
  modeRef: { readonly current: GameMode };
}) {
  const points = useRef<THREE.Points>(null);
  const glowTexture = useMemo(() => makeGlowTexture(), []);
  const geometry = useMemo(() => {
    const rand = mulberry32(7717);
    const positions = new Float32Array(NEAR_DUST_COUNT * 3);
    const colors = new Float32Array(NEAR_DUST_COUNT * 3);
    const palette = ["#cfd6ea", "#b8c4dd", "#e8e2d2", "#9fb4d8"].map((hex) => new THREE.Color(hex));
    for (let i = 0; i < NEAR_DUST_COUNT; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 64;
      positions[i * 3 + 1] = (rand() - 0.5) * 36;
      positions[i * 3 + 2] = 12 - rand() * NEAR_DUST_DEPTH;
      const color = palette[Math.floor(rand() * palette.length)] ?? palette[0]!;
      const brightness = 0.25 + rand() * 0.75;
      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      glowTexture.dispose();
    };
  }, [geometry, glowTexture]);

  useFrame((_, delta) => {
    const obj = points.current;
    if (!obj || modeRef.current === "paused") return;
    const attr = obj.geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const speed = sharedRef.current.worldSpeed * delta;
    if (speed > 0) {
      for (let i = 2; i < arr.length; i += 3) {
        arr[i] = arr[i]! + speed;
        if (arr[i]! > 13) arr[i] = arr[i]! - NEAR_DUST_DEPTH;
      }
      attr.needsUpdate = true;
    }
    // Slight counter-offset sells lateral motion against the far layers.
    obj.position.x = -sharedRef.current.shipX * 0.35;
    obj.position.y = -sharedRef.current.shipY * 0.35;
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        size={0.14}
        map={glowTexture}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function NebulaVeils() {
  const violet = useMemo(() => makeNebulaTexture("122,102,158"), []);
  const ember = useMemo(() => makeNebulaTexture("150,92,62"), []);
  const slate = useMemo(() => makeNebulaTexture("82,104,116"), []);
  useEffect(() => {
    return () => {
      violet.dispose();
      ember.dispose();
      slate.dispose();
    };
  }, [violet, ember, slate]);
  return (
    <group>
      <sprite position={[-95, 34, -250]} scale={[230, 150, 1]}>
        <spriteMaterial map={violet} transparent opacity={0.13} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[105, -28, -265]} scale={[260, 170, 1]}>
        <spriteMaterial map={ember} transparent opacity={0.09} depthWrite={false} fog={false} />
      </sprite>
      <sprite position={[10, 70, -285]} scale={[300, 180, 1]}>
        <spriteMaterial map={slate} transparent opacity={0.08} depthWrite={false} fog={false} />
      </sprite>
    </group>
  );
}

function DistantBodies({ sharedRef }: { sharedRef: { readonly current: SimSharedState } }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    group.current.position.set(-sharedRef.current.shipX * 1.5, -sharedRef.current.shipY * 1.5, 0);
  });
  return (
    <group ref={group}>
      {/* ringed planet, far left */}
      <group position={[-54, 15, -180]} rotation={[0.35, 0.2, 0.12]}>
        <mesh>
          <sphereGeometry args={[3.4, 32, 24]} />
          <meshStandardMaterial color="#9c8a6b" roughness={0.92} metalness={0.02} emissive="#1d160b" emissiveIntensity={0.6} />
        </mesh>
        <mesh rotation={[2.65, 0, 0.25]}>
          <ringGeometry args={[4.1, 6.4, 48]} />
          <meshBasicMaterial color="#b3a284" transparent opacity={0.42} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      {/* moon, lower right */}
      <mesh position={[42, -20, -170]}>
        <sphereGeometry args={[1.3, 24, 18]} />
        <meshStandardMaterial color="#8d939e" roughness={0.95} metalness={0.02} emissive="#0d0f14" emissiveIntensity={0.7} />
      </mesh>
      {/* small pale companion star system glow, upper right */}
      <mesh position={[58, 26, -195]}>
        <sphereGeometry args={[0.9, 20, 14]} />
        <meshBasicMaterial color="#e8ecf4" fog={false} />
      </mesh>
    </group>
  );
}

/** Distant-galaxy morphologies (module constants so identities — and the
 * memoized generator output keyed on them — stay stable across renders). */
const BARRED_SPIRAL_MORPH = {
  type: "barred-spiral", armCount: 2, armTightness: 16, barLength: 0.38,
  bulgeRadius: 0.2, bulgeFlattening: 0.7, diskThickness: 0.05,
  tiltDeg: 60, rotationDeg: 23, starPopulation: 0.6, dustAmount: 0.65,
  nebulaDensity: 0.55, coreColor: "#ffe3b8", armColor: "#a8b8e8",
  seed: 101, rotationSpeed: 0.01,
} as const;
const ELLIPTICAL_MORPH = {
  type: "elliptical", bulgeRadius: 0.55, bulgeFlattening: 0.62,
  tiltDeg: 35, rotationDeg: 331, starPopulation: 0.07,
  coreColor: "#ffd9a8", armColor: "#e8b98a", seed: 202, rotationSpeed: 0.002,
} as const;
const LENTICULAR_MORPH = {
  type: "lenticular", bulgeRadius: 0.3, bulgeFlattening: 0.5,
  diskThickness: 0.09, tiltDeg: 78, rotationDeg: 63,
  starPopulation: 0.22, dustAmount: 0.15, nebulaDensity: 0.04,
  coreColor: "#f2e4c8", armColor: "#bcd0e8", seed: 303, rotationSpeed: 0.005,
} as const;
const IRREGULAR_MORPH = {
  type: "irregular", diskThickness: 0.17, tiltDeg: 48, rotationDeg: 115,
  starPopulation: 0.72, dustAmount: 0.6, nebulaDensity: 0.75,
  coreColor: "#ffd0b0", armColor: "#e8a8c8", seed: 404, rotationSpeed: 0.004,
} as const;
const RING_MORPH = {
  type: "ring", bulgeRadius: 0.24, diskThickness: 0.045,
  tiltDeg: 28, rotationDeg: 40, starPopulation: 0.48,
  dustAmount: 0.3, nebulaDensity: 0.35,
  coreColor: "#ffe9c4", armColor: "#b8e8d8", seed: 505, rotationSpeed: 0.008,
} as const;

export function SpaceEnvironment({
  sharedRef,
  modeRef,
  tier,
}: {
  sharedRef: { readonly current: SimSharedState };
  modeRef: { readonly current: GameMode };
  /** Galaxy quality tier (adaptive downgrade owned by game-canvas). */
  tier?: QualityTier;
}) {
  return (
    <>
      <color attach="background" args={["#010208"]} />
      <fogExp2 attach="fog" args={["#02030a", 0.0042]} />

      {/* distant twinkling star layers (drei generates the point shells) */}
      <Stars radius={120} depth={90} count={3800} factor={5} saturation={0.03} fade speed={0.6} />
      <Stars radius={170} depth={70} count={2200} factor={8} saturation={0.05} fade speed={0.35} />

      <NearDust sharedRef={sharedRef} modeRef={modeRef} />
      <NebulaVeils />
      <DistantBodies sharedRef={sharedRef} />

      <Galaxy
        position={[-72, 30, -205]}
        radius={30}
        rotation={[1.05, 0.2, 0.4]}
        seed={101}
        rimTint="#8f7bb8"
        parallax={1.1}
        sharedRef={sharedRef}
        modeRef={modeRef}
        tier={tier}
        morphology={BARRED_SPIRAL_MORPH}
      />
      <Galaxy
        position={[88, -16, -225]}
        radius={24}
        rotation={[1.25, -0.3, -0.5]}
        seed={202}
        rimTint="#d8a878"
        parallax={1.4}
        sharedRef={sharedRef}
        modeRef={modeRef}
        tier={tier}
        morphology={ELLIPTICAL_MORPH}
      />
      <Galaxy
        position={[-26, -46, -245]}
        radius={36}
        rotation={[0.85, 0.15, 1.1]}
        seed={303}
        rimTint="#7fa8c9"
        parallax={0.8}
        sharedRef={sharedRef}
        modeRef={modeRef}
        tier={tier}
        morphology={LENTICULAR_MORPH}
      />
      <Galaxy
        position={[52, 52, -270]}
        radius={20}
        rotation={[1.35, 0.4, 2.0]}
        seed={404}
        rimTint="#c98a7a"
        parallax={0.7}
        sharedRef={sharedRef}
        modeRef={modeRef}
        tier={tier}
        morphology={IRREGULAR_MORPH}
      />
      <Galaxy
        position={[-95, -10, -258]}
        radius={18}
        rotation={[0.5, 0.1, 0.7]}
        seed={505}
        rimTint="#9fd8c9"
        parallax={0.9}
        sharedRef={sharedRef}
        modeRef={modeRef}
        tier={tier}
        morphology={RING_MORPH}
      />
    </>
  );
}
