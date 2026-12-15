"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { OmniverseCoreRuntime, CORE_LAYERS, type CoreSelection, type CoreLayerId } from "./omniverse-core-runtime";
import { OmniverseCoreAudio } from "./omniverse-core-audio";

const LAYER_ORDER: CoreLayerId[] = ["universe", "multiverse", "omniverse"];

export function OmniverseCore() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runtimeRef = useRef<OmniverseCoreRuntime | null>(null);
  const audioRef = useRef<OmniverseCoreAudio | null>(null);
  const audioInitRef = useRef(false);
  const [selected, setSelected] = useState<CoreSelection | null>(null);
  const [activeLayer, setActiveLayer] = useState<CoreLayerId | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const audio = new OmniverseCoreAudio();
    audioRef.current = audio;
    setMuted(audio.getMuted());
    // Attempt start on entry; browsers may require a gesture. Fallback: first interaction.
    void (async () => {
      try {
        await audio.init();
        audioInitRef.current = true;
        setMuted(audio.getMuted());
      } catch {
        /* gesture required */
      }
    })();
    return () => { audio.dispose(); audioRef.current = null; };
  }, []);

  const ensureAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audioInitRef.current) {
      audioInitRef.current = true;
      try { await audio.init(); } catch { /* silent */ }
      setMuted(audio.getMuted());
    } else {
      try { await audio.resume(); } catch { /* silent */ }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const runtime = new OmniverseCoreRuntime(canvas, {
      onSelect: (sel) => {
        setSelected(sel);
        setActiveLayer(sel?.layer ?? null);
      },
      onAudioEvent: (event) => {
        audioRef.current?.trigger(event);
      },
      reducedMotion,
    });
    runtimeRef.current = runtime;
    let mounted = true;
    runtime
      .start()
      .then(() => { if (mounted) setReady(true); })
      .catch((err) => {
        console.error(err);
        if (mounted) setError(err instanceof Error ? err.message : "Failed to initialize the Omniverse Core.");
      });
    return () => {
      mounted = false;
      runtime.dispose();
      runtimeRef.current = null;
    };
  }, [reducedMotion]);

  const selectLayer = async (layer: CoreLayerId) => {
    await ensureAudio();
    setActiveLayer(layer);
    const info = CORE_LAYERS[layer];
    setSelected({ title: info.label, description: info.description, layer });
    runtimeRef.current?.focusLayer(layer);
    audioRef.current?.trigger({ type: "layer-select", layer });
  };

  const reset = async () => {
    await ensureAudio();
    setActiveLayer(null);
    setSelected(null);
    runtimeRef.current?.resetView();
    audioRef.current?.trigger({ type: "reset" });
  };

  const toggleMute = async () => {
    await ensureAudio();
    const audio = audioRef.current;
    if (!audio) return;
    const next = await audio.toggleMute();
    setMuted(next);
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#03050B]" onPointerDown={() => { void ensureAudio(); }}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none outline-none" aria-label="The Omniverse Core interactive holographic structure" />

      {/* vignette / atmosphere */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_55%_at_50%_48%,rgba(255,157,0,0.10),transparent_55%),radial-gradient(ellipse_80%_70%_at_50%_50%,transparent_35%,rgba(3,5,11,0.25)_70%,rgba(3,5,11,0.82)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "linear-gradient(rgba(255,157,0,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,157,0,0.18) 1px, transparent 1px)", backgroundSize: "88px 88px" }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#03050B] via-[#03050B]/40 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#03050B] via-[#03050B]/55 to-transparent" />

      {/* HUD corners */}
      <div aria-hidden="true" className="pointer-events-none absolute left-4 top-4 h-8 w-8 border-l border-t border-[#FF9D00]/45 sm:left-6 sm:top-6" />
      <div aria-hidden="true" className="pointer-events-none absolute right-4 top-4 h-8 w-8 border-r border-t border-[#FF9D00]/45 sm:right-6 sm:top-6" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 h-8 w-8 border-b border-l border-[#FF9D00]/45 sm:bottom-6 sm:left-6" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 h-8 w-8 border-b border-r border-[#FF9D00]/45 sm:bottom-6 sm:right-6" />

      {/* right controls */}
      <div className="absolute right-4 top-4 z-10 flex items-center gap-2 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={() => { void toggleMute(); }}
          aria-label={muted ? "Unmute Core audio" : "Mute Core audio"}
          title={muted ? "Unmute audio" : "Mute audio"}
          className="inline-flex size-10 items-center justify-center border border-[#FF9D00]/25 bg-[#03050B]/45 text-[#FFC247]/80 backdrop-blur-md transition-colors hover:border-[#FF9D00]/60 hover:bg-[#FF9D00]/[0.06] hover:text-[#FFC247] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9D00]"
        >
          {muted ? <VolumeX aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
        </button>
        <button
          type="button"
          onClick={() => { void reset(); }}
          aria-label="Reset View"
          title="Reset View"
          className="inline-flex size-10 items-center justify-center border border-[#FF9D00]/25 bg-[#03050B]/45 text-[#FFC247]/80 backdrop-blur-md transition-colors hover:border-[#FF9D00]/60 hover:bg-[#FF9D00]/[0.06] hover:text-[#FFC247] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9D00]"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
        </button>
      </div>

      {/* Layer labels (minimal floating holographic labels) */}
      <div className="absolute left-4 top-1/2 z-10 -translate-y-1/2 space-y-5 sm:left-6">
        {LAYER_ORDER.map((layer) => {
          const info = CORE_LAYERS[layer];
          const active = activeLayer === layer;
          const color = layer === "universe" ? "#38E8FF" : layer === "multiverse" ? "#B56CFF" : "#FFC247";
          const dim = layer === "universe" ? "rgba(56,232,255,0.35)" : layer === "multiverse" ? "rgba(181,108,255,0.35)" : "rgba(255,194,71,0.35)";
          return (
            <button
              key={layer}
              type="button"
              onClick={() => { void selectLayer(layer); }}
              className="group flex items-center gap-3 text-left"
              aria-pressed={active}
              aria-label={`Select ${info.label} layer`}
            >
              <span className="block h-px transition-all" style={{ width: active ? 32 : 20, background: active ? color : dim }} aria-hidden="true" />
              <span>
                <span className="block font-display text-[0.44rem] tracking-[0.24em] uppercase transition-colors" style={{ color: active ? color : dim }}>
                  {info.index} {"//"} {info.label}
                </span>
                <span className="mt-0.5 block font-display text-[0.38rem] tracking-[0.14em] uppercase transition-colors" style={{ color: active ? color : "rgba(180,160,140,0.45)", opacity: active ? 0.8 : 1 }}>
                  {info.short}
                </span>
              </span>
            </button>
          );
        })}
        {activeLayer && (
          <button
            type="button"
            onClick={() => { void reset(); }}
            className="mt-6 flex items-center gap-3 text-left group"
          >
            <span className="block h-px w-5 bg-[#FF9D00]/25" aria-hidden="true" />
            <span className="font-display text-[0.4rem] tracking-[0.18em] text-[#C87912]/75 uppercase group-hover:text-[#FFC247]">
              Return to complete structure
            </span>
          </button>
        )}
      </div>

      {/* selection readout */}
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm">
        {selected ? (
          <div className="pointer-events-auto border bg-[#03050B]/62 p-4 backdrop-blur-md" style={{ borderColor: activeLayer === "universe" ? "rgba(56,232,255,0.28)" : activeLayer === "multiverse" ? "rgba(181,108,255,0.28)" : "rgba(255,157,0,0.25)" }}>
            <p className="font-display text-[0.46rem] tracking-[0.22em] uppercase" style={{ color: activeLayer === "universe" ? "rgba(56,232,255,0.9)" : activeLayer === "multiverse" ? "rgba(181,108,255,0.9)" : "rgba(255,157,0,0.85)" }}>
              {activeLayer ? `${CORE_LAYERS[activeLayer].index} // ${CORE_LAYERS[activeLayer].label}` : "Core observation"}
            </p>
            <h3 className="mt-2 font-display text-sm tracking-[0.12em] uppercase" style={{ color: activeLayer === "universe" ? "#A5F3FF" : activeLayer === "multiverse" ? "#E0B3FF" : "#FFC247" }}>{selected.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#f3d9a6]/75">{selected.description}</p>
            <div className="mt-3 flex gap-3">
              <button type="button" onClick={() => { void (async () => { await ensureAudio(); setSelected(null); setActiveLayer(null); runtimeRef.current?.focusLayer(null); audioRef.current?.trigger({ type: "reset" }); })(); }} className="font-display text-[0.46rem] tracking-[0.16em] text-[#C87912] uppercase hover:text-[#FFC247]">Clear selection</button>
            </div>
          </div>
        ) : (
          <div className="border border-[#FF9D00]/10 bg-[#03050B]/30 p-3 backdrop-blur-sm">
            <p className="font-display text-[0.44rem] tracking-[0.18em] text-[#C87912]/80 uppercase">Drag to rotate // Scroll to zoom // Select a layer or formation</p>
          </div>
        )}
      </div>

      {/* loading / error */}
      {!ready && !error && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#03050B]/55">
          <div className="text-center">
            <p className="font-display text-[0.52rem] tracking-[0.34em] text-[#FF9D00] uppercase">Omniverse Core</p>
            <p className="mt-3 text-sm text-[#f3d9a6]/70">Initializing live structure...</p>
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#03050B]/80 p-6">
          <div className="max-w-lg border border-[#FF6A00]/35 bg-[#1a0d03]/50 p-5">
            <p className="font-display text-[0.55rem] tracking-[0.2em] text-[#FF9D00] uppercase">Core initialization error</p>
            <p className="mt-3 text-sm text-[#f3d9a6]/75">{error}</p>
            <p className="mt-3 text-xs text-[#C87912]">Your browser may not support WebGL. Try a modern desktop browser.</p>
          </div>
        </div>
      )}
    </div>
  );
}
