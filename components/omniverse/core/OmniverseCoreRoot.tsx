"use client";
import dynamic from "next/dynamic";

const OmniverseCore = dynamic(() => import("./OmniverseCore").then((m) => m.OmniverseCore), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center bg-[#03050B]">
      <div className="text-center">
        <p className="font-display text-[0.52rem] tracking-[0.34em] text-[#FF9D00] uppercase">Omniverse Core</p>
        <p className="mt-3 text-sm text-[#f3d9a6]/70">Loading live structure...</p>
      </div>
    </div>
  ),
});

export function OmniverseCoreRoot() {
  return <OmniverseCore />;
}
