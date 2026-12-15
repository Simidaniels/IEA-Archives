"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Globe2,
  LocateFixed,
  Minus,
  Network,
  Plus,
  Radar,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ClearanceBadge } from "@/components/ui/badges";
import { cn } from "@/lib/utils";

export interface MapUniverse {
  id: string;
  slug: string;
  name: string;
  classification: "OPEN" | "RESTRICTED" | "CLASSIFIED" | "TOP SECRET" | "EYES ONLY";
  status: string;
  summary: string;
  threat: string;
  coordinates: string;
  civilizations: string[];
  galaxies: string[];
  anomalies: { id: string; name: string; category: string }[];
  gateways: { id: string; slug: string; name: string; status: string; otherName: string }[];
}

export interface MapGateway {
  id: string;
  slug: string;
  name: string;
  status: string;
  originId: string;
  destinationId: string;
}

export interface MapAnomaly {
  id: string;
  slug: string;
  name: string;
  category: string;
  risk: string;
  universeId: string;
}

export interface MapEntity {
  id: string;
  slug: string;
  name: string;
  entityClass: string;
  threat: string;
  status: string;
  universeId?: string;
  containment: string;
}

export interface MapCity {
  id: string;
  slug: string;
  name: string;
  universeId: string;
  locationType: string;
}

export interface MapStation {
  id: string;
  slug: string;
  name: string;
  universeId: string;
  stationClass: string;
}

export interface MapVessel {
  id: string;
  slug: string;
  name: string;
  universeId: string;
  shipClass: string;
}

export interface MapTradeLane {
  id: string;
  name: string;
  fromUniverseId: string;
  toUniverseId: string;
  status: string;
}

interface MultiverseMapProps {
  universes: MapUniverse[];
  gateways: MapGateway[];
  anomalies: MapAnomaly[];
  entities: MapEntity[];
  cities: MapCity[];
  stations: MapStation[];
  vessels: MapVessel[];
  tradeLanes: MapTradeLane[];
}

type Selection =
  | { kind: "universe" | "gateway" | "anomaly" | "entity" | "city" | "station" | "vessel" | "trade"; id: string }
  | null;

type LayerKey = "gateways" | "anomalies" | "entities" | "cities" | "stations" | "trade" | "fleet";

const LAYERS: { key: LayerKey; label: string; color: string }[] = [
  { key: "gateways", label: "Gateways", color: "#4de8ff" },
  { key: "anomalies", label: "Anomalies", color: "#e14fd0" },
  { key: "entities", label: "Entities", color: "#8b5cf6" },
  { key: "cities", label: "Cities", color: "#7df3c0" },
  { key: "stations", label: "Stations", color: "#ffb37a" },
  { key: "trade", label: "Trade", color: "#a78bfa" },
  { key: "fleet", label: "Fleet", color: "#ffd166" },
];

const POSITION: Record<string, { x: number; y: number }> = {
  "UNI-001": { x: 600, y: 390 },
  "UNI-002": { x: 300, y: 250 },
  "UNI-003": { x: 900, y: 250 },
  "UNI-004": { x: 290, y: 560 },
  "UNI-005": { x: 910, y: 560 },
  "UNI-006": { x: 600, y: 130 },
  "UNI-007": { x: 1090, y: 390 },
  "UNI-008": { x: 110, y: 390 },
  "UNI-009": { x: 600, y: 660 },
  "UNI-010": { x: 760, y: 390 },
};

const WIDTH = 1200;
const HEIGHT = 780;

const GATEWAY_COLOR: Record<string, string> = {
  OPEN: "#7df3c0",
  RESTRICTED: "#4de8ff",
  UNSTABLE: "#ffb37a",
  SEALED: "#ff6b6b",
  UNKNOWN: "#9aa6c0",
};

const THREAT_COLOR: Record<string, string> = {
  MINIMAL: "#7df3c0",
  LOW: "#7df3c0",
  MODERATE: "#4de8ff",
  HIGH: "#ffb37a",
  SEVERE: "#ff6b6b",
  UNKNOWN: "#9aa6c0",
};

const CLASSIFICATION_COLOR: Record<string, string> = {
  OPEN: "#7df3c0",
  RESTRICTED: "#4de8ff",
  CLASSIFIED: "#ffd166",
  "TOP SECRET": "#ffb37a",
  "EYES ONLY": "#ff6b6b",
};

function orbit(pos: { x: number; y: number }, index: number, radius: number) {
  const angle = (index * 137.5 * Math.PI) / 180;
  return { x: pos.x + Math.cos(angle) * radius, y: pos.y + Math.sin(angle) * radius };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function fmtThreat(threat: string) {
  return threat || "UNKNOWN";
}

export function MultiverseMap({ universes, gateways, anomalies, entities, cities, stations, vessels, tradeLanes }: MultiverseMapProps) {
  const reduceMotion = useReducedMotion();
  const [scale, setScale] = useState(1);
  const [center, setCenter] = useState({ x: WIDTH / 2, y: HEIGHT / 2 });
  const [targetScale, setTargetScale] = useState(1);
  const [targetCenter, setTargetCenter] = useState({ x: WIDTH / 2, y: HEIGHT / 2 });
  const [selected, setSelected] = useState<Selection>(universes[0] ? { kind: "universe", id: universes[0].id } : null);
  const [hovered, setHovered] = useState<Selection>(null);
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    gateways: true,
    anomalies: true,
    entities: true,
    cities: false,
    stations: false,
    trade: false,
    fleet: false,
  });
  const [classFilter, setClassFilter] = useState<string>("ALL");
  const [threatFilter, setThreatFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [scanState, setScanState] = useState<"idle" | "scanning" | "done">("idle");
  const [scanProgress, setScanProgress] = useState(0);
  const [scanReveal, setScanReveal] = useState(false);
  const [networkMode, setNetworkMode] = useState(false);
  const [analysisMode, setAnalysisMode] = useState(false);
  const [coordsMode, setCoordsMode] = useState(false);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [pulse, setPulse] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);
  const didDragRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const cameraRef = useRef({ scale: 1, cx: WIDTH / 2, cy: HEIGHT / 2, tx: 1, tcx: WIDTH / 2, tcy: HEIGHT / 2 });

  // Smooth camera animation
  useEffect(() => {
    if (reduceMotion) return;
    cameraRef.current.tx = targetScale;
    cameraRef.current.tcx = targetCenter.x;
    cameraRef.current.tcy = targetCenter.y;
    const step = () => {
      const c = cameraRef.current;
      const lerp = (a: number, b: number) => a + (b - a) * 0.14;
      c.scale = lerp(c.scale, c.tx);
      c.cx = lerp(c.cx, c.tcx);
      c.cy = lerp(c.cy, c.tcy);
      setScale(c.scale);
      setCenter({ x: c.cx, y: c.cy });
      const done = Math.abs(c.scale - c.tx) < 0.002 && Math.abs(c.cx - c.tcx) < 0.2 && Math.abs(c.cy - c.tcy) < 0.2;
      if (!done) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        c.scale = c.tx; c.cx = c.tcx; c.cy = c.tcy;
        setScale(c.tx);
        setCenter({ x: c.tcx, y: c.tcy });
        rafRef.current = null;
      }
    };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [targetScale, targetCenter, reduceMotion]);

  const effectiveScale = reduceMotion ? targetScale : scale;
  const effectiveCenter = reduceMotion ? targetCenter : center;

  // Ambient pulse
  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setPulse((p) => (p + 1) % 100000), 60);
    return () => window.clearInterval(id);
  }, [reduceMotion]);

  // Scan animation (interval callback only; no synchronous setState in effect body)
  useEffect(() => {
    if (scanState !== "scanning" || reduceMotion) return;
    let p = 0;
    const id = window.setInterval(() => {
      p += 2.5;
      if (p >= 100) {
        window.clearInterval(id);
        setScanProgress(100);
        setScanState("done");
        setScanReveal(true);
        setLayers((l) => ({ ...l, anomalies: true, entities: true }));
      } else {
        setScanProgress(p);
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [scanState, reduceMotion]);

  const viewWidth = WIDTH / effectiveScale;
  const viewHeight = HEIGHT / effectiveScale;
  const viewX = effectiveCenter.x - viewWidth / 2;
  const viewY = effectiveCenter.y - viewHeight / 2;

  const positions = useMemo(
    () =>
      new Map(
        universes
          .filter((u) => POSITION[u.id])
          .map((u) => [u.id, POSITION[u.id]!]),
      ),
    [universes],
  );

  const filteredUniverses = useMemo(() => {
    return universes.filter((u) => {
      if (classFilter !== "ALL" && u.classification !== classFilter) return false;
      if (threatFilter !== "ALL" && u.threat !== threatFilter) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      return true;
    });
  }, [universes, classFilter, threatFilter, statusFilter]);
  const visibleUniverseIds = useMemo(() => new Set(filteredUniverses.map((u) => u.id)), [filteredUniverses]);

  const selectedUniverse = selected?.kind === "universe" ? universes.find((u) => u.id === selected.id) : undefined;
  const selectedGateway = selected?.kind === "gateway" ? gateways.find((g) => g.id === selected.id) : undefined;
  const selectedAnomaly = selected?.kind === "anomaly" ? anomalies.find((a) => a.id === selected.id) : undefined;
  const selectedEntity = selected?.kind === "entity" ? entities.find((e) => e.id === selected.id) : undefined;
  const selectedCity = selected?.kind === "city" ? cities.find((c) => c.id === selected.id) : undefined;
  const selectedStation = selected?.kind === "station" ? stations.find((s) => s.id === selected.id) : undefined;
  const selectedVessel = selected?.kind === "vessel" ? vessels.find((v) => v.id === selected.id) : undefined;
  const selectedTrade = selected?.kind === "trade" ? tradeLanes.find((t) => t.id === selected.id) : undefined;

  const connectedUniverseIds = useMemo(() => {
    if (!selectedUniverse) return new Set<string>();
    const ids = new Set<string>();
    gateways.forEach((g) => {
      if (g.originId === selectedUniverse.id) ids.add(g.destinationId);
      if (g.destinationId === selectedUniverse.id) ids.add(g.originId);
    });
    return ids;
  }, [selectedUniverse, gateways]);

  const focusOnUniverse = useCallback((id: string, zoom = 1.8) => {
    const pos = POSITION[id];
    if (!pos) return;
    setTargetCenter({ x: pos.x, y: pos.y });
    setTargetScale(zoom);
  }, []);

  const resetView = useCallback(() => {
    setTargetScale(1);
    setTargetCenter({ x: WIDTH / 2, y: HEIGHT / 2 });
    setAnalysisMode(false);
    setCoordsMode(false);
    setNetworkMode(false);
  }, []);

  const zoom = useCallback((factor: number) => {
    setTargetScale((s) => clamp(Number((s * factor).toFixed(2)), 0.8, 3.5));
  }, []);

  const selectUniverse = useCallback((id: string) => {
    setSelected({ kind: "universe", id });
    focusOnUniverse(id, 1.9);
    setRightOpen(true);
  }, [focusOnUniverse]);

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    didDragRef.current = false;
    drag.current = { x: event.clientX, y: event.clientY, cx: targetCenter.x, cy: targetCenter.y, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!drag.current || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const unitsPerPx = (WIDTH / targetScale) / rect.width;
    const dx = (event.clientX - drag.current.x) * unitsPerPx;
    const dy = (event.clientY - drag.current.y) * unitsPerPx;
    if (Math.abs(dx) + Math.abs(dy) > 2) {
      drag.current.moved = true;
      didDragRef.current = true;
    }
    if (drag.current.moved) {
      setTargetCenter({ x: drag.current.cx - dx, y: drag.current.cy - dy });
    }
  };
  const onPointerUp = () => { drag.current = null; };

  const toggleLayer = (key: LayerKey) => setLayers((l) => ({ ...l, [key]: !l[key] }));

  const activeLayerCount = Object.values(layers).filter(Boolean).length;
  const totalAnomalies = anomalies.length;
  const totalEntities = entities.length;
  const accessibleCount = universes.filter((u) => u.classification === "OPEN" || u.classification === "RESTRICTED").length;
  const selectedCoord = selectedUniverse?.coordinates ?? (selectedGateway ? `${selectedGateway.originId} → ${selectedGateway.destinationId}` : "—");

  // Analysis derived from real metadata
  const analysis = useMemo(() => {
    if (!selectedUniverse) return null;
    const connected = selectedUniverse.gateways.length;
    const anomalyCount = selectedUniverse.anomalies.length;
    const civCount = selectedUniverse.civilizations.length;
    const galaxyCount = selectedUniverse.galaxies.length;
    const sealed = selectedUniverse.gateways.filter((g) => g.status === "SEALED").length;
    const unstable = selectedUniverse.gateways.filter((g) => g.status === "UNSTABLE" || g.status === "UNKNOWN").length;
    const accessNote = selectedUniverse.classification === "EYES ONLY"
      ? "Access restricted to EYES ONLY clearance. No unsanctioned traversal."
      : selectedUniverse.classification === "TOP SECRET"
      ? "TOP SECRET record. Operational access requires Directorate authorization."
      : selectedUniverse.classification === "CLASSIFIED"
      ? "CLASSIFIED record. Access limited to cleared personnel."
      : selectedUniverse.classification === "RESTRICTED"
      ? "RESTRICTED record. Standard I.E.A. clearance required."
      : "OPEN record. Baseline access permitted.";
    return { connected, anomalyCount, civCount, galaxyCount, sealed, unstable, accessNote };
  }, [selectedUniverse]);
  const handleScan = () => {
    if (scanState === "scanning") return;
    setScanProgress(0);
    setScanReveal(false);
    if (reduceMotion) {
      setScanProgress(100);
      setScanState("done");
      setScanReveal(true);
      setLayers((l) => ({ ...l, anomalies: true, entities: true }));
      return;
    }
    setScanState("scanning");
  };

  const handleAnalyse = () => {
    if (!selectedUniverse) return;
    setAnalysisMode((v) => !v);
    setRightOpen(true);
  };

  const handleNetwork = () => {
    setNetworkMode((v) => !v);
    setLayers((l) => ({ ...l, gateways: true }));
  };

  const handleCoordinates = () => {
    setCoordsMode((v) => !v);
    if (selectedUniverse) focusOnUniverse(selectedUniverse.id, 2.1);
  };

  const clearSelection = () => {
    setSelected(null);
    setAnalysisMode(false);
    setCoordsMode(false);
  };

  const scanY = viewY + (scanProgress / 100) * viewHeight;

  return (
    <div className="relative overflow-hidden border border-line bg-[#02040c] text-ink">
      {/* Ambient background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_35%,rgba(77,232,255,0.10),transparent_60%),radial-gradient(ellipse_40%_35%_at_75%_20%,rgba(139,92,246,0.10),transparent_60%),radial-gradient(ellipse_50%_40%_at_20%_80%,rgba(77,232,255,0.06),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "linear-gradient(rgba(77,232,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(77,232,255,0.12) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
        <div className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(rgba(77,232,255,0.45) 0.6px, transparent 0.6px)", backgroundSize: "120px 120px" }} />
        <div className="absolute left-0 top-0 h-full w-full bg-[linear-gradient(180deg,rgba(77,232,255,0.03),transparent_18%,transparent_82%,rgba(77,232,255,0.03))]" />
      </div>

      {/* Top HUD */}
      <div className="relative z-20 flex flex-wrap items-start justify-between gap-3 border-b border-line/80 bg-[#040812]/85 px-4 py-3 backdrop-blur-md">
        <div className="flex items-start gap-4">
          <div className="hidden sm:block">
            <div className="font-display text-[0.5rem] tracking-[0.34em] uppercase text-cyan/70">I.E.A. {"//"} INTELLIGENCE SYSTEM</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-block size-1.5 rounded-full bg-[#7df3c0] shadow-[0_0_10px_rgba(125,243,192,0.9)]" />
              <span className="font-display text-[0.72rem] tracking-[0.28em] uppercase text-ink">Continuum Navigator</span>
              <span className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-dim">v4.0</span>
            </div>
            <div className="mt-1 font-display text-[0.48rem] tracking-[0.2em] uppercase text-dim">System status: <span className="text-[#7df3c0]">Operational</span> {"//"} Feed: Archive live</div>
          </div>
          <div className="sm:hidden">
            <div className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan">Continuum Navigator</div>
            <div className="mt-0.5 font-display text-[0.46rem] tracking-[0.16em] uppercase text-dim">I.E.A. {"//"} Operational</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <HudStat label="Universes" value={String(universes.length).padStart(2, "0")} />
          <HudStat label="Accessible" value={String(accessibleCount).padStart(2, "0")} />
          <HudStat label="Gateways" value={String(gateways.length).padStart(2, "0")} />
          <HudStat label="Anomalies" value={String(totalAnomalies).padStart(2, "0")} />
          <div className="hidden md:flex items-center gap-2 border-l border-line/70 pl-4">
            <span className="inline-block size-1.5 rounded-full bg-cyan animate-pulse-soft" />
            <span className="font-display text-[0.48rem] tracking-[0.2em] uppercase text-muted">Active explorer: <span className="text-ink">Authorized operator</span></span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-[#050a16]/80 px-3 py-2 backdrop-blur">
        <div className="flex flex-wrap items-center gap-1.5">
          <ToolButton label="Scan" icon={<Radar className="size-3.5" />} active={scanState === "scanning"} onClick={handleScan} />
          <ToolButton label="Analyse" icon={<ScanSearch className="size-3.5" />} active={analysisMode} onClick={handleAnalyse} disabled={!selectedUniverse} />
          <ToolButton label="Network" icon={<Network className="size-3.5" />} active={networkMode} onClick={handleNetwork} />
          <ToolButton label="Coordinates" icon={<Crosshair className="size-3.5" />} active={coordsMode} onClick={handleCoordinates} />
          <ToolButton label="Reset" icon={<RotateCcw className="size-3.5" />} onClick={resetView} />
          <div className="mx-1 hidden h-5 w-px bg-line/70 sm:block" />
          <ToolButton label="Zoom out" icon={<Minus className="size-3.5" />} onClick={() => zoom(1 / 1.3)} />
          <span className="w-12 text-center font-display text-[0.55rem] tracking-[0.1em] text-dim">{Math.round(effectiveScale * 100)}%</span>
          <ToolButton label="Zoom in" icon={<Plus className="size-3.5" />} onClick={() => zoom(1.3)} />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setLeftOpen((v) => !v)} className="inline-flex items-center gap-1 border border-line px-2 py-1.5 font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim transition-colors hover:border-cyan/60 hover:text-cyan lg:hidden">
            {leftOpen ? <ChevronLeft className="size-3" /> : <ChevronRight className="size-3" />} Registry
          </button>
          <button type="button" onClick={() => setRightOpen((v) => !v)} className="inline-flex items-center gap-1 border border-line px-2 py-1.5 font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim transition-colors hover:border-cyan/60 hover:text-cyan xl:hidden">
            Intel {rightOpen ? <ChevronRight className="size-3" /> : <ChevronLeft className="size-3" />}
          </button>
          <div className="hidden items-center gap-2 font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim sm:flex">
            <Activity className="size-3 text-cyan/70" />
            <span>Layers {activeLayerCount}/{LAYERS.length}</span>
          </div>
        </div>
      </div>
      <div className="relative z-10 grid min-h-[72vh] xl:grid-cols-[280px_minmax(0,1fr)_340px]">
        {/* Left panel */}
        <aside className={cn("border-b border-line/70 bg-[#040913]/72 backdrop-blur-sm xl:border-b-0 xl:border-r", leftOpen ? "block" : "hidden xl:block")}>
          <PanelHeader title="Universe registry" icon={<Globe2 className="size-3.5" />} meta={`${filteredUniverses.length}/${universes.length}`} />
          <div className="space-y-4 p-3">
            <div>
              <p className="mb-2 font-display text-[0.48rem] tracking-[0.18em] uppercase text-dim">Classification filter</p>
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "OPEN", "RESTRICTED", "CLASSIFIED", "TOP SECRET", "EYES ONLY"].map((v) => (
                  <FilterChip key={v} label={v === "ALL" ? "All" : v} active={classFilter === v} onClick={() => setClassFilter(v)} />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-display text-[0.48rem] tracking-[0.18em] uppercase text-dim">Threat filter</p>
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "MODERATE", "HIGH", "SEVERE", "UNKNOWN"].map((v) => (
                  <FilterChip key={v} label={v === "ALL" ? "All" : v} active={threatFilter === v} onClick={() => setThreatFilter(v)} />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 font-display text-[0.48rem] tracking-[0.18em] uppercase text-dim">Status filter</p>
              <div className="flex flex-wrap gap-1.5">
                {["ALL", "ACTIVE", "MONITORED", "QUARANTINED", "CLASSIFIED"].map((v) => (
                  <FilterChip key={v} label={v === "ALL" ? "All" : v} active={statusFilter === v} onClick={() => setStatusFilter(v)} />
                ))}
              </div>
            </div>

            <div className="border-t border-line/60 pt-3">
              <p className="mb-2 font-display text-[0.48rem] tracking-[0.18em] uppercase text-dim">Registered nodes</p>
              <div className="max-h-[32vh] space-y-1 overflow-y-auto pr-1 xl:max-h-[38vh]">
                {filteredUniverses.map((u) => {
                  const active = selected?.kind === "universe" && selected.id === u.id;
                  const color = THREAT_COLOR[u.threat] ?? "#4de8ff";
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => selectUniverse(u.id)}
                      className={cn(
                        "group flex w-full items-center gap-2 border px-2 py-2 text-left transition-all",
                        active ? "border-cyan/50 bg-cyan/[0.08] shadow-[0_0_0_1px_rgba(77,232,255,0.12),inset_0_0_24px_rgba(77,232,255,0.06)]" : "border-transparent hover:border-line/80 hover:bg-white/[0.02]",
                      )}
                    >
                      <span className="relative mt-0.5 flex size-4 shrink-0 items-center justify-center">
                        <span className="absolute inline-block size-2 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
                        {active && <span className="absolute inline-block size-4 rounded-full border border-cyan/50 animate-ping" style={{ animationDuration: "2.4s" }} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-[0.56rem] tracking-[0.14em] uppercase text-ink">{u.name}</span>
                        <span className="block font-display text-[0.44rem] tracking-[0.14em] uppercase text-dim">{`${u.id} // ${u.classification}`}</span>
                      </span>
                      <span className="font-display text-[0.42rem] tracking-[0.12em] uppercase" style={{ color }}>{u.threat}</span>
                    </button>
                  );
                })}
                {filteredUniverses.length === 0 && (
                  <p className="border border-line/50 px-3 py-4 text-center font-display text-[0.5rem] tracking-[0.14em] uppercase text-dim">No nodes match current filters.</p>
                )}
              </div>
            </div>

            <div className="border-t border-line/60 pt-3">
              <p className="mb-2 font-display text-[0.48rem] tracking-[0.18em] uppercase text-dim">Overlay layers</p>
              <div className="flex flex-wrap gap-1.5">
                {LAYERS.map((layer) => {
                  const on = layers[layer.key];
                  return (
                    <button
                      key={layer.key}
                      type="button"
                      onClick={() => toggleLayer(layer.key)}
                      aria-pressed={on}
                      className={cn(
                        "inline-flex items-center gap-1.5 border px-2 py-1 font-display text-[0.46rem] tracking-[0.14em] uppercase transition-colors",
                        on ? "border-line-strong text-ink bg-white/[0.02]" : "border-line/60 text-dim hover:text-muted",
                      )}
                    >
                      <span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: on ? layer.color : "transparent", boxShadow: on ? `0 0 8px ${layer.color}` : undefined, border: on ? "none" : `1px solid ${layer.color}` }} />
                      {layer.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
        {/* Map viewport */}
        <div className="relative min-h-[58vh] overflow-hidden border-b border-line/70 xl:border-b-0 xl:border-r">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute left-4 top-4 h-10 w-10 border-l border-t border-cyan/35" />
            <div className="absolute right-4 top-4 h-10 w-10 border-r border-t border-cyan/35" />
            <div className="absolute bottom-4 left-4 h-10 w-10 border-b border-l border-cyan/35" />
            <div className="absolute bottom-4 right-4 h-10 w-10 border-b border-r border-cyan/35" />
          </div>

          {/* Scan status overlay */}
          <div className="pointer-events-none absolute left-4 top-4 z-10 font-display text-[0.48rem] tracking-[0.18em] uppercase text-cyan/70">
            <div className="flex items-center gap-2">
              <span className={cn("inline-block size-1.5 rounded-full", scanState === "scanning" ? "bg-cyan animate-pulse" : scanState === "done" ? "bg-[#7df3c0]" : "bg-cyan/40")} />
              <span>
                {scanState === "scanning" ? `Scan in progress ${Math.round(scanProgress)}%` : scanState === "done" ? `Scan complete // ${totalAnomalies} anomalies / ${totalEntities} entities indexed` : "Scan standby"}
              </span>
            </div>
            {scanState === "scanning" && (
              <div className="mt-2 h-px w-48 bg-cyan/15">
                <div className="h-px bg-cyan shadow-[0_0_10px_rgba(77,232,255,0.9)] transition-all" style={{ width: `${scanProgress}%` }} />
              </div>
            )}
          </div>

          <div className="pointer-events-none absolute right-4 top-4 z-10 text-right font-display text-[0.46rem] tracking-[0.16em] uppercase text-dim">
            <div>Projection: schematic</div>
            <div className="mt-1 text-cyan/60">Scale {Math.round(effectiveScale * 100)}%</div>
          </div>

          <svg
            ref={svgRef}
            viewBox={`${viewX} ${viewY} ${viewWidth} ${viewHeight}`}
            role="group"
            aria-label="Interactive Continuum Navigator map. Drag to pan, use controls to zoom, scan, analyse and inspect nodes."
            className="h-full min-h-[58vh] w-full cursor-grab touch-none select-none active:cursor-grabbing"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClick={(e) => {
              if (didDragRef.current) { didDragRef.current = false; return; }
              if (e.target === e.currentTarget) clearSelection();
            }}
          >
            <defs>
              <radialGradient id="map-core-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#4de8ff" stopOpacity="0.18" />
                <stop offset="45%" stopColor="#4de8ff" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#4de8ff" stopOpacity="0" />
              </radialGradient>
              <filter id="node-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="soft-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <pattern id="smallGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(77,232,255,0.045)" strokeWidth="0.6" />
              </pattern>
              <pattern id="bigGrid" width="120" height="120" patternUnits="userSpaceOnUse">
                <rect width="120" height="120" fill="url(#smallGrid)" />
                <path d="M 120 0 L 0 0 0 120" fill="none" stroke="rgba(77,232,255,0.09)" strokeWidth="0.8" />
              </pattern>
            </defs>

            {/* Background */}
            <rect x={viewX - 200} y={viewY - 200} width={viewWidth + 400} height={viewHeight + 400} fill="#02050d" onClick={() => { if (didDragRef.current) { didDragRef.current = false; return; } clearSelection(); }} />
            <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="url(#bigGrid)" />
            <circle cx={600} cy={390} r={360} fill="url(#map-core-glow)" />
            {[90, 170, 260, 350].map((r) => (
              <circle key={r} cx={600} cy={390} r={r} fill="none" stroke="rgba(77,232,255,0.07)" strokeWidth={r === 170 || r === 350 ? 1 : 0.6} strokeDasharray={r % 170 === 0 ? "2 8" : "1 10"} />
            ))}
            {/* radial axes */}
            {[0, 30, 60, 90, 120, 150].map((a) => {
              const rad = (a * Math.PI) / 180;
              const x1 = 600 + Math.cos(rad) * 420;
              const y1 = 390 + Math.sin(rad) * 420;
              const x2 = 600 - Math.cos(rad) * 420;
              const y2 = 390 - Math.sin(rad) * 420;
              return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(77,232,255,0.04)" strokeWidth="0.8" />;
            })}
            {/* Outer ring labels */}
            <circle cx={600} cy={390} r={350} fill="none" stroke="rgba(77,232,255,0.10)" strokeWidth="0.8" strokeDasharray="6 10" />
            <text x={610} y={44} fill="rgba(77,232,255,0.28)" fontSize="9" letterSpacing="4" style={{ fontFamily: "var(--font-display)" }}>CONTINUUM BOUNDARY {"//"} OUTER RIM</text>

            {/* Scan sweep */}
            {scanState === "scanning" && (
              <g>
                <rect x={0} y={viewY} width={WIDTH} height={Math.max(0, scanY - viewY)} fill="rgba(77,232,255,0.015)" />
                <line x1={0} y1={scanY} x2={WIDTH} y2={scanY} stroke="rgba(77,232,255,0.75)" strokeWidth="1.5" filter="url(#soft-glow)" />
                <line x1={0} y1={scanY - 18} x2={WIDTH} y2={scanY - 18} stroke="rgba(77,232,255,0.18)" strokeWidth="8" />
                <text x={24} y={scanY - 8} fill="rgba(77,232,255,0.65)" fontSize="9" letterSpacing="3" style={{ fontFamily: "var(--font-display)" }}>SCAN SWEEP {"//"} {Math.round(scanProgress)}%</text>
              </g>
            )}
            {/* Trade lanes */}
            {layers.trade && tradeLanes.map((lane) => {
              const from = positions.get(lane.fromUniverseId);
              const to = positions.get(lane.toUniverseId);
              if (!from || !to || (from.x === to.x && from.y === to.y)) return null;
              if (!visibleUniverseIds.has(lane.fromUniverseId) && !visibleUniverseIds.has(lane.toUniverseId)) return null;
              const mx = (from.x + to.x) / 2;
              const my = (from.y + to.y) / 2;
              const dx = to.x - from.x;
              const dy = to.y - from.y;
              const len = Math.hypot(dx, dy) || 1;
              const curve = 36;
              const cx = mx - (dy / len) * curve;
              const cy = my + (dx / len) * curve;
              const color = lane.status === "OPEN" ? "#7df3c0" : lane.status === "RESTRICTED" ? "#4de8ff" : lane.status === "CONTESTED" ? "#ffb37a" : "#ff6b6b";
              const active = selected?.kind === "trade" && selected.id === lane.id;
              return (
                <g key={lane.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "trade", id: lane.id }); setRightOpen(true); }} className="cursor-pointer">
                  <path d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`} fill="none" stroke="transparent" strokeWidth={14} />
                  <path d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`} fill="none" stroke={color} strokeOpacity={active ? 0.9 : 0.25} strokeWidth={active ? 1.8 : 1} strokeDasharray="3 7" />
                  {active && <text x={cx} y={cy - 6} textAnchor="middle" fill={color} fontSize="9" letterSpacing="1.5" style={{ fontFamily: "var(--font-display)" }}>{`${lane.id} // ${lane.status}`}</text>}
                </g>
              );
            })}

            {/* Gateway connections */}
            {(layers.gateways || networkMode) && gateways.map((gateway) => {
              const origin = positions.get(gateway.originId);
              const destination = positions.get(gateway.destinationId);
              if (!origin || !destination) return null;
              if (!visibleUniverseIds.has(gateway.originId) && !visibleUniverseIds.has(gateway.destinationId)) return null;
              const color = GATEWAY_COLOR[gateway.status] ?? "#9aa6c0";
              const active = selected?.kind === "gateway" && selected.id === gateway.id;
              const relatedToSelected = selectedUniverse ? (gateway.originId === selectedUniverse.id || gateway.destinationId === selectedUniverse.id) : false;
              const dimmed = networkMode
                ? (selectedUniverse ? (!relatedToSelected && !active) : false)
                : (selectedUniverse ? (!relatedToSelected && !active) : false);
              const hi = active || relatedToSelected || (networkMode && !selectedUniverse) || (networkMode && relatedToSelected);
              const strokeOpacity = dimmed ? 0.08 : hi ? 0.95 : 0.35;
              const strokeWidth = active ? 2.4 : hi ? 1.8 : 1;
              const dash = gateway.status === "UNSTABLE" ? "6 5" : gateway.status === "UNKNOWN" ? "2 6" : gateway.status === "SEALED" ? "8 4" : undefined;
              const isSelf = gateway.originId === gateway.destinationId;
              const midX = (origin.x + destination.x) / 2;
              const midY = (origin.y + destination.y) / 2;

              return (
                <g key={gateway.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "gateway", id: gateway.id }); setRightOpen(true); }} className="cursor-pointer">
                  {isSelf ? (
                    <>
                      <circle cx={origin.x - 72} cy={origin.y - 52} r={28} fill="none" stroke="transparent" strokeWidth={14} />
                      <circle cx={origin.x - 72} cy={origin.y - 52} r={28} fill="none" stroke={color} strokeOpacity={strokeOpacity} strokeWidth={strokeWidth} strokeDasharray={dash} />
                      {hi && !reduceMotion && <circle cx={origin.x - 72} cy={origin.y - 52} r={28} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="2 10">
                        <animateTransform attributeName="transform" type="rotate" from={`0 ${origin.x - 72} ${origin.y - 52}`} to={`360 ${origin.x - 72} ${origin.y - 52}`} dur="8s" repeatCount="indefinite" />
                      </circle>}
                      <text x={origin.x - 72} y={origin.y - 88} textAnchor="middle" fill={hi ? color : "rgba(154,166,192,0.55)"} fontSize="8.5" letterSpacing="1.6" style={{ fontFamily: "var(--font-display)" }}>{gateway.id}</text>
                    </>
                  ) : (
                    <>
                      <line x1={origin.x} y1={origin.y} x2={destination.x} y2={destination.y} stroke="transparent" strokeWidth={16} />
                      <line x1={origin.x} y1={origin.y} x2={destination.x} y2={destination.y} stroke={color} strokeOpacity={strokeOpacity} strokeWidth={strokeWidth} strokeDasharray={dash} filter={hi ? "url(#soft-glow)" : undefined} />
                      {hi && !reduceMotion && (
                        <circle r="2.2" fill={color}>
                          <animateMotion dur={gateway.status === "UNSTABLE" ? "2.2s" : "3.6s"} repeatCount="indefinite" path={`M ${origin.x} ${origin.y} L ${destination.x} ${destination.y}`} />
                        </circle>
                      )}
                      <g transform={`translate(${midX}, ${midY - 8})`}>
                        <rect x={-46} y={-9} width={92} height={14} rx={1} fill="rgba(2,4,12,0.72)" stroke={hi ? color : "rgba(77,232,255,0.08)"} strokeWidth={0.6} />
                        <text x={0} y={1} textAnchor="middle" fill={hi ? color : "rgba(154,166,192,0.62)"} fontSize="7.5" letterSpacing="1.2" style={{ fontFamily: "var(--font-display)" }}>
                          {`${gateway.id} // ${gateway.status}`}
                        </text>
                      </g>
                    </>
                  )}
                </g>
              );
            })}
            {/* Anomaly markers */}
            {layers.anomalies && anomalies.map((anomaly, index) => {
              const pos = positions.get(anomaly.universeId);
              if (!pos || !visibleUniverseIds.has(anomaly.universeId)) return null;
              const { x: ax, y: ay } = orbit(pos, index, 64);
              const active = selected?.kind === "anomaly" && selected.id === anomaly.id;
              const revealed = scanReveal || scanState === "scanning";
              const dim = selectedUniverse && selectedUniverse.id !== anomaly.universeId && !active ? 0.35 : 1;
              return (
                <g key={anomaly.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "anomaly", id: anomaly.id }); setRightOpen(true); }} className="cursor-pointer" opacity={dim}>
                  {!reduceMotion && (
                    <circle cx={ax} cy={ay} r={active ? 13 : 9} fill="none" stroke="#e14fd0" strokeOpacity={active ? 0.35 : 0.12} strokeWidth="0.8">
                      <animate attributeName="r" values={active ? "10;15;10" : "8;11;8"} dur={active ? "1.8s" : "2.8s"} repeatCount="indefinite" />
                      <animate attributeName="stroke-opacity" values={active ? "0.4;0.1;0.4" : "0.16;0.04;0.16"} dur={active ? "1.8s" : "2.8s"} repeatCount="indefinite" />
                    </circle>
                  )}
                  <path
                    d={`M ${ax} ${ay - 7} L ${ax + 7} ${ay} L ${ax} ${ay + 7} L ${ax - 7} ${ay} Z`}
                    fill={active ? "rgba(225,79,208,0.35)" : "rgba(225,79,208,0.12)"}
                    stroke="#e14fd0"
                    strokeOpacity={active || revealed ? 0.95 : 0.6}
                    strokeWidth={active ? 1.4 : 0.9}
                    filter={active ? "url(#soft-glow)" : undefined}
                  />
                  <circle cx={ax} cy={ay} r={1.5} fill="#e14fd0" />
                  {(active || (revealed && scale > 1.2)) && (
                    <text x={ax + 10} y={ay - 8} fill="#e8a6dd" fontSize="7.5" letterSpacing="1.2" style={{ fontFamily: "var(--font-display)" }}>
                      {anomaly.id}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Entity markers */}
            {layers.entities && entities.map((entity, index) => {
              const base = entity.universeId ? positions.get(entity.universeId) : undefined;
              const fallback = { x: 980, y: 120 + index * 34 };
              const anchor = base ?? fallback;
              const { x: ex, y: ey } = base ? orbit(anchor, index + 5, 86) : { x: fallback.x + (index % 2) * 28, y: fallback.y };
              const active = selected?.kind === "entity" && selected.id === entity.id;
              const revealed = scanReveal || scanState === "scanning";
              const dim = selectedUniverse && entity.universeId && selectedUniverse.id !== entity.universeId && !active ? 0.35 : 1;
              const s = 7;
              const hex = `M ${ex} ${ey - s} L ${ex + s * 0.9} ${ey - s * 0.45} L ${ex + s * 0.9} ${ey + s * 0.45} L ${ex} ${ey + s} L ${ex - s * 0.9} ${ey + s * 0.45} L ${ex - s * 0.9} ${ey - s * 0.45} Z`;
              return (
                <g key={entity.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "entity", id: entity.id }); setRightOpen(true); }} className="cursor-pointer" opacity={dim}>
                  {!reduceMotion && active && (
                    <circle cx={ex} cy={ey} r={14} fill="none" stroke="#8b5cf6" strokeOpacity="0.25" strokeWidth="0.8" strokeDasharray="2 4">
                      <animateTransform attributeName="transform" type="rotate" from={`0 ${ex} ${ey}`} to={`360 ${ex} ${ey}`} dur="6s" repeatCount="indefinite" />
                    </circle>
                  )}
                  <path d={hex} fill={active ? "rgba(139,92,246,0.28)" : "rgba(139,92,246,0.10)"} stroke="#8b5cf6" strokeOpacity={active || revealed ? 0.95 : 0.55} strokeWidth={active ? 1.3 : 0.8} filter={active ? "url(#soft-glow)" : undefined} />
                  <circle cx={ex} cy={ey} r={1.6} fill={active ? "#c4b5fd" : "#8b5cf6"} />
                  {(active || (revealed && scale > 1.15)) && (
                    <text x={ex + 11} y={ey - 8} fill="#c4b5fd" fontSize="7.5" letterSpacing="1.2" style={{ fontFamily: "var(--font-display)" }}>
                      {entity.id}
                    </text>
                  )}
                </g>
              );
            })}
            {/* Cities */}
            {layers.cities && cities.map((city, index) => {
              const pos = positions.get(city.universeId);
              if (!pos || !visibleUniverseIds.has(city.universeId)) return null;
              const { x, y } = orbit(pos, index, 44);
              const active = selected?.kind === "city" && selected.id === city.id;
              return (
                <g key={city.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "city", id: city.id }); setRightOpen(true); }} className="cursor-pointer">
                  <rect x={x - 3.5} y={y - 3.5} width={7} height={7} transform={`rotate(45 ${x} ${y})`} fill={active ? "#7df3c0" : "rgba(125,243,192,0.18)"} stroke="#7df3c0" strokeOpacity={active ? 0.95 : 0.55} strokeWidth={0.9} />
                  {active && <text x={x + 9} y={y + 3} fill="#7df3c0" fontSize="8" letterSpacing="1" style={{ fontFamily: "var(--font-display)" }}>{city.name}</text>}
                </g>
              );
            })}

            {/* Stations */}
            {layers.stations && stations.map((station, index) => {
              const pos = positions.get(station.universeId);
              if (!pos || !visibleUniverseIds.has(station.universeId)) return null;
              const { x, y } = orbit(pos, index + 3, 56);
              const active = selected?.kind === "station" && selected.id === station.id;
              return (
                <g key={station.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "station", id: station.id }); setRightOpen(true); }} className="cursor-pointer">
                  <circle cx={x} cy={y} r={5} fill="none" stroke="#ffb37a" strokeOpacity={active ? 0.95 : 0.55} strokeWidth={active ? 1.4 : 0.9} />
                  <line x1={x - 8} y1={y} x2={x + 8} y2={y} stroke="#ffb37a" strokeOpacity={active ? 0.9 : 0.35} strokeWidth={0.8} />
                  <line x1={x} y1={y - 8} x2={x} y2={y + 8} stroke="#ffb37a" strokeOpacity={active ? 0.9 : 0.35} strokeWidth={0.8} />
                  {active && <text x={x + 10} y={y + 3} fill="#ffb37a" fontSize="8" letterSpacing="1" style={{ fontFamily: "var(--font-display)" }}>{station.name}</text>}
                </g>
              );
            })}

            {/* Fleet */}
            {layers.fleet && vessels.map((vessel, index) => {
              const pos = positions.get(vessel.universeId);
              if (!pos || !visibleUniverseIds.has(vessel.universeId)) return null;
              const { x, y } = orbit(pos, index + 6, 32);
              const active = selected?.kind === "vessel" && selected.id === vessel.id;
              return (
                <g key={vessel.id} onClick={(e) => { e.stopPropagation(); setSelected({ kind: "vessel", id: vessel.id }); setRightOpen(true); }} className="cursor-pointer">
                  <path d={`M ${x} ${y - 5} L ${x + 4} ${y + 4} L ${x} ${y + 2} L ${x - 4} ${y + 4} Z`} fill={active ? "#ffd166" : "rgba(255,209,102,0.35)"} stroke="#ffd166" strokeOpacity={active ? 0.95 : 0.55} strokeWidth={0.8} />
                  {active && <text x={x + 8} y={y + 3} fill="#ffd166" fontSize="8" letterSpacing="1" style={{ fontFamily: "var(--font-display)" }}>{vessel.id}</text>}
                </g>
              );
            })}
            {/* Universe nodes */}
            {universes.map((universe) => {
              const pos = positions.get(universe.id);
              if (!pos) return null;
              const visible = visibleUniverseIds.has(universe.id);
              const active = selected?.kind === "universe" && selected.id === universe.id;
              const hoveredNode = hovered?.kind === "universe" && hovered.id === universe.id;
              const related = selectedUniverse && (connectedUniverseIds.has(universe.id) || universe.id === selectedUniverse.id);
              const dimmedBySelection = selectedUniverse ? !related && !active : false;
              const threatColor = THREAT_COLOR[universe.threat] ?? "#4de8ff";
              const classColor = CLASSIFICATION_COLOR[universe.classification] ?? "#4de8ff";
              const isDatum = universe.id === "UNI-010";
              const baseR = isDatum ? 18 : 20;
              const r = active ? baseR + 8 : hoveredNode ? baseR + 3 : baseR;
              const nodeOpacity = !visible ? 0.08 : dimmedBySelection ? 0.28 : 1;
              const pulseR = r + 10 + (reduceMotion ? 0 : (Math.sin((pulse + parseInt(universe.id.slice(-2), 10) * 7) / 8) + 1) * 2);

              return (
                <g
                  key={universe.id}
                  onClick={(e) => { e.stopPropagation(); if (!visible) return; selectUniverse(universe.id); }}
                  onPointerEnter={() => setHovered({ kind: "universe", id: universe.id })}
                  onPointerLeave={() => setHovered(null)}
                  className={cn("cursor-pointer", !visible && "pointer-events-none")}
                  opacity={nodeOpacity}
                >
                  {/* threat halo */}
                  <circle cx={pos.x} cy={pos.y} r={r + 28} fill={threatColor} fillOpacity={active ? 0.05 : 0.02} stroke={threatColor} strokeOpacity={active ? 0.22 : 0.08} strokeWidth="0.8" strokeDasharray="3 8" />

                  {/* selection / pulse rings */}
                  {!reduceMotion && (
                    <circle cx={pos.x} cy={pos.y} r={pulseR} fill="none" stroke={active ? "#4de8ff" : classColor} strokeOpacity={active ? 0.28 : 0.12} strokeWidth="0.8" strokeDasharray="2 6">
                      <animateTransform attributeName="transform" type="rotate" from={`0 ${pos.x} ${pos.y}`} to={`360 ${pos.x} ${pos.y}`} dur={active ? "10s" : "22s"} repeatCount="indefinite" />
                    </circle>
                  )}

                  {active && (
                    <>
                      <circle cx={pos.x} cy={pos.y} r={r + 18} fill="none" stroke="#4de8ff" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="8 4 2 4">
                        {!reduceMotion && <animateTransform attributeName="transform" type="rotate" from={`360 ${pos.x} ${pos.y}`} to={`0 ${pos.x} ${pos.y}`} dur="14s" repeatCount="indefinite" />}
                      </circle>
                      {!reduceMotion && (
                        <circle cx={pos.x} cy={pos.y} r={r + 6} fill="none" stroke="#4de8ff" strokeOpacity="0.25" strokeWidth="6">
                          <animate attributeName="r" values={`${r + 4};${r + 22};${r + 4}`} dur="2.8s" repeatCount="indefinite" />
                          <animate attributeName="stroke-opacity" values="0.22;0;0.22" dur="2.8s" repeatCount="indefinite" />
                        </circle>
                      )}
                    </>
                  )}

                  {/* datum marker */}
                  {isDatum && (
                    <g>
                      <line x1={pos.x - r - 10} y1={pos.y} x2={pos.x + r + 10} y2={pos.y} stroke="#ffd166" strokeOpacity="0.35" strokeWidth="0.8" />
                      <line x1={pos.x} y1={pos.y - r - 10} x2={pos.x} y2={pos.y + r + 10} stroke="#ffd166" strokeOpacity="0.35" strokeWidth="0.8" />
                    </g>
                  )}

                  {/* outer node ring */}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={r}
                    fill={active ? "rgba(77,232,255,0.10)" : "rgba(7,16,32,0.88)"}
                    stroke={active ? "#4de8ff" : classColor}
                    strokeOpacity={active ? 1 : hoveredNode ? 0.85 : 0.55}
                    strokeWidth={active ? 1.8 : 1.1}
                    filter={active ? "url(#node-glow)" : undefined}
                  />
                  {/* inner ring */}
                  <circle cx={pos.x} cy={pos.y} r={r - 6} fill="none" stroke={active ? "rgba(77,232,255,0.45)" : "rgba(77,232,255,0.18)"} strokeWidth="0.7" />
                  {/* core */}
                  <circle cx={pos.x} cy={pos.y} r={active ? 5.5 : 4} fill={active ? "#7df3c0" : "#4de8ff"} />
                  <circle cx={pos.x} cy={pos.y} r={active ? 2.2 : 1.8} fill="#e9edf9" fillOpacity="0.9" />

                  {/* classification tick */}
                  <g transform={`translate(${pos.x + r - 2}, ${pos.y - r + 2})`}>
                    <circle cx={0} cy={0} r={5.5} fill="#050913" stroke={classColor} strokeWidth="0.8" />
                    <text x={0} y={2} textAnchor="middle" fill={classColor} fontSize="5.5" style={{ fontFamily: "var(--font-display)", fontWeight: 700 }}>
                      {universe.classification === "EYES ONLY" ? "E" : universe.classification === "TOP SECRET" ? "T" : universe.classification === "CLASSIFIED" ? "C" : universe.classification === "RESTRICTED" ? "R" : "O"}
                    </text>
                  </g>

                  {/* threat indicator */}
                  <g transform={`translate(${pos.x - r + 2}, ${pos.y - r + 2})`}>
                    <rect x={-8} y={-5} width={16} height={10} rx={1} fill="#050913" stroke={threatColor} strokeWidth="0.7" strokeOpacity="0.9" />
                    <text x={0} y={2.2} textAnchor="middle" fill={threatColor} fontSize="4.8" letterSpacing="0.5" style={{ fontFamily: "var(--font-display)" }}>
                      {universe.threat === "SEVERE" ? "SVR" : universe.threat === "HIGH" ? "HIGH" : universe.threat === "MODERATE" ? "MOD" : universe.threat === "UNKNOWN" ? "UNK" : "LOW"}
                    </text>
                  </g>

                  {/* name + id */}
                  <text x={pos.x} y={pos.y + r + 18} textAnchor="middle" fill={active ? "#e9edf9" : "#b8c6de"} fontSize="10.5" letterSpacing="1.2" style={{ fontFamily: "var(--font-display)" }}>
                    {universe.name}
                  </text>
                  <text x={pos.x} y={pos.y + r + 31} textAnchor="middle" fill={active ? "rgba(77,232,255,0.8)" : "#66718c"} fontSize="7.5" letterSpacing="1.8" style={{ fontFamily: "var(--font-display)" }}>
                    {`${universe.id} // ${universe.status}`}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Coordinate overlay */}
          {coordsMode && selectedUniverse && (
            <div className="pointer-events-none absolute bottom-4 left-4 z-10 border border-cyan/30 bg-[#040913]/85 px-3 py-2 backdrop-blur">
              <p className="font-display text-[0.46rem] tracking-[0.18em] uppercase text-cyan/70">Coordinate lock</p>
              <p className="mt-1 font-display text-[0.62rem] tracking-[0.1em] text-ink">{selectedUniverse.name}</p>
              <p className="mt-1 font-mono text-[0.62rem] text-cyan">{selectedUniverse.coordinates}</p>
              <p className="mt-1 font-display text-[0.44rem] tracking-[0.14em] uppercase text-dim">Designation: {`${selectedUniverse.id} // ${selectedUniverse.classification}`}</p>
            </div>
          )}
        </div>
        {/* Right panel */}
        <aside className={cn("bg-[#040913]/72 backdrop-blur-sm", rightOpen ? "block" : "hidden xl:block")}>
          <PanelHeader
            title="Intelligence readout"
            icon={<LocateFixed className="size-3.5" />}
            meta={selected ? selected.kind.toUpperCase() : "STANDBY"}
            action={selected ? <button type="button" onClick={clearSelection} className="text-dim hover:text-cyan transition-colors" aria-label="Close selection"><X className="size-3.5" /></button> : undefined}
          />
          <div className="h-full max-h-[72vh] overflow-y-auto p-3 xl:max-h-[calc(72vh-42px)]">
            <AnimatePresence mode="wait">
              {!selected && (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex min-h-[260px] flex-col items-center justify-center border border-line/50 bg-black/10 px-6 py-10 text-center">
                  <div className="relative mb-4 flex size-16 items-center justify-center">
                    <span className="absolute inset-0 rounded-full border border-cyan/20" />
                    <span className="absolute inset-2 rounded-full border border-cyan/10" />
                    <Crosshair className="size-6 text-cyan/50" />
                  </div>
                  <p className="font-display text-[0.6rem] tracking-[0.2em] uppercase text-muted">No node selected</p>
                  <p className="mt-2 max-w-[24ch] text-xs leading-relaxed text-dim">Select a universe, gateway, anomaly or entity on the map to open its intelligence record.</p>
                </motion.div>
              )}

              {selectedUniverse && (
                <motion.div key={`u-${selectedUniverse.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-cyan/[0.06] to-transparent p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-cyan/70">{`${selectedUniverse.id} // Universe node`}</p>
                        <h3 className="mt-2 font-display text-xl tracking-[0.04em] text-ink sm:text-2xl">{selectedUniverse.name}</h3>
                        <p className="mt-1 font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">Designation: {selectedUniverse.name}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <ClearanceBadge level={selectedUniverse.classification} />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Tag color={THREAT_COLOR[selectedUniverse.threat] ?? "#9aa6c0"}>Threat {fmtThreat(selectedUniverse.threat)}</Tag>
                      <Tag color={CLASSIFICATION_COLOR[selectedUniverse.classification] ?? "#4de8ff"}>{selectedUniverse.classification}</Tag>
                      <Tag color="#9aa6c0">{selectedUniverse.status}</Tag>
                    </div>

                    <p className="mt-4 text-[0.8rem] leading-relaxed text-muted">{selectedUniverse.summary}</p>

                    {/* Restriction notice */}
                    {(selectedUniverse.classification === "TOP SECRET" || selectedUniverse.classification === "EYES ONLY" || selectedUniverse.classification === "CLASSIFIED") && (
                      <div className="mt-4 flex gap-2 border border-amber-400/25 bg-amber-400/[0.05] px-3 py-2">
                        <ShieldAlert className="mt-0.5 size-3.5 shrink-0 text-amber-300/80" />
                        <p className="font-display text-[0.48rem] leading-relaxed tracking-[0.12em] uppercase text-amber-100/75">
                          Access restricted. {analysis?.accessNote} The navigator displays archive intelligence only; no traversal authorization is granted by this interface.
                        </p>
                      </div>
                    )}

                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Coordinates" value={selectedUniverse.coordinates} />
                      <Readout label="Status" value={selectedUniverse.status} />
                      <Readout label="Galaxies" value={selectedUniverse.galaxies.join(", ") || "Uncharted"} />
                      <Readout label="Civilizations" value={selectedUniverse.civilizations.join(", ") || "None recorded"} />
                    </dl>

                    {analysisMode && analysis && (
                      <div className="mt-4 border border-cyan/25 bg-cyan/[0.04] p-3">
                        <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-cyan">{`Analysis // ${selectedUniverse.id}`}</p>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-[0.68rem]">
                          <div><span className="text-dim">Gateways:</span> <span className="text-ink">{analysis.connected}</span></div>
                          <div><span className="text-dim">Anomalies:</span> <span className="text-ink">{analysis.anomalyCount}</span></div>
                          <div><span className="text-dim">Civilizations:</span> <span className="text-ink">{analysis.civCount}</span></div>
                          <div><span className="text-dim">Galaxies:</span> <span className="text-ink">{analysis.galaxyCount}</span></div>
                          <div><span className="text-dim">Sealed routes:</span> <span className="text-ink">{analysis.sealed}</span></div>
                          <div><span className="text-dim">Unstable routes:</span> <span className="text-ink">{analysis.unstable}</span></div>
                        </div>
                        <p className="mt-2 font-display text-[0.46rem] leading-relaxed tracking-[0.12em] uppercase text-muted">{analysis.accessNote}</p>
                      </div>
                    )}

                    <MapList title="Connected gateways" items={selectedUniverse.gateways.map((g) => `${g.id} — ${g.name} (${g.status}) → ${g.otherName}`)} />
                    <MapList title="Known anomalies" items={selectedUniverse.anomalies.map((a) => `${a.id} — ${a.name} [${a.category}]`)} />

                    <div className="mt-5 flex flex-wrap gap-2">
                      <RecordLink href={`/universes/${selectedUniverse.slug}`} label="Open universe record" />
                      <button type="button" onClick={() => { setNetworkMode(true); setLayers((l) => ({ ...l, gateways: true })); }} className="inline-flex items-center gap-2 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan/50 hover:text-cyan">
                        <Network className="size-3" /> Highlight network
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {selectedGateway && (
                <motion.div key={`g-${selectedGateway.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-cyan/[0.06] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-cyan/70">{`${selectedGateway.id} // Gateway`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedGateway.name}</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Tag color={GATEWAY_COLOR[selectedGateway.status] ?? "#9aa6c0"}>{selectedGateway.status}</Tag>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Origin" value={selectedGateway.originId} />
                      <Readout label="Destination" value={selectedGateway.destinationId} />
                      <Readout label="Status" value={selectedGateway.status} />
                      <Readout label="Route type" value={selectedGateway.originId === selectedGateway.destinationId ? "Intra-continuum" : "Inter-continuum"} />
                    </dl>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <RecordLink href={`/gateways/${selectedGateway.slug}`} label="Open gateway record" />
                      <button type="button" onClick={() => { const target = selectedGateway.originId; if (positions.has(target)) focusOnUniverse(target, 1.7); }} className="inline-flex items-center gap-2 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan/50 hover:text-cyan">
                        <LocateFixed className="size-3" /> Focus origin
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {selectedAnomaly && (
                <motion.div key={`a-${selectedAnomaly.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-magenta/[0.07] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-magenta/80">{`${selectedAnomaly.id} // Anomaly signature`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedAnomaly.name}</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Tag color="#e14fd0">{selectedAnomaly.category}</Tag>
                      <Tag color={THREAT_COLOR[selectedAnomaly.risk] ?? "#9aa6c0"}>Risk {selectedAnomaly.risk}</Tag>
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Registered in" value={selectedAnomaly.universeId} />
                      <Readout label="Risk" value={selectedAnomaly.risk} />
                    </dl>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <RecordLink href={`/anomalies/${selectedAnomaly.slug}`} label="Open anomaly dossier" />
                      {positions.has(selectedAnomaly.universeId) && (
                        <button type="button" onClick={() => selectUniverse(selectedAnomaly.universeId)} className="inline-flex items-center gap-2 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan/50 hover:text-cyan">
                          <LocateFixed className="size-3" /> Focus universe
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {selectedEntity && (
                <motion.div key={`e-${selectedEntity.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-violet-500/[0.08] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-violet-300/80">{`${selectedEntity.id} // Registered entity`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedEntity.name}</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Tag color="#8b5cf6">{selectedEntity.entityClass}</Tag>
                      <Tag color={THREAT_COLOR[selectedEntity.threat] ?? "#9aa6c0"}>Threat {selectedEntity.threat}</Tag>
                      <Tag color="#9aa6c0">{selectedEntity.status}</Tag>
                    </div>
                    <dl className="mt-4 grid grid-cols-1 gap-px border border-line/70 bg-line/40">
                      <Readout label="Containment" value={selectedEntity.containment} />
                      <Readout label="Associated universe" value={selectedEntity.universeId ?? "Unassigned / deep field"} />
                    </dl>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <RecordLink href={`/entities/${selectedEntity.slug}`} label="Open entity record" />
                      {selectedEntity.universeId && positions.has(selectedEntity.universeId) && (
                        <button type="button" onClick={() => selectUniverse(selectedEntity.universeId!)} className="inline-flex items-center gap-2 border border-line px-3 py-2 font-display text-[0.52rem] tracking-[0.16em] uppercase text-muted transition-colors hover:border-cyan/50 hover:text-cyan">
                          <LocateFixed className="size-3" /> Focus universe
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {selectedCity && (
                <motion.div key={`c-${selectedCity.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-emerald-400/[0.06] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-[#7df3c0]/80">{`${selectedCity.id} // Settlement`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedCity.name}</h3>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Type" value={selectedCity.locationType} />
                      <Readout label="Reality" value={selectedCity.universeId} />
                    </dl>
                    <RecordLink href={`/cities/${selectedCity.slug}`} label="Open city record" />
                  </div>
                </motion.div>
              )}

              {selectedStation && (
                <motion.div key={`s-${selectedStation.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-orange-400/[0.06] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-[#ffb37a]/80">{`${selectedStation.id} // Station`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedStation.name}</h3>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Class" value={selectedStation.stationClass} />
                      <Readout label="Reality" value={selectedStation.universeId} />
                    </dl>
                    <RecordLink href={`/stations/${selectedStation.slug}`} label="Open station record" />
                  </div>
                </motion.div>
              )}

              {selectedVessel && (
                <motion.div key={`v-${selectedVessel.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-yellow-300/[0.06] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-[#ffd166]/80">{`${selectedVessel.id} // Vessel`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedVessel.name}</h3>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Class" value={selectedVessel.shipClass} />
                      <Readout label="Reality" value={selectedVessel.universeId} />
                    </dl>
                    <RecordLink href={`/fleet/${selectedVessel.slug}`} label="Open fleet record" />
                  </div>
                </motion.div>
              )}

              {selectedTrade && (
                <motion.div key={`t-${selectedTrade.id}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: reduceMotion ? 0 : 0.22 }}>
                  <div className="border border-line/70 bg-gradient-to-b from-violet-400/[0.06] to-transparent p-4">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] uppercase text-violet-300/80">{`${selectedTrade.id} // Trade lane`}</p>
                    <h3 className="mt-2 font-display text-xl text-ink">{selectedTrade.name}</h3>
                    <dl className="mt-4 grid grid-cols-2 gap-px border border-line/70 bg-line/40">
                      <Readout label="Origin" value={selectedTrade.fromUniverseId} />
                      <Readout label="Destination" value={selectedTrade.toUniverseId} />
                      <Readout label="Status" value={selectedTrade.status} />
                      <Readout label="Type" value="Simulated market route" />
                    </dl>
                    <RecordLink href="/markets" label="Open market overview" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </div>
      {/* Bottom bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-t border-line/80 bg-[#040812]/88 px-4 py-2.5 backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[0.46rem] tracking-[0.16em] uppercase text-dim">
          <span className="text-cyan/70">Gateway status</span>
          {Object.entries(GATEWAY_COLOR).map(([status, color]) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span className="h-px w-4" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
              <span style={{ color: status === "SEALED" ? color : undefined }}>{status}</span>
            </span>
          ))}
          <span className="hidden sm:inline-flex items-center gap-1.5"><span className="size-1.5 rotate-45 bg-magenta/80" />Anomaly</span>
          <span className="hidden sm:inline-flex items-center gap-1.5"><span className="inline-block size-2 border border-violet-400/80 bg-violet-400/20" style={{ clipPath: "polygon(50% 0, 93% 25%, 93% 75%, 50% 100%, 7% 75%, 7% 25%)" }} />Entity</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-display text-[0.46rem] tracking-[0.16em] uppercase text-dim">
          <span>Scale <span className="text-muted">{Math.round(effectiveScale * 100)}%</span></span>
          <span>Coord <span className="text-muted">{selectedCoord}</span></span>
          <span>Scan <span className={cn(scanState === "scanning" ? "text-cyan" : scanState === "done" ? "text-[#7df3c0]" : "text-muted")}>{scanState === "scanning" ? `${Math.round(scanProgress)}%` : scanState}</span></span>
        </div>
      </div>

      <div className="relative z-20 border-t border-line/50 bg-[#02040b] px-4 py-2 font-display text-[0.44rem] tracking-[0.16em] uppercase text-dim/80">
        <span className="text-cyan/50">Control:</span> drag to pan {"//"} scrollless zoom controls {"//"} select nodes for intelligence readout {"//"} scan reveals indexed anomalies & entities
      </div>
    </div>
  );
}

function HudStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-[3.5rem]">
      <div className="font-display text-[0.44rem] tracking-[0.18em] uppercase text-dim">{label}</div>
      <div className="mt-0.5 font-display text-[0.9rem] tracking-[0.12em] text-cyan">{value}</div>
    </div>
  );
}

function PanelHeader({ title, icon, meta, action }: { title: string; icon: React.ReactNode; meta?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-line/70 bg-white/[0.02] px-3 py-2.5">
      <div className="flex items-center gap-2 font-display text-[0.52rem] tracking-[0.2em] uppercase text-cyan">
        <span className="text-cyan/80">{icon}</span>
        <span>{title}</span>
      </div>
      <div className="flex items-center gap-2">
        {meta ? <span className="font-display text-[0.44rem] tracking-[0.14em] uppercase text-dim">{meta}</span> : null}
        {action}
      </div>
    </div>
  );
}

function ToolButton({ label, icon, onClick, active, disabled }: { label: string; icon: React.ReactNode; onClick: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center gap-1.5 border px-2.5 py-1.5 font-display text-[0.48rem] tracking-[0.16em] uppercase transition-all",
        active
          ? "border-cyan/60 bg-cyan/[0.12] text-cyan shadow-[0_0_16px_rgba(77,232,255,0.12)]"
          : "border-line/80 bg-transparent text-muted hover:border-cyan/40 hover:text-cyan",
        disabled && "cursor-not-allowed opacity-40 hover:border-line/80 hover:text-muted",
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "border px-2 py-1 font-display text-[0.44rem] tracking-[0.12em] uppercase transition-colors",
        active ? "border-cyan/50 bg-cyan/[0.1] text-cyan" : "border-line/60 text-dim hover:border-line-strong hover:text-muted",
      )}
    >
      {label}
    </button>
  );
}

function Tag({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 border px-2 py-1 font-display text-[0.46rem] tracking-[0.14em] uppercase" style={{ borderColor: `${color}55`, color, background: `${color}10` }}>
      <span className="size-1 rounded-full" style={{ background: color, boxShadow: `0 0 6px ${color}` }} />
      {children}
    </span>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#060b17]/90 p-2.5">
      <dt className="font-display text-[0.44rem] tracking-[0.14em] uppercase text-dim">{label}</dt>
      <dd className="mt-1 text-[0.72rem] leading-relaxed text-ink/90">{value}</dd>
    </div>
  );
}

function RecordLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group mt-4 inline-flex items-center gap-2 border border-cyan/35 bg-cyan/[0.05] px-3 py-2 font-display text-[0.52rem] tracking-[0.16em] uppercase text-cyan transition-colors hover:bg-cyan/[0.1]"
    >
      {label}
      <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
    </Link>
  );
}

function MapList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4">
      <p className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-cyan/75">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-[0.7rem] leading-relaxed text-muted">
            <span aria-hidden="true" className="mt-1.5 h-px w-2 shrink-0 bg-cyan/50" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
