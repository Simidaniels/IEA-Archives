"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SimSharedState } from "@/lib/flight-simulator/game-types";

/**
 * IEA-EXPLORER-01 "The Wayfarer" — a procedural deep-space exploration vessel
 * built from Three.js geometry (no external model assets).
 *
 * Orientation: nose toward -Z (the direction of travel), up is +Y, wings ±X.
 * The controller in game-canvas.tsx owns the outer group's position and
 * banking; this component owns the hull detail, engine flames and lights.
 */
export function Spacecraft({
  groupRef,
  sharedRef,
}: {
  groupRef: { current: THREE.Group | null };
  sharedRef: { readonly current: SimSharedState };
}) {
  const flameCenter = useRef<THREE.Mesh>(null);
  const flameRight = useRef<THREE.Mesh>(null);
  const flameLeft = useRef<THREE.Mesh>(null);
  const flameMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const engineLight = useRef<THREE.PointLight>(null);
  const gearRef = useRef<THREE.Group>(null);
  const portLight = useRef<THREE.MeshStandardMaterial>(null);
  const starboardLight = useRef<THREE.MeshStandardMaterial>(null);
  const mastLight = useRef<THREE.MeshStandardMaterial>(null);

  /** Swept wing planform, extruded thin. Shape +Y becomes world -Z (forward). */
  const wingGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.6);
    shape.lineTo(2.7, -0.2);
    shape.lineTo(2.7, -0.8);
    shape.lineTo(0, -0.9);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.09, bevelEnabled: false });
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      wingGeometry.dispose();
    };
  }, [wingGeometry]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const thrust = THREE.MathUtils.clamp(sharedRef.current.thrust, 0, 1.4);
    const flicker = 1 + Math.sin(t * 23) * 0.08 + Math.sin(t * 41 + 1.3) * 0.05;
    // Local Y is the cone axis; the mesh rotation maps it to world +Z.
    // With gear deployed the plumes shorten (touchdown throttle-down), so
    // they never spear through the surface ahead of the feet.
    const gearAmount = THREE.MathUtils.clamp(sharedRef.current.gear, 0, 1);
    const stretch = Math.max(0.12, (0.45 + thrust * 0.75) * flicker * (1 - gearAmount * 0.7));
    flameCenter.current?.scale.set(1, stretch, 1);
    flameRight.current?.scale.set(1, stretch, 1);
    flameLeft.current?.scale.set(1, stretch, 1);
    if (flameMaterial.current) {
      flameMaterial.current.opacity = 0.28 + thrust * 0.4;
    }
    if (engineLight.current) {
      engineLight.current.intensity = 5 + thrust * 16;
    }
    // Landing gear retracts into the rear hull when stowed (scale ≈ 0).
    if (gearRef.current) {
      gearRef.current.scale.setScalar(Math.max(0.001, THREE.MathUtils.clamp(sharedRef.current.gear, 0, 1)));
    }
    const blink = (phase: number) => (Math.sin(t * 3.6 + phase) > 0.35 ? 2.8 : 0.12);
    if (portLight.current) portLight.current.emissiveIntensity = blink(0);
    if (starboardLight.current) starboardLight.current.emissiveIntensity = blink(2.2);
    if (mastLight.current) mastLight.current.emissiveIntensity = Math.sin(t * 2.1) > 0.6 ? 2.4 : 0.5;
  });

  return (
    <group ref={groupRef}>
      {/* ---- fuselage ---- */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.15]}>
        <capsuleGeometry args={[0.44, 2.4, 6, 20]} />
        <meshStandardMaterial color="#9aa7ba" metalness={0.62} roughness={0.38} />
      </mesh>
      {/* tapered nose */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.9]}>
        <coneGeometry args={[0.42, 1.35, 24]} />
        <meshStandardMaterial color="#aebccf" metalness={0.65} roughness={0.3} />
      </mesh>
      {/* pitot / sensor spike */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -2.72]}>
        <cylinderGeometry args={[0.015, 0.045, 0.4, 8]} />
        <meshStandardMaterial color="#6b788c" metalness={0.8} roughness={0.35} />
      </mesh>
      {/* observation canopy */}
      <mesh position={[0, 0.32, -0.95]} scale={[0.8, 0.52, 1.4]}>
        <sphereGeometry args={[0.5, 24, 18]} />
        <meshStandardMaterial
          color="#0a2e3d"
          metalness={0.35}
          roughness={0.18}
          emissive="#155e75"
          emissiveIntensity={0.55}
          transparent
          opacity={0.94}
        />
      </mesh>
      {/* dorsal spine */}
      <mesh position={[0, 0.44, 0.35]}>
        <boxGeometry args={[0.3, 0.16, 1.7]} />
        <meshStandardMaterial color="#39465c" metalness={0.7} roughness={0.42} />
      </mesh>
      {/* sensor pods flanking the nose */}
      {([0.52, -0.52] as const).map((x) => (
        <mesh key={x} rotation={[Math.PI / 2, 0, 0]} position={[x, -0.02, -1.05]}>
          <capsuleGeometry args={[0.13, 0.7, 4, 12]} />
          <meshStandardMaterial color="#5d6c84" metalness={0.7} roughness={0.38} />
        </mesh>
      ))}
      {/* hull panel strips and running-light strips */}
      {([0.45, -0.45] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.1, 0.35]}>
            <boxGeometry args={[0.03, 0.2, 1.5]} />
            <meshStandardMaterial color="#2c3648" metalness={0.6} roughness={0.5} />
          </mesh>
          <mesh position={[x, -0.14, -0.55]}>
            <boxGeometry args={[0.03, 0.05, 0.85]} />
            <meshStandardMaterial color="#062a33" emissive="#22b8d4" emissiveIntensity={1.15} />
          </mesh>
        </group>
      ))}

      {/* ---- engine block ---- */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.55]}>
        <cylinderGeometry args={[0.6, 0.52, 1.05, 24]} />
        <meshStandardMaterial color="#2a3446" metalness={0.72} roughness={0.44} />
      </mesh>
      <mesh position={[0, 0, 1.06]}>
        <torusGeometry args={[0.56, 0.07, 10, 32]} />
        <meshStandardMaterial color="#4c5b73" metalness={0.75} roughness={0.4} />
      </mesh>
      {/* main nozzle */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 2.22]}>
        <cylinderGeometry args={[0.3, 0.46, 0.42, 24, 1, true]} />
        <meshStandardMaterial color="#1b2230" metalness={0.8} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 2.12]}>
        <circleGeometry args={[0.27, 24]} />
        <meshBasicMaterial color="#8fe9ff" />
      </mesh>

      {/* ---- swept wings (extruded planform, mirrored for port) ---- */}
      <mesh geometry={wingGeometry} rotation={[-Math.PI / 2, 0, 0]} position={[0.5, -0.06, 0.95]}>
        <meshStandardMaterial color="#46546b" metalness={0.68} roughness={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={wingGeometry} rotation={[-Math.PI / 2, 0, 0]} position={[-0.5, -0.06, 0.95]} scale={[-1, 1, 1]}>
        <meshStandardMaterial color="#46546b" metalness={0.68} roughness={0.42} side={THREE.DoubleSide} />
      </mesh>
      {/* wing surface panels */}
      {([1, -1] as const).map((side) => (
        <group key={side} position={[side * 1.65, 0.03, 1.45]} rotation={[0, side * -0.22, 0]}>
          <mesh>
            <boxGeometry args={[1.7, 0.03, 0.62]} />
            <meshStandardMaterial color="#333f55" metalness={0.65} roughness={0.48} />
          </mesh>
          <mesh position={[side * 0.95, 0.02, 0]}>
            <boxGeometry args={[0.5, 0.03, 0.4]} />
            <meshStandardMaterial color="#5a6a84" metalness={0.7} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* wingtip pods */}
      {([1, -1] as const).map((side) => (
        <mesh key={side} rotation={[Math.PI / 2, 0, 0]} position={[side * 3.18, -0.02, 1.28]}>
          <capsuleGeometry args={[0.12, 0.62, 4, 12]} />
          <meshStandardMaterial color="#77869c" metalness={0.7} roughness={0.36} />
        </mesh>
      ))}

      {/* ---- intake nacelles under the wings ---- */}
      {([1, -1] as const).map((side) => (
        <group key={side} position={[side * 1.5, -0.2, 1.2]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.3, 0.26, 1.7, 20]} />
            <meshStandardMaterial color="#59687f" metalness={0.72} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0, -0.86]}>
            <torusGeometry args={[0.27, 0.055, 10, 24]} />
            <meshStandardMaterial color="#334055" metalness={0.75} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0, -0.84]} rotation={[0, Math.PI, 0]}>
            <circleGeometry args={[0.24, 24]} />
            <meshBasicMaterial color="#10151f" />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.02]}>
            <cylinderGeometry args={[0.17, 0.27, 0.36, 20, 1, true]} />
            <meshStandardMaterial color="#1b2230" metalness={0.8} roughness={0.42} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, 0.9]}>
            <circleGeometry args={[0.15, 20]} />
            <meshBasicMaterial color="#7fe3ff" />
          </mesh>
        </group>
      ))}

      {/* ---- tail fins and stabilisers ---- */}
      {([1, -1] as const).map((side) => (
        <mesh key={side} position={[side * 0.5, 0.52, 1.6]} rotation={[0, 0, side * -0.3]}>
          <boxGeometry args={[0.07, 0.85, 0.95]} />
          <meshStandardMaterial color="#3d4c63" metalness={0.7} roughness={0.42} />
        </mesh>
      ))}
      <mesh position={[0, 0.16, 2.0]}>
        <boxGeometry args={[1.5, 0.07, 0.55]} />
        <meshStandardMaterial color="#3d4c63" metalness={0.7} roughness={0.42} />
      </mesh>

      {/* ---- radiator panels angled behind the wings ---- */}
      {([1, -1] as const).map((side) => (
        <group key={side} position={[side * 1.05, -0.32, 2.2]} rotation={[0.55, side * 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.95, 0.55, 0.04]} />
            <meshStandardMaterial color="#171e2a" metalness={0.55} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.29, 0]}>
            <boxGeometry args={[0.95, 0.045, 0.045]} />
            <meshStandardMaterial color="#062a33" emissive="#22b8d4" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* ---- mast, dish and navigation lights ---- */}
      <mesh position={[0, 0.72, 0.45]}>
        <cylinderGeometry args={[0.03, 0.05, 0.5, 8]} />
        <meshStandardMaterial color="#8a99ae" metalness={0.85} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.0, 0.45]}>
        <sphereGeometry args={[0.075, 12, 10]} />
        <meshStandardMaterial ref={mastLight} color="#111827" emissive="#ffffff" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[-0.34, 0.5, 0.95]} rotation={[0.9, 0.3, 0]}>
        <coneGeometry args={[0.32, 0.22, 20, 1, true]} />
        <meshStandardMaterial color="#77869c" metalness={0.7} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* port (screen-left, -X) red · starboard (+X) green */}
      <mesh position={[-3.3, 0.02, 1.55]}>
        <sphereGeometry args={[0.08, 12, 10]} />
        <meshStandardMaterial ref={portLight} color="#1a0b12" emissive="#ff4d6d" emissiveIntensity={2} />
      </mesh>
      <mesh position={[3.3, 0.02, 1.55]}>
        <sphereGeometry args={[0.08, 12, 10]} />
        <meshStandardMaterial ref={starboardLight} color="#0b1a12" emissive="#34d399" emissiveIntensity={2} />
      </mesh>

      {/* ---- engine flames (additive cones, scaled by thrust) ---- */}
      <mesh ref={flameCenter} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 2.95]}>
        <coneGeometry args={[0.3, 1.7, 20]} />
        <meshBasicMaterial
          ref={flameMaterial}
          color="#5fd8f7"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={flameRight} rotation={[Math.PI / 2, 0, 0]} position={[1.5, -0.2, 2.45]}>
        <coneGeometry args={[0.17, 1.0, 16]} />
        <meshBasicMaterial
          color="#5fd8f7"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={flameLeft} rotation={[Math.PI / 2, 0, 0]} position={[-1.5, -0.2, 2.45]}>
        <coneGeometry args={[0.17, 1.0, 16]} />
        <meshBasicMaterial
          color="#5fd8f7"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight ref={engineLight} position={[0, 0, 2.8]} color="#4de8ff" intensity={10} distance={11} />

      {/* ---- landing gear: three legs deploy+rearward from the engine block.
             Foot extent ≈ local z 3.1 when deployed (used by touchdown math). ---- */}
      <group ref={gearRef} position={[0, 0, 1.9]} scale={0.001}>
        {([Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6] as const).map((azimuth) => (
          <group key={azimuth} rotation={[0, 0, azimuth]}>
            {/* outward-rearward strut */}
            <mesh position={[0.52, 0, 0.34]} rotation={[0, -0.62, 0]}>
              <boxGeometry args={[1.25, 0.09, 0.09]} />
              <meshStandardMaterial color="#7d8b9f" metalness={0.8} roughness={0.35} />
            </mesh>
            {/* hydraulic piston */}
            <mesh position={[0.3, 0, 0.14]} rotation={[0, -0.62, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.8, 8]} />
              <meshStandardMaterial color="#39465c" metalness={0.85} roughness={0.3} />
            </mesh>
            {/* foot pad */}
            <mesh position={[1.02, 0, 1.02]}>
              <boxGeometry args={[0.55, 0.08, 0.42]} />
              <meshStandardMaterial color="#2c3648" metalness={0.7} roughness={0.45} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
