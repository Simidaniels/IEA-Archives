"use client";

import { useEffect } from "react";
import type { SimSharedState } from "@/lib/flight-simulator/game-types";
import type { GameMode } from "@/lib/exploration/types";

/**
 * Camera look / rig controls for the flight scene (DOM level):
 * - pointer drag: rotate the camera around the spacecraft (orbit angle / look yaw)
 * - mouse wheel: adjust camera distance
 * - "C": return the camera to its follow position
 *
 * The shared SimSharedState is the single source of truth; FollowCamera reads it
 * every frame. Input is ignored while the map/paused overlays are active or when
 * the pointer is over an interactive control.
 */
export function CameraLookController({
  sharedRef,
  modeRef,
}: {
  sharedRef: { readonly current: SimSharedState };
  modeRef: { readonly current: GameMode };
}) {
  useEffect(() => {
    const shared = sharedRef.current;
    const clamp = (value: number, min: number, max: number) =>
      Math.max(min, Math.min(max, value));

    const isInteractive = (target: EventTarget | null): boolean => {
      const el = target as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      if (tag === "BUTTON" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "A") return true;
      return Boolean(el.closest?.('button, input, textarea, select, a, [role="button"]'));
    };

    const cameraActive = (): boolean => {
      const m = modeRef.current;
      return m !== "paused" && m !== "galaxy-map";
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (!cameraActive()) return;
      if (isInteractive(event.target)) return;
      if (event.button !== 0) return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || !cameraActive()) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      // Horizontal drag orbits around the ship; vertical drag adjusts elevation.
      shared.cameraOrbitAngle = clamp(shared.cameraOrbitAngle + dx * 0.005, -Math.PI, Math.PI);
      shared.cameraElevation = clamp(shared.cameraElevation - dy * 0.01, 0.4, 8);
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onWheel = (event: WheelEvent) => {
      if (!cameraActive()) return;
      if (isInteractive(event.target)) return;
      event.preventDefault();
      const factor = event.deltaY < 0 ? 0.92 : 1.08;
      shared.cameraDistance = clamp(shared.cameraDistance * factor, 4, 60);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "KeyC") return;
      if (!cameraActive()) return;
      if (isInteractive(event.target)) return;
      shared.cameraOrbitAngle = 0;
      shared.cameraLookYaw = 0;
      shared.cameraDistance = 12;
      shared.cameraElevation = 2.15;
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modeRef, sharedRef]);

  return null;
}
