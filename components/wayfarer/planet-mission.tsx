"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import type { PlanetDef, DiscoveryRecord } from "@/lib/wayfarer/types";
import { getMissionForPlanet } from "@/lib/wayfarer/data";
import { Astronaut } from "./mercury/astronaut";
import { WayfarerShip, LiftoffDust } from "./mercury/wayfarer-ship";
import type { ShipPhase } from "./mercury/wayfarer-ship";
import { ExplorationBike } from "./vehicles/exploration-bike";
import {
  VenusTerrain, VenusSky, VenusDust, VenusArtifact,
  sampleVenusHeight, resolveVenusCollisions, VENUS_BIKE_POS, VENUS_ARTIFACT_POS,
} from "./environments/venus-environment";
import {
  EarthTerrain, EarthSky, EarthSignalRelay,
  sampleEarthHeight, resolveEarthCollisions, EARTH_RELAY_POS,
} from "./environments/earth-environment";

type Props = {
  planet: PlanetDef;
  onExit: () => void;
  onMissionRecorded: (missionId: string, discovery: DiscoveryRecord) => void;
  onComplete: (missionId: string, discovery: DiscoveryRecord, report: string[]) => void;
};

type Phase =
  | "approach"
  | "landed"
  | "exploring"
  | "collected"
  | "boarding"
  | "depart-interior"
  | "depart-startup"
  | "depart-liftoff"
  | "depart-ascent"
  | "depart-space"
  | "report";

type Keys = { forward: boolean; back: boolean; left: boolean; right: boolean; run: boolean };

const SHIP_POS = new THREE.Vector3(0, 0, 0);

function getPlanetConfig(planetId: string) {
  if (planetId === "venus") {
    return {
      sampleHeight: sampleVenusHeight,
      resolveCollision: resolveVenusCollisions,
      collectiblePos: VENUS_ARTIFACT_POS.clone(),
      bikePos: VENUS_BIKE_POS.clone(),
      hasBike: true,
      gravityLabel: "0.91g",
    };
  }
  // earth
  return {
    sampleHeight: sampleEarthHeight,
    resolveCollision: resolveEarthCollisions,
    collectiblePos: EARTH_RELAY_POS.clone(),
    bikePos: null as THREE.Vector3 | null,
    hasBike: false,
    gravityLabel: "1.0g",
  };
}

export function PlanetMission({ planet, onExit, onMissionRecorded, onComplete }: Props) {
  const mission = getMissionForPlanet(planet.id)!;
  const config = useMemo(() => getPlanetConfig(planet.id), [planet.id]);
  const [phase, setPhase] = useState<Phase>("approach");
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [objectiveStatus, setObjectiveStatus] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(mission.objectives.map((o) => [o.id, false])),
  );
  const [nearCollectible, setNearCollectible] = useState(false);
  const [nearShip, setNearShip] = useState(false);
  const [nearBike, setNearBike] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scannerOn, setScannerOn] = useState(false);
  const [hintIndex, setHintIndex] = useState(-1);
  const [distanceToSignal, setDistanceToSignal] = useState<number>(999);
  const [collected, setCollected] = useState(false);
  const [log, setLog] = useState<string>(`Approaching ${planet.name}. Landing sequence in progress...`);
  const [departureTick, setDepartureTick] = useState(0);

  const phaseRef = useRef<Phase>("approach");
  const nearCollectibleRef = useRef(false);
  const nearShipRef = useRef(false);
  const nearBikeRef = useRef(false);
  const mountedRef = useRef(false);
  const collectedRef = useRef(false);
  const interactRef = useRef<() => void>(() => {});
  const recordedRef = useRef(false);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { nearCollectibleRef.current = nearCollectible; }, [nearCollectible]);
  useEffect(() => { nearShipRef.current = nearShip; }, [nearShip]);
  useEffect(() => { nearBikeRef.current = nearBike; }, [nearBike]);
  useEffect(() => { mountedRef.current = mounted; }, [mounted]);
  useEffect(() => { collectedRef.current = collected; }, [collected]);

  // Shared refs
  const explorerPos = useRef(new THREE.Vector3(-4, 0, 6));
  const explorerYaw = useRef(Math.PI);
  const cameraAngle = useRef(Math.PI);
  const bikePos = useRef(config.bikePos ? config.bikePos.clone() : new THREE.Vector3(999, 0, 999));
  const bikeYaw = useRef(Math.PI / 2);
  const keys = useRef<Keys>({ forward: false, back: false, left: false, right: false, run: false });
  const dragging = useRef(false);
  const lastX = useRef(0);
  const shipPosRef = useRef(new THREE.Vector3(0, 0.55, 0));

  // approach timer
  useEffect(() => {
    if (phase !== "approach") return;
    const t = window.setTimeout(() => {
      setPhase("landed");
      setLog(`Touchdown confirmed on ${planet.name}. You may exit THE WAYFARER.`);
    }, 4200);
    return () => window.clearTimeout(t);
  }, [phase, planet.name]);

  // keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp") keys.current.forward = true;
      if (e.code === "KeyS" || e.code === "ArrowDown") keys.current.back = true;
      if (e.code === "KeyA" || e.code === "ArrowLeft") keys.current.left = true;
      if (e.code === "KeyD" || e.code === "ArrowRight") keys.current.right = true;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") keys.current.run = true;
      if (e.code === "KeyE") interactRef.current();
      if (e.code === "KeyF") setScannerOn((v) => !v);
      if (e.code === "Escape") setBriefingOpen(false);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp") keys.current.forward = false;
      if (e.code === "KeyS" || e.code === "ArrowDown") keys.current.back = false;
      if (e.code === "KeyA" || e.code === "ArrowLeft") keys.current.left = false;
      if (e.code === "KeyD" || e.code === "ArrowRight") keys.current.right = false;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") keys.current.run = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  void departureTick;

  const makeDiscovery = useCallback((): DiscoveryRecord => ({
    id: mission.collectible.id,
    name: mission.collectible.name,
    designation: mission.collectible.designation,
    description: mission.collectible.description,
    discoveredAt: planet.name,
    planetId: planet.id,
    missionId: mission.id,
    classification: mission.collectible.classification,
    composition: mission.collectible.composition,
    purpose: mission.collectible.purpose,
    collectedAt: new Date().toISOString(),
    locationLabel: mission.collectible.locationLabel,
    researchStatus: mission.collectible.researchStatus,
    knownFragments: mission.collectible.knownFragments,
  }), [mission, planet.id, planet.name]);

  const handleInteract = useCallback(() => {
    const p = phaseRef.current;
    if (p === "landed") {
      setPhase("exploring");
      setObjectiveStatus((o) => ({ ...o, "obj-land": true }));
      setBriefingOpen(true);
      explorerPos.current.set(0, config.sampleHeight(0, 4.8), 4.8);
      explorerYaw.current = 0;
      cameraAngle.current = 0;
      setLog(config.hasBike
        ? "Explorer on surface. Locate and mount the I.E.A. exploration bike, then follow the signal."
        : "Explorer on surface. Use scanner (F) to locate the transmission source.");
      return;
    }
    if ((p === "exploring" || p === "collected") && config.hasBike) {
      if (!mountedRef.current && nearBikeRef.current) {
        setMounted(true);
        setObjectiveStatus((o) => ({ ...o, "obj-bike": true }));
        setLog("Mounted I.E.A. exploration bike. Use WASD to drive, E to dismount, F for scanner.");
        return;
      }
      if (mountedRef.current) {
        // dismount
        setMounted(false);
        explorerPos.current.set(bikePos.current.x + 1.2, 0, bikePos.current.z);
        explorerPos.current.y = config.sampleHeight(explorerPos.current.x, explorerPos.current.z);
        explorerYaw.current = bikeYaw.current;
        cameraAngle.current = bikeYaw.current;
        if (nearCollectibleRef.current && !collectedRef.current) {
          setLog("Dismounted near the signal source. Use E to recover the discovery.");
        } else if (nearShipRef.current && collectedRef.current) {
          setLog("Dismounted near THE WAYFARER. Use E to board.");
        } else {
          setLog("Dismounted. Continue on foot or mount the bike again.");
        }
        return;
      }
    }
    if (p === "exploring" && nearCollectibleRef.current && !collectedRef.current) {
      // If on bike, must dismount first
      if (mountedRef.current) {
        setLog("Dismount the bike before recovering the discovery.");
        return;
      }
      setCollected(true);
      setObjectiveStatus((o) => ({ ...o, "obj-collect": true, "obj-scan": true, "obj-investigate": true }));
      setPhase("collected");
      setLog(`Discovery recovered: ${mission.collectible.name} (${mission.collectible.designation}). Return to THE WAYFARER.`);
      return;
    }
    if ((p === "exploring" || p === "collected") && nearShipRef.current && collectedRef.current) {
      if (mountedRef.current) { setLog("Dismount the bike before boarding THE WAYFARER."); return; }
      if (!recordedRef.current) {
        recordedRef.current = true;
        setObjectiveStatus((o) => ({ ...o, "obj-return": true }));
        onMissionRecorded(mission.id, makeDiscovery());
      }
      setPhase("boarding");
      setLog("Boarding THE WAYFARER...");
      return;
    }
    if ((p === "exploring" || p === "collected") && nearShipRef.current && !collectedRef.current) {
      setLog("Mission incomplete. Recover the discovery before returning.");
    }
  }, [config, makeDiscovery, mission, onMissionRecorded]);

  useEffect(() => { interactRef.current = handleInteract; }, [handleInteract]);

  // Departure sequence orchestration
  useEffect(() => {
    if (phase === "boarding") {
      explorerPos.current.set(0, 0, 3.2);
      explorerYaw.current = Math.PI;
      const t = window.setTimeout(() => { setPhase("depart-interior"); setLog("Boarding complete. Hatch sealed. Vessel systems initializing."); }, 1800);
      return () => window.clearTimeout(t);
    }
    if (phase === "depart-interior") { const t = window.setTimeout(() => { setPhase("depart-startup"); setLog("Engine ignition sequence started."); }, 3200); return () => window.clearTimeout(t); }
    if (phase === "depart-startup") { const t = window.setTimeout(() => { setPhase("depart-liftoff"); setLog(`Liftoff. THE WAYFARER is ascending from ${planet.name}.`); }, 2600); return () => window.clearTimeout(t); }
    if (phase === "depart-liftoff") { const t = window.setTimeout(() => { setPhase("depart-ascent"); setLog("Ascent confirmed. Surface falling away."); }, 5200); return () => window.clearTimeout(t); }
    if (phase === "depart-ascent") { const t = window.setTimeout(() => { setPhase("depart-space"); setLog("Space transition complete. Cruise systems nominal."); }, 4200); return () => window.clearTimeout(t); }
    if (phase === "depart-space") { const t = window.setTimeout(() => { setPhase("report"); setLog("Expedition report ready."); }, 2600); return () => window.clearTimeout(t); }
  }, [phase, planet.name]);

  useEffect(() => {
    if (phase !== "depart-interior" && phase !== "depart-startup") return;
    const id = window.setInterval(() => setDepartureTick((t) => t + 1), 350);
    return () => window.clearInterval(id);
  }, [phase]);

  const completeMission = useCallback(() => {
    onComplete(mission.id, makeDiscovery(), mission.rewards.report);
  }, [makeDiscovery, mission, onComplete]);

  // scanner / proximity updates (polled)
  useEffect(() => {
    if (phase !== "exploring" && phase !== "collected") return;
    const id = window.setInterval(() => {
      const actorPos = mountedRef.current ? bikePos.current : explorerPos.current;
      const d = actorPos.distanceTo(config.collectiblePos);
      setDistanceToSignal((prev) => (Math.abs(prev - d) < 0.5 ? prev : d));
      const nf = d < 3.0 && !collectedRef.current;
      setNearCollectible((prev) => (prev === nf ? prev : nf));
      const ns = actorPos.distanceTo(SHIP_POS) < 5.0;
      setNearShip((prev) => (prev === ns ? prev : ns));
      if (config.hasBike && config.bikePos) {
        const nb = actorPos.distanceTo(bikePos.current) < 3.0;
        setNearBike((prev) => (prev === nb ? prev : nb));
      }
      // progressive hints
      const maxD = 120;
      const progress = Math.max(0, Math.min(1, 1 - d / maxD));
      if (progress > 0.03) setObjectiveStatus((o) => (o["obj-scan"] ? o : { ...o, "obj-scan": true }));
      if (progress >= 0.55) setObjectiveStatus((o) => (o["obj-investigate"] ? o : { ...o, "obj-investigate": true }));
      if (progress >= 0.72) setHintIndex((i) => (i >= 2 ? i : 2));
      else if (progress >= 0.35) setHintIndex((i) => (i >= 1 ? i : 1));
      else setHintIndex((i) => (i >= 0 ? i : 0));
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, config]);

  const hintText = hintIndex >= 0 ? mission.hints[Math.min(hintIndex, mission.hints.length - 1)]?.text : null;
  const signalStrength = Math.max(0, Math.min(100, Math.round((1 - Math.min(distanceToSignal, 120) / 120) * 100)));

  const shipPhase: ShipPhase =
    phase === "depart-interior" ? "depart-interior" :
    phase === "depart-startup" ? "depart-startup" :
    phase === "depart-liftoff" ? "depart-liftoff" :
    phase === "depart-ascent" ? "depart-ascent" :
    phase === "depart-space" || phase === "report" ? "depart-space" :
    phase === "boarding" ? "boarding" :
    phase === "collected" ? "collected" :
    phase === "exploring" ? "exploring" :
    phase === "landed" ? "landed" : "approach";

  const showExplorer = (phase === "exploring" || phase === "collected" || phase === "boarding") && !mounted;
  const showBike = config.hasBike && (phase === "exploring" || phase === "collected" || phase === "landed" || phase === "approach" || phase === "boarding");
  const showDust = phase === "depart-liftoff" || phase === "depart-startup";

  const isVenus = planet.id === "venus";

  return (
    <div
      className="absolute inset-0 bg-[#05070c]"
      onPointerDown={(e) => { dragging.current = true; lastX.current = e.clientX; }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        cameraAngle.current += dx * 0.005;
      }}
      onPointerUp={() => { dragging.current = false; }}
      onPointerLeave={() => { dragging.current = false; }}
    >
      <div className="absolute inset-0">
        <Canvas camera={{ position: [-10, 7, 14], fov: 55 }} dpr={[1, 1.75]} shadows>
          <color attach="background" args={[isVenus ? "#b07a3a" : "#8ec5f0"]} />
          <fog attach="fog" args={[isVenus ? "#c48942" : "#b8d8f2", 30, isVenus ? 170 : 220]} />
          <ambientLight intensity={isVenus ? 0.45 : 0.55} />
          <hemisphereLight args={[isVenus ? "#ffd89a" : "#d7ecff", isVenus ? "#5a3a1f" : "#6a7a52", isVenus ? 0.35 : 0.45]} />
          <directionalLight
            position={isVenus ? [50, 35, -30] : [90, 70, -40]}
            intensity={isVenus ? 2.2 : 2.6}
            color={isVenus ? "#ffd6a0" : "#fff2d8"}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={200}
            shadow-camera-left={-70}
            shadow-camera-right={70}
            shadow-camera-top={70}
            shadow-camera-bottom={-70}
          />
          <Suspense fallback={null}>
            <Stars radius={220} depth={100} count={isVenus ? 600 : 1500} factor={2} fade speed={0.05} />
            {isVenus ? <VenusSky /> : <EarthSky />}
            {isVenus ? <VenusTerrain /> : <EarthTerrain />}
            {isVenus ? <VenusDust /> : null}
            <WayfarerShip phase={shipPhase} shipPosRef={shipPosRef} />
            <LiftoffDust active={showDust} />
            {!collected ? (
              isVenus ? <VenusArtifact position={config.collectiblePos} revealed={nearCollectible} /> : <EarthSignalRelay position={config.collectiblePos} revealed={nearCollectible} />
            ) : null}
            {showBike ? (
              <ExplorationBike
                posRef={bikePos}
                yawRef={bikeYaw}
                keysRef={keys}
                active={mounted && (phase === "exploring" || phase === "collected")}
                sampleHeight={config.sampleHeight}
                resolveCollision={config.resolveCollision}
              />
            ) : null}
            {showExplorer ? (
              <Astronaut
                posRef={explorerPos}
                yawRef={explorerYaw}
                cameraAngleRef={cameraAngle}
                keysRef={keys}
                frozen={phase === "boarding"}
                sampleHeight={config.sampleHeight}
                resolveCollision={config.resolveCollision}
              />
            ) : null}
            <MissionCameraRig
              phase={phase}
              explorerPos={explorerPos}
              bikePos={bikePos}
              cameraAngle={cameraAngle}
              shipPosRef={shipPosRef}
              mounted={mounted}
              sampleHeight={config.sampleHeight}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-3 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.5rem))] sm:px-5">
        <div className="pointer-events-auto border border-line bg-void/75 px-4 py-3 backdrop-blur-md">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">{mission.id} — {mission.title}</p>
          <p className="mt-1 font-display text-[0.72rem] tracking-[0.12em] text-ink uppercase">{planet.name} surface operation</p>
          <p className="mt-1 font-mono text-[0.58rem] text-muted">{log}</p>
        </div>
        {phase !== "depart-liftoff" && phase !== "depart-ascent" && phase !== "depart-space" && phase !== "report" && phase !== "depart-interior" && phase !== "depart-startup" && phase !== "boarding" ? (
          <button type="button" onClick={onExit} className="pointer-events-auto border border-line bg-void/75 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.18em] text-muted uppercase backdrop-blur-md hover:border-cyan hover:text-cyan">
            Abort to map
          </button>
        ) : null}
      </div>

      {/* objectives */}
      {(phase === "exploring" || phase === "collected" || phase === "landed") ? (
        <div className="pointer-events-none absolute left-3 top-[9.5rem] z-20 w-[min(18rem,calc(100vw-1.5rem))] border border-line bg-void/72 p-4 backdrop-blur-md">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Objectives</p>
          <ul className="mt-2 space-y-1.5">
            {mission.objectives.map((o) => (
              <li key={o.id} className="flex items-start gap-2 text-xs">
                <span className={objectiveStatus[o.id] ? "mt-0.5 text-cyan" : "mt-0.5 text-dim"}>{objectiveStatus[o.id] ? "◼" : "◻"}</span>
                <span className={objectiveStatus[o.id] ? "text-muted line-through decoration-cyan/40" : "text-muted"}>{o.text}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* scanner */}
      {(phase === "exploring" || phase === "collected") ? (
        <div className="pointer-events-none absolute right-3 top-[9.5rem] z-20 w-[min(16rem,calc(100vw-1.5rem))] border border-line bg-void/72 p-4 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Scanner</p>
            <span className="font-mono text-[0.58rem] text-muted">{scannerOn ? "ACTIVE" : "STANDBY"}</span>
          </div>
          <div className="mt-2 h-2 w-full bg-void/80">
            <div className="h-full bg-cyan transition-all" style={{ width: `${scannerOn ? signalStrength : 0}%` }} />
          </div>
          <p className="mt-2 font-mono text-[0.58rem] text-muted">
            SIGNAL: {scannerOn ? `${signalStrength}%` : "---"} {scannerOn && !collected ? `— ${distanceToSignal.toFixed(0)}m` : ""}
          </p>
          {scannerOn && hintText && !collected ? (
            <p className="mt-2 text-xs leading-relaxed text-cyan/90">{hintText}</p>
          ) : null}
          {!scannerOn ? <p className="mt-2 text-xs text-dim">Press F to activate scanner.</p> : null}
          {mounted ? <p className="mt-2 text-[10px] text-dim">Vehicle mode: bike controls active.</p> : null}
        </div>
      ) : null}

      {/* interaction prompt */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 flex justify-center px-4">
        <div className="border border-line bg-void/75 px-5 py-3 backdrop-blur-md text-center">
          {phase === "approach" ? (
            <p className="font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase">Landing sequence in progress...</p>
          ) : phase === "landed" ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to EXIT SPACECRAFT
            </button>
          ) : (phase === "exploring" || phase === "collected") && mounted ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to DISMOUNT BIKE {nearCollectible && !collected ? "— DISMOUNT TO RECOVER DISCOVERY" : nearShip && collected ? "— DISMOUNT TO BOARD" : ""}
            </button>
          ) : phase === "exploring" && nearCollectible && !collected ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to RECOVER {mission.collectible.name}
            </button>
          ) : phase === "exploring" && config.hasBike && nearBike && !mounted ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to MOUNT EXPLORATION BIKE
            </button>
          ) : phase === "collected" && nearShip ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to BOARD THE WAYFARER
            </button>
          ) : phase === "exploring" && nearShip && !collected ? (
            <p className="font-display text-[0.58rem] tracking-[0.16em] text-muted uppercase">Recover the discovery before boarding.</p>
          ) : (phase === "exploring" || phase === "collected") ? (
            <p className="font-display text-[0.58rem] tracking-[0.16em] text-muted uppercase">
              {mounted ? "WASD drive — E dismount — F scanner" : "WASD move — Shift run — F scanner — E interact"}
            </p>
          ) : phase === "boarding" ? (
            <p className="font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase">Boarding sequence in progress...</p>
          ) : phase === "depart-interior" || phase === "depart-startup" ? (
            <p className="font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase">Departure systems active...</p>
          ) : phase === "depart-liftoff" ? (
            <p className="font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase">Liftoff in progress...</p>
          ) : phase === "depart-ascent" ? (
            <p className="font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase">Ascending to orbital departure...</p>
          ) : phase === "depart-space" ? (
            <p className="font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase">Space transition nominal...</p>
          ) : null}
        </div>
      </div>

      {/* Departure overlay */}
      {(phase === "depart-interior" || phase === "depart-startup") ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 p-4">
          <div className="w-full max-w-lg border border-cyan/30 bg-[#07131d]/92 p-6 backdrop-blur-md">
            <p className="eyebrow text-cyan">THE WAYFARER</p>
            <h3 className="headline mt-2 text-2xl text-ink">VESSEL SYSTEMS INITIALIZING</h3>
            <div className="mt-5 space-y-2 font-mono text-[0.68rem] tracking-[0.1em]">
              <StatusLine label="LIFE SUPPORT" value={departureTick >= 0 ? "ACTIVE" : "STANDBY"} active={departureTick >= 0} />
              <StatusLine label="NAVIGATION" value={departureTick >= 1 ? "ONLINE" : "BOOTING"} active={departureTick >= 1} />
              <StatusLine label="PROPULSION" value={phase === "depart-startup" || departureTick >= 3 ? "IGNITION" : "STANDBY"} active={phase === "depart-startup" || departureTick >= 3} />
              <StatusLine label="HULL INTEGRITY" value={departureTick >= 2 ? "NOMINAL" : "CHECKING"} active={departureTick >= 2} />
              <StatusLine label="DEPARTURE CLEARANCE" value={phase === "depart-startup" ? "GRANTED" : "REQUESTED"} active={phase === "depart-startup"} />
            </div>
            <div className="mt-5 h-1.5 w-full overflow-hidden bg-void/80">
              <div className="h-full bg-cyan transition-all duration-500" style={{ width: `${Math.min(100, (departureTick + (phase === "depart-startup" ? 6 : 1)) * 12)}%` }} />
            </div>
          </div>
        </div>
      ) : null}

      {/* briefing modal */}
      {briefingOpen && phase !== "report" ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 p-4">
          <div className="max-w-lg border border-cyan/30 bg-[#07131d]/95 p-6 backdrop-blur-md">
            <p className="eyebrow text-cyan">Mission briefing</p>
            <h3 className="headline mt-2 text-2xl text-ink">{mission.id} — {mission.title}</h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              {mission.briefing.map((p) => <p key={p}>{p}</p>)}
            </div>
            <button type="button" onClick={() => setBriefingOpen(false)} className="mt-5 border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void">
              Begin investigation
            </button>
          </div>
        </div>
      ) : null}

      {/* mission report */}
      {phase === "report" ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="max-w-lg border border-cyan/30 bg-[#07131d]/95 p-7 text-center backdrop-blur-md">
            <p className="eyebrow justify-center text-cyan">Expedition report</p>
            <h3 className="headline mt-2 text-3xl text-ink">MISSION COMPLETE</h3>
            <div className="mt-5 space-y-2">
              {mission.rewards.report.map((line) => (
                <p key={line} className="font-display text-[0.64rem] tracking-[0.16em] text-muted uppercase">{line}</p>
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              THE WAYFARER has cleared {planet.name} orbit. The recovered discovery has been transferred to the Discovery Archive.
            </p>
            <button type="button" onClick={completeMission} className="mt-6 border border-cyan bg-cyan/15 px-6 py-3 font-display text-[0.62rem] tracking-[0.22em] text-cyan uppercase hover:bg-cyan hover:text-void">
              Continue
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatusLine({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line/40 pb-1.5">
      <span className="text-muted">{label}</span>
      <span className={active ? "text-cyan" : "text-dim"}>{value}</span>
    </div>
  );
}

function MissionCameraRig({
  phase, explorerPos, bikePos, cameraAngle, shipPosRef, mounted, sampleHeight,
}: {
  phase: Phase;
  explorerPos: React.MutableRefObject<THREE.Vector3>;
  bikePos: React.MutableRefObject<THREE.Vector3>;
  cameraAngle: React.MutableRefObject<number>;
  shipPosRef: React.MutableRefObject<THREE.Vector3>;
  mounted: boolean;
  sampleHeight: (x: number, z: number) => number;
}) {
  const lookTarget = useRef(new THREE.Vector3());
  useFrame(({ camera }, dt) => {
    const d = Math.min(dt, 0.05);
    const lerp = 1 - Math.exp(-4 * d);
    const lerpSlow = 1 - Math.exp(-2.2 * d);

    if (phase === "approach" || phase === "landed" || phase === "boarding") {
      const target = new THREE.Vector3(0, 1.8, 0.5);
      const desired = new THREE.Vector3(-10, 6.5, 16);
      camera.position.lerp(desired, lerpSlow);
      camera.lookAt(target);
      return;
    }
    if (phase === "depart-interior" || phase === "depart-startup") {
      const target = new THREE.Vector3(0, 1.8, 0.5);
      const desired = new THREE.Vector3(6.5, 2.4, 8.5);
      camera.position.lerp(desired, lerpSlow);
      camera.lookAt(target);
      return;
    }
    if (phase === "depart-liftoff" || phase === "depart-ascent" || phase === "depart-space" || phase === "report") {
      const shipY = shipPosRef.current.y;
      const shipZ = shipPosRef.current.z;
      const ascent = Math.max(0, shipY - 0.55);
      let desired: THREE.Vector3; let look: THREE.Vector3;
      if (phase === "depart-liftoff") {
        desired = new THREE.Vector3(-8 - Math.min(ascent * 0.08, 2), Math.max(2.2, shipY * 0.35 + 1.8), 14 - Math.min(ascent * 0.06, 2.5));
        look = new THREE.Vector3(0, shipY + 0.8, shipZ);
      } else if (phase === "depart-ascent") {
        desired = new THREE.Vector3(18, shipY * 0.55 + 8, 26);
        look = new THREE.Vector3(0, shipY * 0.6, shipZ * 0.5);
      } else {
        desired = new THREE.Vector3(26, Math.max(14, shipY * 0.35 + 12), 38);
        look = new THREE.Vector3(0, shipY * 0.35, shipZ * 0.3);
      }
      camera.position.lerp(desired, phase === "depart-liftoff" ? 1 - Math.exp(-1.6 * d) : lerpSlow);
      camera.lookAt(look);
      return;
    }

    const targetPos = mounted ? bikePos.current : explorerPos.current;
    const behindDist = mounted ? 9.5 : 6.8;
    const height = mounted ? 4.8 : 3.5;
    const behind = new THREE.Vector3(
      Math.sin(cameraAngle.current) * -behindDist,
      height,
      Math.cos(cameraAngle.current) * -behindDist,
    );
    const desired = targetPos.clone().add(behind);
    const minCamY = sampleHeight(desired.x, desired.z) + 2.0;
    desired.y = Math.max(desired.y, minCamY, targetPos.y + 1.8);
    camera.position.lerp(desired, lerp);
    const targetLook = targetPos.clone().add(new THREE.Vector3(0, mounted ? 1.2 : 1.45, 0));
    lookTarget.current.lerp(targetLook, 1 - Math.exp(-8 * d));
    camera.lookAt(lookTarget.current);
  });
  return null;
}
