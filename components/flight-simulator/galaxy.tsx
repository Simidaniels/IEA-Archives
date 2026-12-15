"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  generateGalaxy,
  resolveMorphology,
  structurePoint,
  type GalaxyLayers,
  type PointLayer,
  type QualityTier,
  type ResolvedMorphology,
} from "@/lib/exploration/galaxy-generator";
import type { GalaxyMorphology } from "@/lib/exploration/types";
import type { GameMode } from "@/lib/exploration/types";
import type { SimSharedState } from "@/lib/flight-simulator/game-types";
import { makeGlowTexture } from "./procedural-textures";

/**
 * Procedural galaxies rendered from lib/exploration/galaxy-generator:
 * one THREE.Points per layer (stars, dust lanes, H-II knots, halo,
 * globular clusters) with a custom ShaderMaterial — soft falloff computed
 * in the fragment shader (no sprite texture fetch), per-star twinkle,
 * and differential rotation (inner disc sweeps faster than the rim) done
 * in the vertex shader from a clock that freezes when paused or when the
 * user prefers reduced motion. Galaxy visuals are non-colliding; all
 * flight/approach logic lives in game-canvas and is untouched here.
 */

// -- quality / motion helpers (also used by backdrop + map phases) ---------

interface MemoryNavigator extends Navigator {
  deviceMemory?: number;
}

/** One-time device capability probe → starting quality tier. */
export function detectQualityTier(): QualityTier {
  if (typeof window === "undefined") return "medium";
  const nav = window.navigator as MemoryNavigator;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 820;
  if (coarse || small || cores <= 4 || memory <= 4) return "low";
  if (cores >= 8 && memory >= 8 && window.innerWidth >= 1280) return "high";
  return "medium";
}

/** Starting tier, detected once at mount (client-only canvas tree). */
export function useGalaxyQualityTier(): QualityTier {
  const [tier] = useState<QualityTier>(() => detectQualityTier());
  return tier;
}

/** prefers-reduced-motion, read once at mount. */
export function usePrefersReducedMotion(): boolean {
  const [reduced] = useState<boolean>(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  return reduced;
}

// -- shader material --------------------------------------------------------

const VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aBrightness;
  attribute float aPhase;
  uniform float uTime;
  uniform float uSize;
  uniform float uDiskRadius;
  uniform float uRotationSpeed;
  uniform float uTwinkle;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 pos = position;
    // Differential rotation: omega(r) falls off with radius.
    float rNorm = clamp(length(pos.xy) / max(uDiskRadius, 0.001), 0.0, 1.4);
    float omega = uRotationSpeed * (1.7 / (0.3 + rNorm * 1.5));
    float angle = uTime * omega;
    float c = cos(angle);
    float s = sin(angle);
    pos.xy = mat2(c, -s, s, c) * pos.xy;

    float tw = 1.0;
    if (uTwinkle > 0.5) {
      tw = 0.78 + 0.22 * sin(uTime * 2.1 + aPhase * 6.2831);
    }

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    float worldScale = length(vec3(modelMatrix[0]));
    float worldSize = aSize * uSize * worldScale * (0.85 + 0.15 * tw);
    gl_PointSize = clamp(
      worldSize * projectionMatrix[1][1] * 0.5 / max(-mv.z, 0.1),
      1.0, 340.0);
    vColor = color;
    vAlpha = aBrightness * tw;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    float core = exp(-d * d * 4.6);
    float halo = exp(-d * d * 1.7) * 0.32;
    float a = (core + halo) * vAlpha * uOpacity;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

interface LayerMaterial {
  material: THREE.ShaderMaterial;
  baseOpacity: number;
}

function makeLayerMaterial(opts: {
  size: number;
  diskRadius: number;
  rotationSpeed: number;
  twinkle: boolean;
  opacity: number;
  blending: THREE.Blending;
}): LayerMaterial {
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: opts.size },
      uDiskRadius: { value: opts.diskRadius },
      uRotationSpeed: { value: opts.rotationSpeed },
      uTwinkle: { value: opts.twinkle ? 1 : 0 },
      uOpacity: { value: opts.opacity },
    },
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: opts.blending,
  });
  return { material, baseOpacity: opts.opacity };
}

function layerGeometry(layer: PointLayer): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(layer.positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(layer.colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(layer.sizes, 1));
  geo.setAttribute("aBrightness", new THREE.BufferAttribute(layer.brightness, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(layer.phases, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1e6);
  return geo;
}

// -- procedural galaxy scene node -------------------------------------------

interface ProceduralGalaxyProps {
  morphology: ResolvedMorphology;
  radius: number;
  tier: QualityTier;
  kind: "hero" | "distant";
  /** Shared galaxy clock (seconds); advanced by the parent, frozen on pause. */
  timeRef: { current: number };
  /** Group whose world position/scale drives LOD (the parallax/hero group). */
  groupRef: { readonly current: THREE.Object3D | null };
  reducedMotion: boolean;
  /** If set, draw this many bright star-system markers on the structure. */
  markerCount?: number;
}

const scratchVec = new THREE.Vector3();

function smoothstep(value: number): number {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * LOD by apparent size (ratio = apparent disc radius / camera distance):
 *   ratio < 0.06        far  — ~40% of stars + core glow only (cheap)
 *   0.06–0.20           mid  — full star draw, halo/globular fade in
 *   0.20–0.45           near — dust lanes + H-II knots fade in
 *   > 0.45              hero — everything at full opacity
 * Cross-fades are smoothstepped; the star draw-range is quantised to
 * 1/20 steps so it does not thrash every frame. No per-frame allocations.
 */
function ProceduralGalaxy({
  morphology,
  radius,
  tier,
  kind,
  timeRef,
  groupRef,
  reducedMotion,
  markerCount,
}: ProceduralGalaxyProps) {
  const generated = useMemo(
    () => generateGalaxy(morphology, { tier, kind, radius }),
    [morphology, tier, kind, radius],
  );

  const built = useMemo(() => {
    const L = generated.layers;
    const mk = (layer: PointLayer) => layerGeometry(layer);
    const geos: Record<keyof GalaxyLayers, THREE.BufferGeometry> = {
      stars: mk(L.stars),
      dust: mk(L.dust),
      nebula: mk(L.nebula),
      halo: mk(L.halo),
      globular: mk(L.globular),
    };
    const twinkle = !reducedMotion;
    const mats: Record<keyof GalaxyLayers, LayerMaterial> = {
      stars: makeLayerMaterial({ size: radius * 0.028, diskRadius: radius, rotationSpeed: morphology.rotationSpeed, twinkle, opacity: 0.95, blending: THREE.AdditiveBlending }),
      dust: makeLayerMaterial({ size: radius * 0.085, diskRadius: radius, rotationSpeed: morphology.rotationSpeed, twinkle: false, opacity: 0.5, blending: THREE.NormalBlending }),
      nebula: makeLayerMaterial({ size: radius * 0.065, diskRadius: radius, rotationSpeed: morphology.rotationSpeed, twinkle, opacity: 0.8, blending: THREE.AdditiveBlending }),
      halo: makeLayerMaterial({ size: radius * 0.022, diskRadius: radius, rotationSpeed: morphology.rotationSpeed, twinkle, opacity: 0.55, blending: THREE.AdditiveBlending }),
      globular: makeLayerMaterial({ size: radius * 0.03, diskRadius: radius, rotationSpeed: morphology.rotationSpeed, twinkle, opacity: 0.9, blending: THREE.AdditiveBlending }),
    };
    return { geos, mats, counts: {
      stars: L.stars.count, dust: L.dust.count, nebula: L.nebula.count,
      halo: L.halo.count, globular: L.globular.count,
    } };
  }, [generated, morphology.rotationSpeed, radius, reducedMotion]);

  const glowTexture = useMemo(() => makeGlowTexture(), []);
  const markerGeometry = useMemo(() => {
    if (!markerCount || markerCount <= 0) return null;
    const positions = new Float32Array(markerCount * 3);
    for (let i = 0; i < markerCount; i += 1) {
      const p = structurePoint(morphology, i);
      positions[i * 3] = p.x * radius;
      positions[i * 3 + 1] = p.y * radius;
      positions[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 1e6);
    return geo;
  }, [markerCount, morphology, radius]);
  const coreGlow = useMemo(
    () => new THREE.Color(morphology.coreColor),
    [morphology.coreColor],
  );
  const armTint = useMemo(
    () => new THREE.Color(morphology.armColor),
    [morphology.armColor],
  );

  // Assets live behind a ref for the frame loop (uniform/draw-range updates
  // are legitimate frame-loop mutations of GPU objects, not React state).
  const assetsRef = useRef(built);
  useEffect(() => {
    assetsRef.current = built;
  }, [built]);

  useEffect(() => {
    return () => {
      for (const geo of Object.values(built.geos)) geo.dispose();
      for (const mat of Object.values(built.mats)) mat.material.dispose();
      if (markerGeometry) markerGeometry.dispose();
      glowTexture.dispose();
    };
  }, [built, glowTexture, markerGeometry]);

  const lastQuantised = useRef(-1);

  useFrame((state) => {
    const assets = assetsRef.current;
    const t = timeRef.current;
    for (const mat of Object.values(assets.mats)) {
      mat.material.uniforms.uTime!.value = t;
    }
    const group = groupRef.current;
    if (!group) return;
    group.getWorldPosition(scratchVec);
    const dist = Math.max(state.camera.position.distanceTo(scratchVec), 1);
    const apparent = (radius * group.scale.x) / dist;

    const haloF = smoothstep((apparent - 0.05) / 0.13);
    const detailF = smoothstep((apparent - 0.16) / 0.26);
    const haloMat = assets.mats.halo;
    const globMat = assets.mats.globular;
    const dustMat = assets.mats.dust;
    const nebMat = assets.mats.nebula;
    haloMat.material.uniforms.uOpacity!.value = haloMat.baseOpacity * haloF;
    globMat.material.uniforms.uOpacity!.value = globMat.baseOpacity * haloF;
    dustMat.material.uniforms.uOpacity!.value = dustMat.baseOpacity * detailF;
    nebMat.material.uniforms.uOpacity!.value = nebMat.baseOpacity * detailF;

    const frac = 0.4 + 0.6 * smoothstep((apparent - 0.04) / 0.3);
    const quantised = Math.round(frac * 20);
    if (quantised !== lastQuantised.current) {
      lastQuantised.current = quantised;
      assets.geos.stars.setDrawRange(
        0,
        Math.max(1, Math.round(assets.counts.stars * (quantised / 20))),
      );
    }
  });

  const tiltRad = THREE.MathUtils.degToRad(morphology.tiltDeg);
  const rotRad = THREE.MathUtils.degToRad(morphology.rotationDeg);
  const coreScale = radius * (0.3 + morphology.bulgeRadius * 1.1);
  const L = generated.layers;

  return (
    <group rotation={[tiltRad, 0, rotRad]}>
      {/* soft core glow + faint wide halo glow, tinted from morphology */}
      <sprite scale={[coreScale, coreScale, 1]}>
        <spriteMaterial
          map={glowTexture}
          color={coreGlow}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </sprite>
      <sprite scale={[radius * 1.5, radius * 1.5, 1]}>
        <spriteMaterial
          map={glowTexture}
          color={armTint}
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          fog={false}
        />
      </sprite>
      {L.halo.count > 0 ? (
        <points geometry={built.geos.halo} material={built.mats.halo.material} frustumCulled={false} />
      ) : null}
      <points geometry={built.geos.stars} material={built.mats.stars.material} frustumCulled={false} />
      {L.globular.count > 0 ? (
        <points geometry={built.geos.globular} material={built.mats.globular.material} frustumCulled={false} />
      ) : null}
      {L.nebula.count > 0 ? (
        <points geometry={built.geos.nebula} material={built.mats.nebula.material} frustumCulled={false} renderOrder={3} />
      ) : null}
      {L.dust.count > 0 ? (
        <points geometry={built.geos.dust} material={built.mats.dust.material} frustumCulled={false} renderOrder={4} />
      ) : null}
      {markerGeometry ? (
        <points geometry={markerGeometry} frustumCulled={false} renderOrder={5}>
          <pointsMaterial
            size={radius * 0.045}
            map={glowTexture}
            color="#bfe9ff"
            transparent
            opacity={0.95}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            fog={false}
          />
        </points>
      ) : null}
    </group>
  );
}

// -- public API (unchanged shapes; new props optional) -----------------------

export interface GalaxyProps {
  /** World position at parallax factor 0. */
  position: [number, number, number];
  /** Disc radius in world units. */
  radius: number;
  /** Tilt of the disc plane (used only when `morphology` is absent). */
  rotation: [number, number, number];
  seed: number;
  /** Rim/outer-arm tint, e.g. "#8f7bb8" violet or "#7fa8c9" natural blue. */
  rimTint: string;
  /** How strongly the galaxy counter-moves against ship movement (0–3). */
  parallax: number;
  sharedRef: { readonly current: SimSharedState };
  /** Morphology for the generator; defaults to a spiral from seed/rimTint. */
  morphology?: GalaxyMorphology;
  /** Quality tier; detected from the device when omitted. */
  tier?: QualityTier;
  /** When paused, the galaxy clock freezes (rotation/twinkle stop). */
  modeRef?: { readonly current: GameMode };
}

/**
 * Builds one spiral-galaxy BufferGeometry (back-compat helper kept for the
 * previous 2,400-point call sites; new code should use generateGalaxy).
 */
export function buildSpiralGalaxyGeometry(
  radius: number,
  seed: number,
  rimTint: string,
  count = 2400,
): THREE.BufferGeometry {
  const generated = generateGalaxy(
    { type: "spiral", armCount: 3, seed, armColor: rimTint },
    { radius, totalPoints: count },
  );
  const layer = generated.layers.stars;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(layer.positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(layer.colors, 3));
  return geo;
}

export function Galaxy({
  position, radius, rotation, seed, rimTint, parallax, sharedRef,
  morphology, tier, modeRef,
}: GalaxyProps) {
  const group = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();
  const detectedTier = useGalaxyQualityTier();
  const resolved = useMemo(
    () =>
      resolveMorphology(
        morphology ?? {
          seed,
          armColor: rimTint,
          tiltDeg: THREE.MathUtils.radToDeg(rotation[0] ?? 0),
          rotationDeg: THREE.MathUtils.radToDeg(rotation[2] ?? 0),
        },
        seed,
      ),
    [morphology, rimTint, rotation, seed],
  );

  useFrame((_, delta) => {
    const paused = modeRef?.current === "paused";
    if (!paused && !reducedMotion) timeRef.current += Math.min(delta, 0.05);
    const target = group.current;
    if (!target) return;
    target.position.set(
      position[0] - sharedRef.current.shipX * parallax,
      position[1] - sharedRef.current.shipY * parallax,
      position[2],
    );
  });

  return (
    <group ref={group} position={position}>
      <ProceduralGalaxy
        morphology={resolved}
        radius={radius}
        tier={tier ?? detectedTier}
        kind="distant"
        timeRef={timeRef}
        groupRef={group}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

/**
 * GAL-001 "Veyraxis Spiral" as seen from the flight deck: a distant speck
 * during the early flight leg that grows to fill the sky as the ship
 * approaches, then passes the camera during the entry sequence. Driven by
 * the shared simulation state (approach / entryProgress), mutated in place
 * on the group — no React re-renders.
 */
export function HeroGalaxy({
  sharedRef,
  rimTint,
  morphology,
  tier,
  modeRef,
  markerCount,
}: {
  sharedRef: { readonly current: SimSharedState };
  rimTint: string;
  morphology?: GalaxyMorphology;
  tier?: QualityTier;
  modeRef?: { readonly current: GameMode };
  /** Star systems to mark on the galaxy structure (by dataset order). */
  markerCount?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();
  const detectedTier = useGalaxyQualityTier();
  const resolved = useMemo(
    () => resolveMorphology(morphology ?? { seed: 1401, armColor: rimTint }, 1401),
    [morphology, rimTint],
  );

  useFrame((_, delta) => {
    const paused = modeRef?.current === "paused";
    if (!paused && !reducedMotion) timeRef.current += Math.min(delta, 0.05);
    const target = group.current;
    if (!target) return;
    const shared = sharedRef.current;
    const approach = smoothstep(shared.approach);
    const entry = THREE.MathUtils.clamp(shared.entryProgress, 0, 1);
    const scale = THREE.MathUtils.lerp(0.45, 2.3, approach) * (1 + entry * 0.9);
    target.scale.setScalar(scale);
    target.position.set(
      4 - shared.shipX * 0.55,
      7 - shared.shipY * 0.55,
      THREE.MathUtils.lerp(-500, -175, approach) + entry * 290,
    );
  });

  return (
    <group ref={group} position={[4, 7, -500]}>
      <ProceduralGalaxy
        morphology={resolved}
        radius={46}
        tier={tier ?? detectedTier}
        kind="hero"
        timeRef={timeRef}
        groupRef={group}
        reducedMotion={reducedMotion}
        markerCount={markerCount}
      />
    </group>
  );
}
