"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { Planet, PlanetVisualProperties } from "@/lib/exploration/types";
import { makeCloudTexture, makeGlowTexture, makePlanetTexture } from "./procedural-textures";

/**
 * Shared planetary body rendering used by the star-system view and the
 * planetary approach/orbit/descent scenes, so a planet looks identical
 * everywhere it appears. Surfaces are canvas-generated per world type;
 * atmosphere is a fresnel rim-glow shader shell.
 */

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOSPHERE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uCoefficient;
  uniform float uPower;
  varying vec3 vNormal;
  void main() {
    float intensity = pow(uCoefficient - dot(vNormal, vec3(0.0, 0.0, 1.0)), uPower);
    gl_FragColor = vec4(uColor, 1.0) * intensity * 1.6;
  }
`;

export function AtmosphereGlow({ radius, color }: { radius: number; color: string }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uCoefficient: { value: 0.62 },
          uPower: { value: 3.4 },
        },
        vertexShader: ATMOSPHERE_VERTEX,
        fragmentShader: ATMOSPHERE_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [color],
  );
  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);
  return (
    <mesh material={material} scale={1.22}>
      <sphereGeometry args={[radius, 40, 28]} />
    </mesh>
  );
}

function SelectionGlow({ radius }: { radius: number }) {
  const sprite = useRef<THREE.Sprite>(null);
  const texture = useMemo(() => makeGlowTexture(), []);
  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);
  useFrame((state) => {
    if (!sprite.current) return;
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.07;
    sprite.current.scale.setScalar(radius * 4.4 * pulse);
  });
  return (
    <sprite ref={sprite} scale={[radius * 4.4, radius * 4.4, 1]}>
      <spriteMaterial
        map={texture}
        color="#4de8ff"
        transparent
        opacity={0.28}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
}

export interface SphereBodyProps {
  visual: PlanetVisualProperties;
  radius: number;
  /** Shared simulation clock; clouds drift with it (freezing on pause). */
  timeRef?: { readonly current: number };
  highlighted?: boolean;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
  /** Roughness override (approach/orbit scenes favour a smoother limb). */
  roughness?: number;
}

export function SphereBody({ visual, radius, timeRef, highlighted = false, onClick, roughness }: SphereBodyProps) {
  const surface = useMemo(() => makePlanetTexture(visual), [visual]);
  const clouds = useMemo(
    () => (visual.cloudiness > 0.04 ? makeCloudTexture(visual.seed, visual.cloudiness) : null),
    [visual],
  );
  const cloudMesh = useRef<THREE.Mesh>(null);

  useEffect(() => {
    return () => {
      surface.dispose();
      clouds?.dispose();
    };
  }, [surface, clouds]);

  useFrame(() => {
    if (cloudMesh.current && timeRef) {
      cloudMesh.current.rotation.y = timeRef.current * 0.012 + visual.seed * 0.01;
    }
  });

  const isVolcanic = visual.type === "volcanic";

  return (
    <group>
      <mesh onClick={onClick}>
        <sphereGeometry args={[radius, 48, 32]} />
        <meshStandardMaterial
          map={surface}
          roughness={roughness ?? (visual.type === "gas-giant" ? 0.65 : visual.type === "ocean" ? 0.55 : 0.92)}
          metalness={0.02}
          emissive={isVolcanic ? new THREE.Color(visual.accentColor) : new THREE.Color("#000000")}
          emissiveMap={isVolcanic ? surface : undefined}
          emissiveIntensity={isVolcanic ? 0.55 : 0}
        />
      </mesh>
      {clouds ? (
        <mesh ref={cloudMesh} scale={1.025} onClick={onClick}>
          <sphereGeometry args={[radius, 40, 26]} />
          <meshStandardMaterial map={clouds} transparent depthWrite={false} roughness={1} metalness={0} />
        </mesh>
      ) : null}
      {visual.atmosphereColor ? <AtmosphereGlow radius={radius} color={visual.atmosphereColor} /> : null}
      {highlighted ? <SelectionGlow radius={radius} /> : null}
    </group>
  );
}

export function PlanetMesh({
  planet,
  radius,
  timeRef,
  highlighted,
  onClick,
}: {
  planet: Planet;
  radius: number;
  timeRef?: { readonly current: number };
  highlighted?: boolean;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
}) {
  return (
    <SphereBody
      visual={planet.visualProperties}
      radius={radius}
      timeRef={timeRef}
      highlighted={highlighted}
      onClick={onClick}
    />
  );
}
