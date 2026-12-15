"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SimSharedState } from "@/lib/flight-simulator/game-types";
import type { GameMode } from "@/lib/exploration/types";

/**
 * Third-person chase camera with a camera rig:
 * - smooth positional tracking behind the ship,
 * - orbit angle / elevation / distance driven by the shared camera state,
 * - free-look yaw applied to the look direction,
 * - cinematic behaviour per mode (briefing arc, game-over shake,
 *   approach/entry FOV kicks).
 * All vectors are persistent refs — no per-frame allocation.
 */
export function FollowCamera({
  sharedRef,
  modeRef,
}: {
  sharedRef: { readonly current: SimSharedState };
  modeRef: { readonly current: GameMode };
}) {
  const desired = useRef(new THREE.Vector3(0, 2, 12));
  const lookDesired = useRef(new THREE.Vector3(0, 0.4, -8));
  const lookPoint = useRef(new THREE.Vector3(0, 0.4, -8));
  const offset = useRef(new THREE.Vector3());
  const shakeStartedAt = useRef<number | null>(null);
  const prevShipYaw = useRef(0);

  useFrame((state, delta) => {
    const camera = state.camera;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const phase = modeRef.current;
    const shared = sharedRef.current;
    const shipX = shared.shipX;
    const shipY = shared.shipY;
    const shipZ = shared.shipZ ?? 0;

    if (phase === "briefing") {
      shakeStartedAt.current = null;
      const arc = Math.sin(t * 0.14) * 0.5;
      desired.current.set(
        shipX * 0.5 + Math.sin(arc) * 12 * 0.55,
        1.7 + Math.cos(arc) * 0.5,
        Math.cos(arc) * (12 + 2.5),
      );
      lookDesired.current.set(shipX * 0.7, shipY * 0.7 + 0.2, -4);
    } else if (phase === "gameover") {
      desired.current.set(shipX, shipY, 12);
      lookDesired.current.set(shipX * 1.12, shipY * 1.05 + 0.55, -14);
    } else {
      // Camera rig: spherical offset (distance/elevation) around the
      // ship, rotated by the orbit angle; free-look yaw bends the
      // look direction around the ship.
      const dist = shared.cameraDistance;
      const elev = shared.cameraElevation;
      const orbit = shared.cameraOrbitAngle;
      offset.current.set(
        Math.sin(orbit) * dist * Math.cos(elev),
        elev,
        Math.cos(orbit) * dist * Math.sin(elev),
      );
      desired.current.set(shipX + offset.current.x, shipY + offset.current.y, shipZ + offset.current.z);
      // Rotate the base look direction (ahead of the ship) by the
      // free-look yaw. The base direction is constant (no accumulation).
      const yaw = shared.cameraLookYaw;
      const baseX = 0;
      const baseY = 0.4;
      const baseZ = -14;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const rx = baseX * cosY - baseZ * sinY;
      const rz = baseX * sinY + baseZ * cosY;
      lookDesired.current.set(shipX + rx, shipY + baseY + 0.1, shipZ + rz);
    }

    const posDamp = 1 - Math.exp(-3.4 * dt);
    camera.position.lerp(desired.current, posDamp);

    if (phase === "gameover") {
      if (shakeStartedAt.current === null) {
        shakeStartedAt.current = t;
      }
      const age = t - shakeStartedAt.current;
      const amplitude = Math.max(0, 0.32 * (1 - age / 0.9));
      if (amplitude > 0) {
        camera.position.x += Math.sin(t * 71) * amplitude;
        camera.position.y += Math.cos(t * 63) * amplitude * 0.8;
      }
    } else {
      shakeStartedAt.current = null;
    }

    const lookDamp = 1 - Math.exp(-6 * dt);
    lookPoint.current.lerp(lookDesired.current, lookDamp);
    camera.lookAt(lookPoint.current);

    // Banking: roll the camera with the ship's heading rate so turns
    // feel grounded. The roll is applied after lookAt each frame.
    const yawDelta = shared.shipYaw - prevShipYaw.current;
    prevShipYaw.current = shared.shipYaw;
    const bank = THREE.MathUtils.clamp(yawDelta * -1.5, -0.5, 0.5);
    if (Math.abs(bank) > 1e-4) {
      camera.rotateZ(bank);
    }

    // Warp-feel FOV kick during the galaxy approach/entry cinematics.
    const perspective = camera as THREE.PerspectiveCamera;
    const targetFov =
      phase === "galaxy-entry" ? 74 : phase === "galaxy-approach" ? 66 : phase === "hyperdrive" ? 70 : phase === "hyperdrive-preparation" ? 60 : 55;
    if (Math.abs(perspective.fov - targetFov) > 0.05) {
      perspective.fov += (targetFov - perspective.fov) * Math.min(1, dt * 2.2);
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
