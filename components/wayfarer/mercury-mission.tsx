"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import type { PlanetDef, DiscoveryRecord } from "@/lib/wayfarer/types";
import { getMissionForPlanet } from "@/lib/wayfarer/data";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { Astronaut } from "./mercury/astronaut";
import { WayfarerShip, LiftoffDust } from "./mercury/wayfarer-ship";
import type { ShipPhase } from "./mercury/wayfarer-ship";
import { MercuryTerrain, MercurySky, DiscoveryArtifact, sampleMercuryHeight, resolveMercuryCollisions } from "./mercury/mercury-environment";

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
const FRAGMENT_POS = new THREE.Vector3(18, 0.35, -14);
const ALIEN_POS = new THREE.Vector3(17.2, 0, -12.2);
const MISSION_BOUNDS = { minX: -22, maxX: 34, minZ: -30, maxZ: 24 };

export function MercuryMission({ planet, onExit, onMissionRecorded, onComplete }: Props) {
  const mission = getMissionForPlanet(planet.id)!;
  const [phase, setPhase] = useState<Phase>("approach");
  const [briefingOpen, setBriefingOpen] = useState(false);
  const [objectiveStatus, setObjectiveStatus] = useState<Record<string, boolean>>({
    "obj-land": false,
    "obj-scan": false,
    "obj-contact": false,
    "obj-collect": false,
    "obj-return": false,
  });
  const [nearFragment, setNearFragment] = useState(false);
  const [nearShip, setNearShip] = useState(false);
  const [scannerOn, setScannerOn] = useState(false);
  const [hintIndex, setHintIndex] = useState(-1);
  const [distanceToSignal, setDistanceToSignal] = useState<number>(999);
  const [collected, setCollected] = useState(false);
  const [log, setLog] = useState<string>("Approaching Mercury. Landing sequence in progress...");
  const [departureTick, setDepartureTick] = useState(0);
  const [nearAlien, setNearAlien] = useState(false);
  const [alienContacted, setAlienContacted] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [keyIssued, setKeyIssued] = useState(false);
  const [issuedCode, setIssuedCode] = useState<string | null>(null);
  const [issuingKey, setIssuingKey] = useState(false);
  const phaseRef = useRef<Phase>("approach");
  const nearFragmentRef = useRef(false);
  const nearShipRef = useRef(false);
  const collectedRef = useRef(false);
  const nearAlienRef = useRef(false);
  const alienContactedRef = useRef(false);
  const keyIssuedRef = useRef(false);
  const issuingKeyRef = useRef(false);
  const explorerApi = useExplorer();
  const interactRef = useRef<() => void>(() => {});
  const recordedRef = useRef(false);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { nearFragmentRef.current = nearFragment; }, [nearFragment]);
  useEffect(() => { nearShipRef.current = nearShip; }, [nearShip]);
  useEffect(() => { collectedRef.current = collected; }, [collected]);
  useEffect(() => { nearAlienRef.current = nearAlien; }, [nearAlien]);
  useEffect(() => { alienContactedRef.current = alienContacted; }, [alienContacted]);
  useEffect(() => { keyIssuedRef.current = keyIssued; }, [keyIssued]);

  // explorer position shared with 3D
  const explorerPos = useRef(new THREE.Vector3(-4, 0, 6));
  const explorerYaw = useRef(Math.PI); // facing toward ship initially
  const keys = useRef<Keys>({ forward: false, back: false, left: false, right: false, run: false });
  // Camera orbit angle (radians) around the player. Independent from character facing.
  const cameraAngle = useRef(Math.PI);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const shipPosRef = useRef(new THREE.Vector3(0, 0.55, 0));

  // approach timer
  useEffect(() => {
    if (phase !== "approach") return;
    const t = window.setTimeout(() => {
      setPhase("landed");
      setLog("Touchdown confirmed. You may exit THE WAYFARER.");
    }, 4200);
    return () => window.clearTimeout(t);
  }, [phase]);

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

  const handleInteract = useCallback(() => {
    const p = phaseRef.current;
    if (p === "landed") {
      setPhase("exploring");
      setObjectiveStatus((o) => ({ ...o, "obj-land": true }));
      setBriefingOpen(true);
      setLog("Explorer on surface. Restricted mission zone active. Use scanner (F) to locate the anomaly.");
      explorerPos.current.set(0, sampleMercuryHeight(0, 4.8), 4.8);
      explorerYaw.current = 0;
      cameraAngle.current = 0;
      return;
    }
    if (p === "exploring" && nearAlienRef.current && !alienContactedRef.current) {
      setAlienContacted(true);
      setContactOpen(true);
      setObjectiveStatus((o) => ({ ...o, "obj-scan": true, "obj-contact": true }));
      explorerApi.setMissionState({ alienEncountered: true });
      setLog("Unknown entity detected. Communication interface stabilising...");
      return;
    }
    if (p === "exploring" && alienContactedRef.current && !keyIssuedRef.current && (nearAlienRef.current || nearFragmentRef.current)) {
      if (issuingKeyRef.current) return;
      issuingKeyRef.current = true;
      setIssuingKey(true);
      void (async () => {
        try {
          const issued = await explorerApi.issueOmniverseAccessKey();
          if (issued) {
            setKeyIssued(true);
            setIssuedCode(issued.code);
            setCollected(true);
            setObjectiveStatus((o) => ({ ...o, "obj-collect": true, "obj-scan": true, "obj-contact": true }));
            setPhase("collected");
            explorerApi.setMissionState({ firstContactComplete: true, alienEncountered: true, accessKeyIssued: true });
            setLog(`UNKNOWN ARTEFACT ACQUIRED. OMNIVERSE ACCESS KEY REGISTERED (${issued.code}). Return to THE WAYFARER.`);
          } else {
            setLog("Key registration failed. Approach the artefact and try again.");
          }
        } finally {
          issuingKeyRef.current = false;
          setIssuingKey(false);
        }
      })();
      return;
    }
    if ((p === "exploring" || p === "collected") && nearShipRef.current && keyIssuedRef.current) {
      if (!recordedRef.current) {
        recordedRef.current = true;
        setObjectiveStatus((o) => ({ ...o, "obj-return": true }));
        onMissionRecorded(mission.id, {
          id: mission.collectible.id,
          name: mission.collectible.name,
          designation: mission.collectible.designation,
          description: mission.collectible.description,
          discoveredAt: "Mercury",
          planetId: planet.id,
          missionId: mission.id,
          classification: mission.collectible.classification,
          composition: mission.collectible.composition,
          purpose: mission.collectible.purpose,
          collectedAt: new Date().toISOString(),
        });
      }
      setPhase("boarding");
      setLog("Boarding THE WAYFARER...");
      return;
    }
    if ((p === "exploring" || p === "collected") && nearShipRef.current && !keyIssuedRef.current) {
      setLog("Mission incomplete. Establish contact and recover the access artefact before returning.");
    }
  }, [mission, onMissionRecorded, planet.id, explorerApi]);

  useEffect(() => { interactRef.current = handleInteract; }, [handleInteract]);

  // Departure sequence orchestration
  useEffect(() => {
    if (phase === "boarding") {
      // Move explorer to boarding ramp area for visual continuity
      explorerPos.current.set(0, 0, 3.2);
      explorerYaw.current = Math.PI;
      const t = window.setTimeout(() => {
        setPhase("depart-interior");
        setLog("Boarding complete. Hatch sealed. Vessel systems initializing.");
      }, 1800);
      return () => window.clearTimeout(t);
    }
    if (phase === "depart-interior") {
      const t = window.setTimeout(() => {
        setPhase("depart-startup");
        setLog("Engine ignition sequence started.");
      }, 3200);
      return () => window.clearTimeout(t);
    }
    if (phase === "depart-startup") {
      const t = window.setTimeout(() => {
        setPhase("depart-liftoff");
        setLog("Liftoff. THE WAYFARER is ascending from Mercury.");
      }, 2600);
      return () => window.clearTimeout(t);
    }
    if (phase === "depart-liftoff") {
      const t = window.setTimeout(() => {
        setPhase("depart-ascent");
        setLog("Ascent confirmed. Mercury surface falling away.");
      }, 5200);
      return () => window.clearTimeout(t);
    }
    if (phase === "depart-ascent") {
      const t = window.setTimeout(() => {
        setPhase("depart-space");
        setLog("Space transition complete. Cruise systems nominal.");
      }, 4200);
      return () => window.clearTimeout(t);
    }
    if (phase === "depart-space") {
      const t = window.setTimeout(() => {
        setPhase("report");
        setLog("Expedition report ready.");
      }, 2600);
      return () => window.clearTimeout(t);
    }
  }, [phase]);

  // departure tick for UI animations
  useEffect(() => {
    if (phase !== "depart-interior" && phase !== "depart-startup") return;
    const id = window.setInterval(() => setDepartureTick((t) => t + 1), 350);
    return () => window.clearInterval(id);
  }, [phase]);

  const completeMission = useCallback(() => {
    const d: DiscoveryRecord = {
      id: mission.collectible.id,
      name: mission.collectible.name,
      designation: mission.collectible.designation,
      description: mission.collectible.description,
      discoveredAt: "Mercury",
      planetId: planet.id,
      missionId: mission.id,
      classification: mission.collectible.classification,
      composition: mission.collectible.composition,
      purpose: mission.collectible.purpose,
      collectedAt: new Date().toISOString(),
    };
    onComplete(mission.id, d, mission.rewards.report);
  }, [mission, onComplete, planet.id]);

  // scanner / proximity updates (polled) - only update React state when values change meaningfully
  useEffect(() => {
    if (phase !== "exploring" && phase !== "collected") return;
    const id = window.setInterval(() => {
      // soft mission boundary clamp
      explorerPos.current.x = Math.max(MISSION_BOUNDS.minX, Math.min(MISSION_BOUNDS.maxX, explorerPos.current.x));
      explorerPos.current.z = Math.max(MISSION_BOUNDS.minZ, Math.min(MISSION_BOUNDS.maxZ, explorerPos.current.z));

      const d = explorerPos.current.distanceTo(FRAGMENT_POS);
      setDistanceToSignal((prev) => (Math.abs(prev - d) < 0.5 ? prev : d));
      const nf = d < 2.8 && !collectedRef.current && alienContactedRef.current;
      setNearFragment((prev) => (prev === nf ? prev : nf));
      const na = explorerPos.current.distanceTo(ALIEN_POS) < 3.2;
      setNearAlien((prev) => (prev === na ? prev : na));
      const ns = explorerPos.current.distanceTo(SHIP_POS) < 4.5;
      setNearShip((prev) => (prev === ns ? prev : ns));
      // progressive hints / anomalies
      const maxD = 28;
      const progress = Math.max(0, Math.min(1, 1 - d / maxD));
      if (progress > 0.05) setObjectiveStatus((o) => (o["obj-scan"] ? o : { ...o, "obj-scan": true }));
      if (progress >= 0.7) setHintIndex((i) => (i >= 2 ? i : 2));
      else if (progress >= 0.35) setHintIndex((i) => (i >= 1 ? i : 1));
      else setHintIndex((i) => (i >= 0 ? i : 0));
      if (na && !alienContactedRef.current) setLog("Unidentified presence detected. Press E to approach and establish contact.");
      if (alienContactedRef.current && !keyIssuedRef.current && na) setLog("The entity is presenting a geometric artefact. Press E to accept the Omniverse Access Key.");
    }, 200);
    return () => window.clearInterval(id);
  }, [phase]);

  const hintText = hintIndex >= 0 ? mission.hints[Math.min(hintIndex, mission.hints.length - 1)]?.text : null;
  const signalStrength = Math.max(0, Math.min(100, Math.round((1 - Math.min(distanceToSignal, 40) / 40) * 100)));

  const shipPhase: ShipPhase =
    phase === "depart-interior" ? "depart-interior" :
    phase === "depart-startup" ? "depart-startup" :
    phase === "depart-liftoff" ? "depart-liftoff" :
    phase === "depart-ascent" ? "depart-ascent" :
    phase === "depart-space" ? "depart-space" :
    phase === "report" ? "depart-space" :
    phase === "boarding" ? "boarding" :
    phase === "collected" ? "collected" :
    phase === "exploring" ? "exploring" :
    phase === "landed" ? "landed" : "approach";

  const showExplorer = phase === "exploring" || phase === "collected" || phase === "boarding";
  const showDust = phase === "depart-liftoff" || phase === "depart-startup";

  return (
    <div
      className="absolute inset-0 bg-[#05070c]"
      onPointerDown={(e) => { dragging.current = true; lastX.current = e.clientX; }}
      onPointerMove={(e) => {
        if (!dragging.current) return;
        const dx = e.clientX - lastX.current;
        lastX.current = e.clientX;
        // Drag right => orbit camera right (camera-relative controls stay intuitive)
        cameraAngle.current += dx * 0.005;
      }}
      onPointerUp={() => { dragging.current = false; }}
      onPointerLeave={() => { dragging.current = false; }}
    >
      <div className="absolute inset-0">
        <Canvas camera={{ position: [-10, 7, 14], fov: 55 }} dpr={[1, 1.75]} shadows>
          <color attach="background" args={["#050608"]} />
          <fog attach="fog" args={["#0a0b0e", 40, 160]} />
          <ambientLight intensity={0.22} />
          <hemisphereLight args={["#b8c8d8", "#2a2520", 0.25]} />
          <directionalLight
            position={[60, 45, -30]}
            intensity={3.2}
            color="#ffe8c8"
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={180}
            shadow-camera-left={-60}
            shadow-camera-right={60}
            shadow-camera-top={60}
            shadow-camera-bottom={-60}
          />
          <directionalLight position={[-20, 15, 20]} intensity={0.25} color="#8ea6c0" />
          <Suspense fallback={null}>
            <Stars radius={180} depth={80} count={3500} factor={2.2} fade speed={0.15} />
            <MercurySky />
            <MercuryTerrain />
            <WayfarerShip phase={shipPhase} shipPosRef={shipPosRef} />
            <LiftoffDust active={showDust} />
            {!collected ? <DiscoveryArtifact position={FRAGMENT_POS} /> : null}
            <AlienEntity position={ALIEN_POS} visible={phase === "exploring" || phase === "collected"} contacted={alienContacted} />
            {showExplorer ? (
              <Astronaut
                posRef={explorerPos}
                yawRef={explorerYaw}
                cameraAngleRef={cameraAngle}
                keysRef={keys}
                frozen={phase === "boarding"}
                sampleHeight={sampleMercuryHeight}
                resolveCollision={resolveMercuryCollisions}
              />
            ) : null}
            <MissionCamera
              phase={phase}
              explorerPos={explorerPos}
              cameraAngle={cameraAngle}
              shipPosRef={shipPosRef}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-3 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.5rem))] sm:px-5">
        <div className="pointer-events-auto border border-line bg-void/75 px-4 py-3 backdrop-blur-md">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">{mission.id} Â· {mission.title}</p>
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
                <span className={objectiveStatus[o.id] ? "mt-0.5 text-cyan" : "mt-0.5 text-dim"}>{objectiveStatus[o.id] ? "â—‰" : "â—‹"}</span>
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
            SIGNAL: {scannerOn ? `${signalStrength}%` : "---"} {scannerOn && !collected ? `Â· ${distanceToSignal.toFixed(0)}m` : ""}
          </p>
          {scannerOn && hintText && !collected ? (
            <p className="mt-2 text-xs leading-relaxed text-cyan/90">{hintText}</p>
          ) : null}
          {!scannerOn ? <p className="mt-2 text-xs text-dim">Press F to activate scanner.</p> : null}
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
          ) : phase === "exploring" && nearFragment && !collected ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to COLLECT UNIDENTIFIED METALLIC FRAGMENT
            </button>
          ) : phase === "collected" && nearShip ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to BOARD THE WAYFARER
            </button>
          ) : phase === "exploring" && nearShip && !collected ? (
            <p className="font-display text-[0.58rem] tracking-[0.16em] text-muted uppercase">Recover the fragment before boarding.</p>
          ) : (phase === "exploring" || phase === "collected") ? (
            <p className="font-display text-[0.58rem] tracking-[0.16em] text-muted uppercase">WASD move Â· Shift run Â· F scanner Â· E interact</p>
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

      {/* Departure / startup overlay */}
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
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {phase === "depart-startup" ? "Engine startup confirmed. Preparing for planetary liftoff." : "Securing cabin. Verifying departure systems before ignition."}
            </p>
          </div>
        </div>
      ) : null}

      {/* briefing modal */}
      {briefingOpen && phase !== "report" ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/45 p-4">
          <div className="max-w-lg border border-cyan/30 bg-[#07131d]/95 p-6 backdrop-blur-md">
            <p className="eyebrow text-cyan">Mission briefing</p>
            <h3 className="headline mt-2 text-2xl text-ink">{mission.id} â€” {mission.title}</h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              {mission.briefing.map((p) => <p key={p}>{p}</p>)}
            </div>
            <button type="button" onClick={() => setBriefingOpen(false)} className="mt-5 border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void">
              Begin investigation
            </button>
          </div>
        </div>
      ) : null}

      {/* first contact / artefact handover */}
      {contactOpen && phase === "exploring" ? (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/55 p-4">
          <div className="max-w-xl border border-violet/40 bg-[#050814]/95 p-7 backdrop-blur-md">
            <p className="eyebrow text-violet-300">Unknown signal // first contact</p>
            <h3 className="headline mt-2 text-3xl text-ink">IT IS AWARE OF YOU</h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              <p>The entity does not speak in any known language. Its signals arrive as geometry, pressure, and fragments of meaning.</p>
              <p className="font-mono text-[0.72rem] tracking-[0.12em] text-cyan/90 uppercase">Signal translation: &quot;BOUNDARY... KEY... PASSAGE... NOT FOR ALL...&quot;</p>
              <p>It extends a geometric artefact. The I.E.A. scanner identifies it as an access credential of unknown origin.</p>
            </div>
            <div className="mt-5 border border-cyan/25 bg-black/35 p-4">
              <p className="font-display text-[0.55rem] tracking-[0.2em] text-cyan uppercase">Physical artefact detected</p>
              <p className="mt-2 text-sm text-muted">Omniverse Access Key — unknown alloy / active geometry / dimensional signature.</p>
              {issuedCode ? <p className="mt-2 font-mono text-[0.62rem] tracking-[0.14em] text-cyan">REGISTERED: {issuedCode}</p> : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" disabled={issuingKey || keyIssued} onClick={() => { void (async () => {
                if (issuingKeyRef.current || keyIssuedRef.current) return;
                issuingKeyRef.current = true;
                setIssuingKey(true);
                try {
                  const issued = await explorerApi.issueOmniverseAccessKey();
                  if (issued) {
                    setKeyIssued(true);
                    setIssuedCode(issued.code);
                    setCollected(true);
                    setObjectiveStatus((o) => ({ ...o, "obj-collect": true, "obj-scan": true, "obj-contact": true }));
                    explorerApi.setMissionState({ firstContactComplete: true, alienEncountered: true, accessKeyIssued: true });
                    setContactOpen(false);
                    setPhase("collected");
                    setLog(`UNKNOWN ARTEFACT ACQUIRED. OMNIVERSE ACCESS KEY REGISTERED (${issued.code}). Return to THE WAYFARER.`);
                  } else {
                    setLog("Key registration failed. Check connection and try again.");
                  }
                } finally {
                  issuingKeyRef.current = false;
                  setIssuingKey(false);
                }
              })(); }} className="border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void disabled:opacity-50">
                {issuingKey ? "Registering..." : keyIssued ? "Artefact accepted" : "Accept artefact"}
              </button>
              <button type="button" onClick={() => setContactOpen(false)} className="border border-line px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-muted uppercase hover:text-ink">
                Step back
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* mission report (shown only after departure) */}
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
              THE WAYFARER has cleared Mercury orbit. First contact has been logged. The recovered artefact is registered as an Omniverse Access Key and bound to this explorer identity.
            </p>
            {issuedCode ? (
              <div className="mt-4 border border-cyan/25 bg-black/35 p-3">
                <p className="font-display text-[0.5rem] tracking-[0.2em] text-dim uppercase">Omniverse Access Key Acquired</p>
                <div className="mt-2 flex items-center justify-center gap-3">
                  <p className="font-mono text-[0.78rem] tracking-[0.16em] text-cyan uppercase">{issuedCode}</p>
                  <button type="button" aria-label="Copy access key" title="Copy access key" onClick={async () => { try { await navigator.clipboard.writeText(issuedCode); setLog("ACCESS KEY COPIED."); } catch { const ta=document.createElement("textarea"); ta.value=issuedCode; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); setLog("ACCESS KEY COPIED."); } }} className="inline-flex size-8 items-center justify-center border border-cyan/35 text-cyan/80 hover:bg-cyan/10">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true"><rect x="9" y="9" width="10" height="10" rx="2"/><path d="M7 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"/></svg>
                  </button>
                </div>
              </div>
            ) : null}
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

function AlienEntity({ position, visible, contacted }: { position: THREE.Vector3; visible: boolean; contacted: boolean }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const artifact = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = position.y + Math.sin(t * 1.2) * 0.04;
      group.current.rotation.y = Math.sin(t * 0.25) * 0.18;
    }
    if (core.current) {
      const mat = core.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 0.8 + Math.sin(t * 2.4) * 0.25;
    }
    if (head.current) { head.current.rotation.y = Math.sin(t * 0.8) * 0.18; head.current.rotation.x = Math.sin(t * 0.6) * 0.05 - 0.08; }
    if (armL.current) { armL.current.rotation.z = 0.35 + Math.sin(t * 1.1) * 0.06; armL.current.rotation.x = -0.25 + Math.sin(t * 0.7) * 0.05; }
    if (armR.current) { armR.current.rotation.z = -0.35 - Math.sin(t * 1.1 + 0.4) * 0.06; armR.current.rotation.x = contacted ? -0.85 : (-0.25 + Math.sin(t * 0.7) * 0.05); }
    if (artifact.current) { artifact.current.rotation.y += 0.01; artifact.current.position.y = 1.05 + Math.sin(t * 2) * 0.03; artifact.current.visible = contacted; }
  });
  if (!visible) return null;
  const skin = "#7f8ea3";
  const dark = "#3f4a5c";
  const glow = contacted ? "#7ef6ff" : "#b79cff";
  return (
    <group ref={group} position={[position.x, position.y, position.z]}>
      <pointLight color={glow} intensity={contacted ? 8 : 5} distance={12} />
      {/* legs */}
      {[ -0.16, 0.16 ].map((x) => (
        <group key={x} position={[x, 0.55, 0]}>
          <mesh position={[0, 0.32, 0]}> <capsuleGeometry args={[0.11, 0.55, 6, 10]} /> <meshStandardMaterial color={dark} roughness={0.45} metalness={0.25} /> </mesh>
          <mesh position={[0, -0.18, 0.03]}> <capsuleGeometry args={[0.09, 0.55, 6, 10]} /> <meshStandardMaterial color={skin} roughness={0.5} metalness={0.15} /> </mesh>
          <mesh position={[0, -0.55, 0.08]}> <boxGeometry args={[0.16, 0.1, 0.34]} /> <meshStandardMaterial color="#2f3745" roughness={0.6} metalness={0.2} /> </mesh>
        </group>
      ))}
      {/* torso */}
      <mesh position={[0, 1.25, 0]}> <capsuleGeometry args={[0.28, 0.7, 8, 16]} /> <meshStandardMaterial color={skin} roughness={0.42} metalness={0.18} emissive="#1a2333" emissiveIntensity={0.25} /> </mesh>
      <mesh position={[0, 1.45, 0.16]}> <boxGeometry args={[0.28, 0.34, 0.12]} /> <meshStandardMaterial color="#56657a" roughness={0.35} metalness={0.35} /> </mesh>
      <mesh position={[0, 1.05, 0.1]} rotation={[0.15,0,0]}> <boxGeometry args={[0.34, 0.22, 0.12]} /> <meshStandardMaterial color="#465367" roughness={0.35} metalness={0.35} /> </mesh>
      {/* shoulders/arms */}
      <mesh position={[0, 1.62, 0]}> <boxGeometry args={[0.7, 0.14, 0.22]} /> <meshStandardMaterial color={dark} roughness={0.4} metalness={0.3} /> </mesh>
      {[-1,1].map((side) => (
        <group key={side} ref={side===-1?armL:armR} position={[side*0.42,1.55,0]}>
          <mesh position={[side*0.08,-0.22,0]} rotation={[0,0,side*0.25]}> <capsuleGeometry args={[0.08,0.42,6,10]} /> <meshStandardMaterial color={skin} roughness={0.45} metalness={0.2} /> </mesh>
          <mesh position={[side*0.18,-0.62,0.05]} rotation={[0.35,0,side*0.08]}> <capsuleGeometry args={[0.07,0.42,6,10]} /> <meshStandardMaterial color={skin} roughness={0.45} metalness={0.2} /> </mesh>
          <mesh position={[side*0.2,-0.92,0.14]}> <boxGeometry args={[0.1,0.12,0.16]} /> <meshStandardMaterial color="#556274" roughness={0.5} metalness={0.15} /> </mesh>
        </group>
      ))}
      {/* neck + head */}
      <mesh position={[0,1.82,0]}> <cylinderGeometry args={[0.09,0.12,0.18,10]} /> <meshStandardMaterial color="#6f7f95" roughness={0.45} metalness={0.2} /> </mesh>
      <group ref={head} position={[0,2.08,0.02]}>
        <mesh> <sphereGeometry args={[0.28,20,20]} /> <meshStandardMaterial color={skin} roughness={0.35} metalness={0.15} emissive="#1b2433" emissiveIntensity={0.2} /> </mesh>
        <mesh position={[0,0.12,-0.02]} scale={[0.9,1.25,1.05]}> <sphereGeometry args={[0.24,18,18]} /> <meshStandardMaterial color="#8b9bb2" roughness={0.33} metalness={0.18} /> </mesh>
        <mesh position={[0,-0.08,0.18]}> <boxGeometry args={[0.16,0.08,0.12]} /> <meshStandardMaterial color="#5d6c80" roughness={0.5} metalness={0.15} /> </mesh>
        {/* eyes / sensory organs */}
        {[-0.09,0.09].map((x)=>(<mesh key={x} position={[x,0.03,0.24]}> <sphereGeometry args={[0.035,10,10]} /> <meshStandardMaterial color="#dffcff" emissive={glow} emissiveIntensity={2} roughness={0.1} metalness={0.1} /></mesh>))}
        <mesh position={[0,0.03,0.255]}> <boxGeometry args={[0.24,0.02,0.01]} /> <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.2} /> </mesh>
        {/* crest */}
        <mesh position={[0,0.28,-0.02]}> <boxGeometry args={[0.06,0.28,0.22]} /> <meshStandardMaterial color="#4f5d72" roughness={0.4} metalness={0.25} /> </mesh>
      </group>
      {/* chest core */}
      <mesh ref={core} position={[0,1.38,0.24]}> <octahedronGeometry args={[0.08,0]} /> <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.1} roughness={0.15} metalness={0.4} /> </mesh>
      {/* floating artefact when contacted */}
      <group ref={artifact} position={[0.45,1.05,0.55]}>
        <mesh> <icosahedronGeometry args={[0.16,0]} /> <meshStandardMaterial color="#9adfff" emissive="#6be9ff" emissiveIntensity={1.4} roughness={0.12} metalness={0.7} /> </mesh>
        <mesh rotation={[Math.PI/4,0,Math.PI/4]}> <torusGeometry args={[0.24,0.015,10,40]} /> <meshStandardMaterial color="#d7faff" emissive="#7ef6ff" emissiveIntensity={1.2} /> </mesh>
      </group>
    </group>
  );
}
function MissionCamera({
  phase,
  explorerPos,
  cameraAngle,
  shipPosRef,
}: {
  phase: Phase;
  explorerPos: React.MutableRefObject<THREE.Vector3>;
  cameraAngle: React.MutableRefObject<number>;
  shipPosRef: React.MutableRefObject<THREE.Vector3>;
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
      let desired: THREE.Vector3;
      let look: THREE.Vector3;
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

    // Third-person follow: camera orbits behind player based on cameraAngle.
    const behindDist = 6.8;
    const height = 3.5;
    const behind = new THREE.Vector3(
      Math.sin(cameraAngle.current) * -behindDist,
      height,
      Math.cos(cameraAngle.current) * -behindDist,
    );
    const desired = explorerPos.current.clone().add(behind);
    const minCamY = sampleMercuryHeight(desired.x, desired.z) + 1.8;
    desired.y = Math.max(desired.y, minCamY, explorerPos.current.y + 1.8);
    camera.position.lerp(desired, lerp);

    // Smooth look target to avoid jitter.
    const targetLook = explorerPos.current.clone().add(new THREE.Vector3(0, 1.45, 0));
    lookTarget.current.lerp(targetLook, 1 - Math.exp(-8 * d));
    camera.lookAt(lookTarget.current);
  });
  return null;
}















