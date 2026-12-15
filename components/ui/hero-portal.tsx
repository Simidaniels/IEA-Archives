"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { TriangleAlert } from "lucide-react";

const PortalScene = dynamic(() => import("./portal-scene"), {
  ssr: false,
  loading: () => <PortalFallback />,
});

function PortalFallback() {
  return (
    <div aria-hidden="true" className="relative grid h-full w-full place-items-center">
      <div className="absolute size-[62%] rounded-full border border-cyan/40 shadow-[0_0_60px_rgba(77,232,255,0.25),inset_0_0_60px_rgba(139,92,246,0.25)]" />
      <div className="absolute size-[46%] animate-spin-slow rounded-full border border-violet/50 border-dashed" />
      <div className="absolute size-[30%] rounded-full bg-[radial-gradient(circle,rgba(77,232,255,0.22),transparent_70%)]" />
      <div className="size-[12%] rounded-full bg-void shadow-[0_0_40px_rgba(77,232,255,0.6)]" />
    </div>
  );
}

function supportsWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Progressive enhancement wrapper for the Three.js portal:
 * - renders the CSS portal immediately,
 * - upgrades to WebGL only on capable devices,
 * - never upgrades for reduced-motion users.
 */
export function HeroPortal() {
  const [enabled, setEnabled] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    if (!supportsWebgl()) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300));
    const handle = idle(() => setEnabled(true));
    return () => {
      if (window.cancelIdleCallback && typeof handle === "number") window.cancelIdleCallback(handle);
      else window.clearTimeout(handle as number);
    };
  }, [reduced]);

  return (
    <div className="relative aspect-square w-full max-w-[34rem]">
      <div className="absolute inset-0">{enabled ? <PortalScene /> : <PortalFallback />}</div>
      <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 font-display text-[0.5rem] tracking-[0.3em] text-dim uppercase">
        <TriangleAlert aria-hidden="true" className="size-3 text-cyan/70" />
        Threshold telemetry · unstable
      </div>
    </div>
  );
}
