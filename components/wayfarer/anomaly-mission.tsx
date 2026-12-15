"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import type { DiscoveryRecord } from "@/lib/wayfarer/types";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { Astronaut } from "./mercury/astronaut";
import {
  AnomalyTerrain,
  AnomalySky,
  AlienFlora,
  RockFormations,
  DimensionalBeacon,
  DimensionalAccessTerminal,
  DistantLights,
  AnomalyParticles,
  sampleAnomalyHeight,
  resolveAnomalyCollisions,
  getAlienPosition,
} from "./anomaly-environment";

type Props = {
  onExit: () => void;
  onMissionRecorded: (missionId: string, discovery: DiscoveryRecord) => void;
  onComplete: (missionId: string, discovery: DiscoveryRecord, report: string[]) => void;
};

type Phase = "exploring" | "anomaly" | "contact" | "acquired" | "report";
type Keys = { forward: boolean; back: boolean; left: boolean; right: boolean; run: boolean };

const MISSION_ID = "EXP-001";
const ALIEN_POS = getAlienPosition();
const STRUCTURE_POS = new THREE.Vector3(0, sampleAnomalyHeight(0, -28), -28);
const TERMINAL_POS = new THREE.Vector3(0, sampleAnomalyHeight(0, -19), -19);

type Objective = { id: string; text: string };
const OBJECTIVES: Objective[] = [
  { id: "zone", text: "Investigate the designated exploration zone" },
  { id: "structure", text: "Locate and investigate the unidentified structure" },
  { id: "anomaly", text: "Record the dimensional anomaly readings" },
  { id: "contact", text: "Establish contact with the unidentified entity" },
  { id: "artefact", text: "Recover the unidentified artefact" },
];

function clamp(n: number, a: number, b: number) { return Math.max(a, Math.min(b, n)); }

export function AnomalyMission({ onExit, onMissionRecorded, onComplete }: Props) {
  const explorer = useExplorer();
  const alreadyIssuedCode = explorer.state.omniverseAccessKey?.code ?? null;
  const alreadyComplete = !!alreadyIssuedCode;

  const [phase, setPhase] = useState<Phase>("exploring");
  const [objectiveStatus, setObjectiveStatus] = useState<Record<string, boolean>>(
    alreadyComplete
      ? { zone: true, structure: true, anomaly: true, contact: true, artefact: true }
      : { zone: false, structure: false, anomaly: false, contact: false, artefact: false },
  );
  const [log, setLog] = useState(
    alreadyComplete
      ? "Mission record found. Omniverse Access Key already registered to this explorer."
      : "Field entry confirmed. Investigate the designated exploration zone.",
  );
  const [nearStructure, setNearStructure] = useState(false);
  const [nearAlien, setNearAlien] = useState(false);
  const [alienVisible, setAlienVisible] = useState(alreadyComplete);
  const [contactOpen, setContactOpen] = useState(false);
  const [artefactIssued, setArtefactIssued] = useState(alreadyComplete);
  const [issuedCode, setIssuedCode] = useState<string | null>(alreadyIssuedCode);
  const [issuing, setIssuing] = useState(false);
  const [scanOn, setScanOn] = useState(false);
  const [signalStrength, setSignalStrength] = useState(0);
  const [glitch, setGlitch] = useState(0); // 0..1
  const [discoveryNote, setDiscoveryNote] = useState<string | null>(null);
  const [mobilePanelTab, setMobilePanelTab] = useState<'objectives'|'scanner'|'status'>('objectives');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(true);
  const [beaconState, setBeaconState] = useState<'normal'|'granted'|'denied'>('normal');
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [nearTerminal, setNearTerminal] = useState(false);
  const [terminalNameInput, setTerminalNameInput] = useState('');
  const [terminalStatus, setTerminalStatus] = useState<'idle'|'verifying'|'granted'|'denied'|'error'>('idle');
  const [terminalMessage, setTerminalMessage] = useState('');
  const [keyCopied, setKeyCopied] = useState(false);

  const phaseRef = useRef<Phase>("exploring");
  const nearStructureRef = useRef(false);
  const nearAlienRef = useRef(false);
  const nearTerminalRef = useRef(false);
  const alienVisibleRef = useRef(alreadyComplete);
  const artefactIssuedRef = useRef(alreadyComplete);
  const issuingRef = useRef(false);
  const recordedRef = useRef(false);
  const objectiveRef = useRef(objectiveStatus);
  const interactRef = useRef<() => void>(() => {});

  const explorerPos = useRef(new THREE.Vector3(0, 0, 18));
  const explorerYaw = useRef(Math.PI);
  const cameraAngle = useRef(Math.PI);
  const cameraPitch = useRef(0.12); // vertical look offset for FollowCamera
  const keys = useRef<Keys>({ forward: false, back: false, left: false, right: false, run: false });
  const joystickRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const runPressedRef = useRef(false);
  const kbRunRef = useRef(false);
  const joystickDrivingRef = useRef(false);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const lastY = useRef(0);
  const lastTouchCamId = useRef<number | null>(null);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { nearStructureRef.current = nearStructure; }, [nearStructure]);
  useEffect(() => { nearAlienRef.current = nearAlien; }, [nearAlien]);
  useEffect(() => { nearTerminalRef.current = nearTerminal; }, [nearTerminal]);
  useEffect(() => { alienVisibleRef.current = alienVisible; }, [alienVisible]);
  useEffect(() => { artefactIssuedRef.current = artefactIssued; }, [artefactIssued]);
  useEffect(() => { objectiveRef.current = objectiveStatus; }, [objectiveStatus]);
  useEffect(() => {
    if (explorer.state.omniverseAccessKey?.code && explorer.state.missionState?.omniverseAccessVerified) {
      setBeaconState('granted');
    }
  }, [explorer.state.omniverseAccessKey?.code, explorer.state.missionState?.omniverseAccessVerified]);



  // initial spawn on terrain
  useEffect(() => {
    explorerPos.current.y = sampleAnomalyHeight(explorerPos.current.x, explorerPos.current.z);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp") keys.current.forward = true;
      if (e.code === "KeyS" || e.code === "ArrowDown") keys.current.back = true;
      if (e.code === "KeyA" || e.code === "ArrowLeft") keys.current.left = true;
      if (e.code === "KeyD" || e.code === "ArrowRight") keys.current.right = true;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") kbRunRef.current = true;
      if (e.code === "KeyF") setScanOn((v) => !v);
      if (e.code === "KeyE") interactRef.current();
      if (e.code === "Escape") setContactOpen(false);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "KeyW" || e.code === "ArrowUp") keys.current.forward = false;
      if (e.code === "KeyS" || e.code === "ArrowDown") keys.current.back = false;
      if (e.code === "KeyA" || e.code === "ArrowLeft") keys.current.left = false;
      if (e.code === "KeyD" || e.code === "ArrowRight") keys.current.right = false;
      if (e.code === "ShiftLeft" || e.code === "ShiftRight") kbRunRef.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);

  // Merge mobile joystick + run into keys (polled lightly)
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const j = joystickRef.current;
      const dead = 0.18;
      const joyActive = Math.hypot(j.x, j.y) > dead;
      if (joyActive) {
        keys.current.forward = j.y > dead;
        keys.current.back = j.y < -dead;
        keys.current.right = j.x > dead;
        keys.current.left = j.x < -dead;
        joystickDrivingRef.current = true;
      } else if (joystickDrivingRef.current) {
        keys.current.forward = false;
        keys.current.back = false;
        keys.current.left = false;
        keys.current.right = false;
        joystickDrivingRef.current = false;
      }
      keys.current.run = kbRunRef.current || runPressedRef.current;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Reset inputs on blur/visibility change to avoid stuck movement
  useEffect(() => {
    const resetAll = () => {
      joystickRef.current = { x: 0, y: 0 };
      runPressedRef.current = false;
      kbRunRef.current = false;
      if (joystickDrivingRef.current) {
        keys.current.forward = false;
        keys.current.back = false;
        keys.current.left = false;
        keys.current.right = false;
        joystickDrivingRef.current = false;
      }
      keys.current.run = false;
    };
    const onVis = () => { if (document.hidden) resetAll(); };
    window.addEventListener('blur', resetAll);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('blur', resetAll);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const recordDiscoveryOnce = useCallback(() => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    onMissionRecorded(MISSION_ID, {
      id: "ANOM-KEY-001",
      name: "Omniverse Access Key",
      designation: "OA-ARTEFACT / UNKNOWN ORIGIN",
      description: "A geometric artefact recovered during first contact at the anomaly site. It carries an active dimensional signature and is bound to the explorer identity.",
      discoveredAt: "Anomaly Site / Restricted Multiverse Region",
      planetId: "anomaly-site",
      missionId: MISSION_ID,
      classification: "CLASSIFIED / OMNIVERSE CREDENTIAL",
      composition: "Unknown alloy / active geometric matrix",
      purpose: "Dimensional access credential",
      collectedAt: new Date().toISOString(),
    });
  }, [onMissionRecorded]);

  const handleInteract = useCallback(() => {
    const p = phaseRef.current;
    if (p === "report") return;

    if (nearTerminalRef.current) {
      setTerminalOpen(true);
      setTerminalNameInput(explorer.state.name && explorer.state.name !== "RECRUIT" ? explorer.state.name : "");
      setTerminalStatus('idle');
      setTerminalMessage('');
      setKeyCopied(false);
      return;
    }

    if (!objectiveRef.current.zone) {
      setObjectiveStatus((o) => ({ ...o, zone: true }));
    }

    if (nearStructureRef.current && !objectiveRef.current.structure) {
      setObjectiveStatus((o) => ({ ...o, structure: true }));
      setLog("Structure scan recorded. Unidentified markings detected. Follow the anomaly signal.");
      setDiscoveryNote("STRUCTURE LOGGED: UNKNOWN ORIGIN / NO RECOGNISABLE ENTRY POINT");
      window.setTimeout(() => setDiscoveryNote(null), 3200);
      return;
    }

    if (nearAlienRef.current && alienVisibleRef.current && !objectiveRef.current.contact) {
      setObjectiveStatus((o) => ({ ...o, anomaly: true, contact: true }));
      explorer.setMissionState({ alienEncountered: true, firstContactComplete: false, accessKeyIssued: explorer.state.missionState?.accessKeyIssued ?? false });
      setPhase("contact");
      setContactOpen(true);
      setLog("Unidentified entity detected. Communication interface stabilising...");
      return;
    }

    if (nearAlienRef.current && alienVisibleRef.current && objectiveRef.current.contact && !artefactIssuedRef.current) {
      setContactOpen(true);
      return;
    }

    if (artefactIssuedRef.current && nearStructureRef.current) {
      setLog("Anomaly readings stabilising. Return to the I.E.A. gateway when ready.");
    }
  }, [explorer]);

  useEffect(() => { interactRef.current = handleInteract; }, [handleInteract]);

  // progression / proximity loop
  useEffect(() => {
    if (phase === "report") return;
    const id = window.setInterval(() => {
      const pos = explorerPos.current;
      const dStructure = pos.distanceTo(STRUCTURE_POS);
      const dAlien = pos.distanceTo(ALIEN_POS);
      const dTerminal = pos.distanceTo(TERMINAL_POS);
      setNearStructure(dStructure < 5.5);
      setNearAlien(dAlien < 4.2 && alienVisibleRef.current);
      setNearTerminal(dTerminal < 4.5);

      // signal strength rises as player approaches structure
      const strength = clamp(Math.round((1 - clamp(dStructure / 55, 0, 1)) * 100), 0, 100);
      setSignalStrength(strength);

      if (!objectiveRef.current.zone && (Math.abs(pos.x) > 2 || Math.abs(pos.z - 18) > 2)) {
        setObjectiveStatus((o) => ({ ...o, zone: true }));
        setLog("Exploration zone entered. Instrument readings active.");
      }

      if (!objectiveRef.current.structure && dStructure < 12) {
        setLog("Unidentified structure ahead. Approach to investigate.");
      }

      // anomaly escalation
      const g = dStructure < 22 ? clamp((22 - dStructure) / 18, 0, 1) : 0;
      setGlitch(g);
      if (g > 0.25 && !objectiveRef.current.anomaly) {
        setObjectiveStatus((o) => ({ ...o, anomaly: true }));
        setLog("WARNING: DIMENSIONAL SIGNATURE DETECTED. Equipment interference increasing.");
      }
      if (g > 0.55 && !alienVisibleRef.current) {
        setAlienVisible(true);
        alienVisibleRef.current = true;
        setPhase("anomaly");
        setLog("An unidentified presence is visible near the structure. Proceed carefully.");
      }
      if (alienVisibleRef.current && dAlien < 5.5 && !objectiveRef.current.contact) {
        setLog("Unidentified entity detected. Press E to attempt communication.");
      }
      if (artefactIssuedRef.current) {
        setPhase("acquired");
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase]);

  const issueArtefact = useCallback(async () => {
    if (issuingRef.current || artefactIssuedRef.current) return;
    issuingRef.current = true;
    setIssuing(true);
    try {
      const issued = await explorer.issueOmniverseAccessKey();
      if (!issued) {
        setLog("Key registration failed. Signal unstable. Try again.");
        return;
      }
      setArtefactIssued(true);
      artefactIssuedRef.current = true;
      setIssuedCode(issued.code);
      setObjectiveStatus((o) => ({ ...o, zone: true, structure: true, anomaly: true, contact: true, artefact: true }));
      explorer.setMissionState({ firstContactComplete: true, alienEncountered: true, accessKeyIssued: true });
      recordDiscoveryOnce();
      setLog(`UNKNOWN ARTEFACT ACQUIRED. OMNIVERSE ACCESS KEY REGISTERED (${issued.code}).`);
      setPhase("acquired");
    } finally {
      issuingRef.current = false;
      setIssuing(false);
    }
  }, [explorer, recordDiscoveryOnce]);

  const finishMission = useCallback(() => {
    const report = [
      "MISSION COMPLETE",
      "FIRST CONTACT ESTABLISHED",
      "UNKNOWN ARTEFACT RECOVERED",
      "OMNIVERSE ACCESS KEY ACQUIRED",
    ];
    const discovery: DiscoveryRecord = {
      id: "ANOM-KEY-001",
      name: "Omniverse Access Key",
      designation: "OA-ARTEFACT / UNKNOWN ORIGIN",
      description: "A geometric artefact recovered during first contact at the anomaly site.",
      discoveredAt: "Anomaly Site / Restricted Multiverse Region",
      planetId: "anomaly-site",
      missionId: MISSION_ID,
      classification: "CLASSIFIED / OMNIVERSE CREDENTIAL",
      composition: "Unknown alloy / active geometric matrix",
      purpose: "Dimensional access credential",
      collectedAt: new Date().toISOString(),
    };
    onComplete(MISSION_ID, discovery, report);
  }, [onComplete]);

  const objectiveList = OBJECTIVES;
  const completedCount = objectiveList.filter((o) => objectiveStatus[o.id]).length;
  const canFinish = artefactIssued;

  return (
    <div className="absolute inset-0 bg-[#05070c] select-none" style={{ touchAction: "none" }}>
      <div
        className="absolute inset-0"
        style={{ touchAction: "none" }}
        onPointerDown={(e) => {
          // avoid starting camera drag when interacting with UI overlays (buttons etc.) - but overlays are siblings; pointer events bubble? no, they are separate elements. This div is behind overlays in DOM? No: in JSX, Canvas div is rendered first, then HUD overlays after. So overlays are on top (higher z-index in many cases) and will receive pointer events first. So camera drag on this div only happens if overlay doesn't capture. But better to also check: if pointer is on a control, ignore. Simpler: only start drag if e.target is the canvas container or canvas element.
          const target = e.target as HTMLElement;
          if (target.closest("[data-ui-control]")) return;
          dragging.current = true;
          lastX.current = e.clientX;
          lastY.current = e.clientY;
          lastTouchCamId.current = e.pointerId;
          try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
        }}
        onPointerMove={(e) => {
          if (!dragging.current || e.pointerId !== lastTouchCamId.current) return;
          const dx = e.clientX - lastX.current;
          const dy = e.clientY - lastY.current;
          lastX.current = e.clientX;
          lastY.current = e.clientY;
          cameraAngle.current += dx * 0.005;
          cameraPitch.current = clamp(cameraPitch.current + (-dy) * 0.0025, -0.15, 0.55);
        }}
        onPointerUp={(e) => { if (e.pointerId === lastTouchCamId.current) dragging.current = false; }}
        onPointerCancel={() => { dragging.current = false; }}
        onPointerLeave={() => { dragging.current = false; }}
      >
        <Canvas camera={{ position: [0, 4.5, 28], fov: 58 }} dpr={[1, 1.75]} shadows>
          <color attach="background" args={["#0a1018"]} />
          <ambientLight intensity={0.28 + glitch * 0.08} />
          <hemisphereLight args={["#9bb4c8", "#1f2a22", 0.35]} />
          <directionalLight position={[40, 55, 20]} intensity={2.4} color="#d7e8ff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-far={180} shadow-camera-left={-70} shadow-camera-right={70} shadow-camera-top={70} shadow-camera-bottom={-70} />
          <directionalLight position={[-30, 15, -20]} intensity={0.35} color="#88a0d8" />
          <Suspense fallback={null}>
            <Stars radius={180} depth={80} count={2500} factor={2} fade speed={0.2} />
            <AnomalySky />
            <AnomalyTerrain />
            <RockFormations />
            <AlienFlora />
            <DistantLights />
            <AnomalyParticles intensity={glitch} />
            <DimensionalBeacon glitchIntensity={glitch} beaconState={beaconState} />
            <DimensionalAccessTerminal screen={{ nearby: nearTerminal, isOpen: terminalOpen, status: terminalStatus, playerName: explorer.state.name || explorer.state.username || 'Explorer', accessKey: explorer.state.omniverseAccessKey?.code }} />
            <AlienEntity position={ALIEN_POS} visible={alienVisible} contacted={!!objectiveStatus.contact} />
            <Astronaut
              posRef={explorerPos}
              yawRef={explorerYaw}
              cameraAngleRef={cameraAngle}
              keysRef={keys}
              frozen={contactOpen || terminalOpen}
              sampleHeight={sampleAnomalyHeight}
              resolveCollision={resolveAnomalyCollisions}
              destination={STRUCTURE_POS}
              displayName={explorer.state.name || explorer.state.username || 'Explorer'}
            />
            <FollowCamera explorerPos={explorerPos} cameraAngle={cameraAngle} cameraPitch={cameraPitch} />
          </Suspense>
        </Canvas>
      </div>

      {/* glitch overlay */}
      {glitch > 0.15 ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20" style={{ opacity: Math.min(0.55, (glitch - 0.15) * 0.9) }}>
          <div className="absolute inset-0 bg-[repeating-linear-gradient(180deg,rgba(255,255,255,0.03)_0px,rgba(255,255,255,0.03)_1px,transparent_1px,transparent_4px)]" />
          <div className="absolute inset-x-0 top-[20%] h-px bg-cyan/40" style={{ transform: `translateX(${glitch * 18}px)` }} />
          <div className="absolute inset-x-0 top-[62%] h-[2px] bg-magenta/30" style={{ transform: `translateX(${glitch * -14}px)` }} />
          <div className="absolute inset-0" style={{ boxShadow: "inset 0 0 120px rgba(77,232,255,0.08)" }} />
        </div>
      ) : null}

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-3 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.5rem))] sm:px-5">
        <div className="pointer-events-auto border border-line bg-void/75 px-4 py-3 backdrop-blur-md">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">MISSION: THE ANOMALY</p>
          <p className="mt-1 font-display text-[0.72rem] tracking-[0.12em] text-ink uppercase">I.E.A. FIELD OPERATION</p>
          <p className="mt-1 font-mono text-[0.58rem] text-muted">{log}</p>
        </div>
        <button type="button" onClick={onExit} className="pointer-events-auto border border-line bg-void/75 px-2.5 py-2 font-display text-[0.5rem] tracking-[0.14em] text-muted uppercase backdrop-blur-md hover:border-cyan hover:text-cyan">
          <span className="hidden sm:inline">Exit to briefing</span><span className="sm:hidden">Exit</span>
        </button>
      </div>

      {/* Desktop objectives + scanner */}
      <div className="pointer-events-none absolute left-3 top-[9.5rem] z-30 hidden w-[min(19rem,calc(100vw-1.5rem))] border border-line bg-void/72 p-4 backdrop-blur-md md:block">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Objectives</p>
          <p className="font-mono text-[0.55rem] text-muted">{completedCount}/{objectiveList.length}</p>
        </div>
        <ul className="mt-2 space-y-1.5">
          {objectiveList.map((o) => (
            <li key={o.id} className="flex items-start gap-2 text-xs">
              <span className={objectiveStatus[o.id] ? "mt-0.5 text-cyan" : "mt-0.5 text-dim"}>{objectiveStatus[o.id] ? "◉" : "○"}</span>
              <span className={objectiveStatus[o.id] ? "text-muted line-through decoration-cyan/40" : "text-muted"}>{o.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="pointer-events-none absolute right-3 top-[9.5rem] z-30 hidden w-[min(16rem,calc(100vw-1.5rem))] border border-line bg-void/72 p-4 backdrop-blur-md md:block">
        <div className="flex items-center justify-between">
          <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Anomaly scanner</p>
          <span className="font-mono text-[0.58rem] text-muted">{scanOn ? "ACTIVE" : "STANDBY"}</span>
        </div>
        <div className="mt-2 h-2 w-full bg-void/80">
          <div className="h-full bg-cyan transition-all" style={{ width: `${scanOn ? signalStrength : 0}%` }} />
        </div>
        <p className="mt-2 font-mono text-[0.58rem] text-muted">SIGNAL: {scanOn ? `${signalStrength}%` : "---"}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted">{scanOn ? (signalStrength > 70 ? "Source close. Dimensional distortion detected." : signalStrength > 35 ? "Anomaly signature detected. Continue forward." : "Weak signature. Move deeper into the zone.") : "Press F to activate scanner."}</p>
        {glitch > 0.25 ? <p className="mt-2 font-mono text-[0.58rem] text-amber-300">INTERFERENCE: {Math.round(glitch * 100)}%</p> : null}
      </div>

      {/* Mobile tabbed panel */}
      <div className="pointer-events-auto absolute left-3 right-3 top-[9.5rem] z-30 md:hidden" data-ui-control>
        <div className="border border-line bg-void/80 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-line px-3 py-2">
            <div className="flex gap-2">
              {(['objectives','scanner','status'] as const).map((tab) => (
                <button key={tab} type="button" onClick={() => setMobilePanelTab(tab)} className={`px-2 py-1 font-display text-[0.5rem] tracking-[0.14em] uppercase ${mobilePanelTab===tab ? 'text-cyan border-b border-cyan' : 'text-dim'}`}>
                  {tab}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setMobilePanelOpen(v=>!v)} className="font-display text-[0.5rem] tracking-[0.14em] text-dim uppercase">
              {mobilePanelOpen ? 'Hide' : 'Show'}
            </button>
          </div>
          {mobilePanelOpen ? (
            <div className="p-3">
              {mobilePanelTab === 'objectives' ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Objectives</p>
                    <p className="font-mono text-[0.55rem] text-muted">{completedCount}/{objectiveList.length}</p>
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {objectiveList.map((o) => (
                      <li key={o.id} className="flex items-start gap-2 text-xs">
                        <span className={objectiveStatus[o.id] ? "mt-0.5 text-cyan" : "mt-0.5 text-dim"}>{objectiveStatus[o.id] ? "◉" : "○"}</span>
                        <span className={objectiveStatus[o.id] ? "text-muted line-through decoration-cyan/40" : "text-muted"}>{o.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {mobilePanelTab === 'scanner' ? (
                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Anomaly scanner</p>
                    <span className="font-mono text-[0.58rem] text-muted">{scanOn ? "ACTIVE" : "STANDBY"}</span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-void/80">
                    <div className="h-full bg-cyan transition-all" style={{ width: `${scanOn ? signalStrength : 0}%` }} />
                  </div>
                  <p className="mt-2 font-mono text-[0.58rem] text-muted">SIGNAL: {scanOn ? `${signalStrength}%` : "---"}</p>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{scanOn ? (signalStrength > 70 ? "Source close. Distortion detected." : signalStrength > 35 ? "Signature detected. Continue." : "Weak signature.") : "Tap SCAN to activate."}</p>
                </div>
              ) : null}
              {mobilePanelTab === 'status' ? (
                <div className="space-y-1 text-xs text-muted">
                  <p><span className="text-dim">PHASE:</span> <span className="text-ink">{phase.toUpperCase()}</span></p>
                  <p><span className="text-dim">SIGNAL:</span> <span className="text-ink">{signalStrength}%</span></p>
                  {glitch > 0.25 ? <p><span className="text-dim">INTERFERENCE:</span> <span className="text-amber-300">{Math.round(glitch*100)}%</span></p> : null}
                  <p className="font-mono text-[0.6rem] text-dim">{log}</p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* interaction prompt (desktop hints) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-30 hidden justify-center px-4 md:flex">
        <div className="border border-line bg-void/75 px-5 py-3 text-center backdrop-blur-md">
          {nearTerminal ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E to ACCESS TERMINAL
            </button>
          ) : nearAlien && alienVisible && !artefactIssued ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to {objectiveStatus.contact ? "COMMUNICATE / RECEIVE ARTEFACT" : "ATTEMPT COMMUNICATION"}
            </button>
          ) : nearStructure && !objectiveStatus.structure ? (
            <button type="button" onClick={handleInteract} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press E / Click to INVESTIGATE STRUCTURE
            </button>
          ) : canFinish ? (
            <button type="button" onClick={() => setPhase("report")} className="pointer-events-auto font-display text-[0.62rem] tracking-[0.18em] text-cyan uppercase hover:text-ink">
              Press to OPEN MISSION REPORT
            </button>
          ) : (
            <p className="font-display text-[0.58rem] tracking-[0.16em] text-muted uppercase">WASD move · Shift run · F scanner · E interact · Drag to look</p>
          )}
        </div>
      </div>
      {/* Mobile interaction hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[11.5rem] z-30 flex justify-center px-4 md:hidden">
        <div className="border border-line bg-void/75 px-4 py-2 text-center backdrop-blur-md">
          {nearTerminal ? (
            <button type="button" data-ui-control onClick={handleInteract} className="pointer-events-auto font-display text-[0.55rem] tracking-[0.14em] text-cyan uppercase hover:text-ink">
              TAP INTERACT — ACCESS TERMINAL
            </button>
          ) : nearAlien && alienVisible && !artefactIssued ? (
            <button type="button" data-ui-control onClick={handleInteract} className="pointer-events-auto font-display text-[0.55rem] tracking-[0.14em] text-cyan uppercase hover:text-ink">
              TAP INTERACT
            </button>
          ) : nearStructure && !objectiveStatus.structure ? (
            <button type="button" data-ui-control onClick={handleInteract} className="pointer-events-auto font-display text-[0.55rem] tracking-[0.14em] text-cyan uppercase hover:text-ink">
              TAP INTERACT
            </button>
          ) : canFinish ? (
            <button type="button" data-ui-control onClick={() => setPhase("report")} className="pointer-events-auto font-display text-[0.55rem] tracking-[0.14em] text-cyan uppercase hover:text-ink">
              OPEN REPORT
            </button>
          ) : (
            <p className="font-display text-[0.5rem] tracking-[0.12em] text-muted uppercase">JOYSTICK MOVE · DRAG LOOK · USE BUTTONS</p>
          )}
        </div>
      </div>

      {/* Mobile controls */}
      <div className="pointer-events-auto absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 z-40 md:hidden" data-ui-control>
        <div className="mb-1 text-center font-display text-[0.45rem] tracking-[0.16em] text-dim uppercase">Move</div>
        <div
          className="relative h-28 w-28 rounded-full border border-cyan/40 bg-void/60 backdrop-blur-md touch-none"
          onLostPointerCapture={() => {
            joystickRef.current = { x: 0, y: 0 };
            const knob = (document.querySelector('[data-joystick-knob]') as HTMLElement | null);
            if (knob) knob.style.transform = 'translate(0px, 0px)';
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            const base = e.currentTarget as HTMLElement;
            const knob = base.querySelector('[data-joystick-knob]') as HTMLElement | null;
            try { base.setPointerCapture(e.pointerId); } catch {}
            const rect = base.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const maxR = rect.width / 2 - 10;
            const update = (clientX: number, clientY: number) => {
              const dx = clientX - cx;
              const dy = clientY - cy;
              const dist = Math.hypot(dx, dy);
              const clamped = dist > maxR ? maxR / dist : 1;
              const nx = (dx * clamped) / maxR;
              const ny = (-dy * clamped) / maxR; // up is positive
              joystickRef.current = { x: nx, y: ny };
              if (knob) knob.style.transform = `translate(${dx * clamped}px, ${dy * clamped}px)`;
            };
            update(e.clientX, e.clientY);
            const move = (ev: PointerEvent) => update(ev.clientX, ev.clientY);
            const up = () => {
              joystickRef.current = { x: 0, y: 0 };
              if (knob) knob.style.transform = 'translate(0px, 0px)';
              window.removeEventListener('pointermove', move);
              window.removeEventListener('pointerup', up);
              window.removeEventListener('pointercancel', up);
            };
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', up);
            window.addEventListener('pointercancel', up);
          }}
        >
          <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan bg-cyan/30" data-joystick-knob />
        </div>
      </div>
      <div className="pointer-events-auto absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-40 flex flex-col gap-2 md:hidden" data-ui-control>
        <button
          type="button"
          onPointerDown={() => { runPressedRef.current = true; }}
          onPointerUp={() => { runPressedRef.current = false; }}
          onPointerCancel={() => { runPressedRef.current = false; }}
          onPointerLeave={() => { runPressedRef.current = false; }}
          className="border border-line bg-void/70 px-4 py-3 font-display text-[0.55rem] tracking-[0.18em] text-muted uppercase backdrop-blur-md active:border-cyan active:text-cyan"
        >
          Run
        </button>
        <button
          type="button"
          onClick={() => setScanOn((v) => !v)}
          className={`border px-4 py-3 font-display text-[0.55rem] tracking-[0.18em] uppercase backdrop-blur-md ${scanOn ? 'border-cyan bg-cyan/15 text-cyan' : 'border-line bg-void/70 text-muted'}`}
        >
          Scan
        </button>
        <button
          type="button"
          onClick={handleInteract}
          className="border border-line bg-void/70 px-4 py-3 font-display text-[0.55rem] tracking-[0.18em] text-muted uppercase backdrop-blur-md active:border-cyan active:text-cyan"
        >
          Interact
        </button>
      </div>

      {discoveryNote ? (
        <div className="pointer-events-none absolute inset-x-0 top-[22%] z-30 flex justify-center px-4">
          <div className="border border-cyan/30 bg-void/80 px-5 py-3 font-display text-[0.58rem] tracking-[0.18em] text-cyan uppercase backdrop-blur-md">{discoveryNote}</div>
        </div>
      ) : null}

      {/* Dimensional Access Terminal modal */}
      {terminalOpen ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-xl border border-cyan/30 bg-[#020a12]/95 p-6 backdrop-blur-md sm:p-8">
            <p className="font-display text-[0.55rem] tracking-[0.28em] text-cyan/85 uppercase">I.E.A. Dimensional Access Terminal</p>
            <h3 className="mt-3 font-display text-xl tracking-[0.08em] text-ink uppercase sm:text-2xl">Identity Verification Required</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">Explorer identification is required before Omniverse access can be authorised.</p>
            {terminalStatus === 'granted' ? (
              <div className="mt-5 space-y-3">
                <p className="font-display text-[0.6rem] tracking-[0.2em] text-green-400 uppercase">Identity Verified</p>
                <p className="font-mono text-sm text-cyan">EXPLORER: {explorer.state.name || explorer.state.username}</p>
                <p className="font-display text-[0.6rem] tracking-[0.2em] text-green-400 uppercase">Omniverse Access Granted</p>
                <p className="text-xs text-muted">Dimensional signature accepted.</p>
                {explorer.state.omniverseAccessKey?.code ? (
                  <div className="mt-3 border border-green-500/30 bg-black/40 p-3">
                    <p className="font-display text-[0.5rem] tracking-[0.2em] text-dim uppercase">Omniverse Access Key</p>
                    <div className="mt-2 flex items-center gap-2">
                      <p className="font-mono text-lg tracking-[0.12em] text-green-300 select-all">{explorer.state.omniverseAccessKey.code}</p>
                      <button
                        type="button"
                        aria-label="Copy access key"
                        title="Copy access key"
                        onClick={async () => {
                          const code = explorer.state.omniverseAccessKey?.code || '';
                          try {
                            if (navigator.clipboard?.writeText) {
                              await navigator.clipboard.writeText(code);
                            } else {
                              throw new Error('no clipboard');
                            }
                            setKeyCopied(true);
                            window.setTimeout(() => setKeyCopied(false), 2000);
                          } catch {
                            // fallback: select text (user can copy manually)
                            try {
                              const el = document.createElement('textarea');
                              el.value = code;
                              document.body.appendChild(el);
                              el.select();
                              document.execCommand('copy');
                              document.body.removeChild(el);
                              setKeyCopied(true);
                              window.setTimeout(() => setKeyCopied(false), 2000);
                            } catch { /* ignore */ }
                          }
                        }}
                        className="inline-flex size-9 shrink-0 items-center justify-center border border-green-500/40 text-green-300 hover:bg-green-500/10"
                      >
                        {keyCopied ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>
                        ) : (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true"><rect x="9" y="9" width="10" height="10" rx="2"/><path d="M7 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"/></svg>
                        )}
                      </button>
                    </div>
                    {keyCopied ? <p className="mt-2 text-xs text-green-400">ACCESS KEY COPIED</p> : null}
                    <p className="mt-1 text-xs text-muted">Status: ACTIVE</p>
                  </div>
                ) : null}
                <p className="mt-3 font-display text-[0.55rem] tracking-[0.16em] text-cyan uppercase">Gateway Status: Authorised · Energy Output: Maximum</p>
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => { setTerminalOpen(false); }} className="border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void">Close</button>
                </div>
              </div>
            ) : terminalStatus === 'denied' || terminalStatus === 'error' ? (
              <div className="mt-5 space-y-3">
                <p className="font-display text-[0.6rem] tracking-[0.2em] text-red-400 uppercase">{terminalStatus === 'denied' ? 'Identity Verification Failed' : 'Verification Error'}</p>
                <p className="text-sm text-red-200/90">{terminalMessage || 'Access denied. Explorer signature not recognised.'}</p>
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => { setTerminalStatus('idle'); setTerminalMessage(''); }} className="border border-red-400/50 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-red-300 uppercase hover:bg-red-950/30">Try Again</button>
                  <button type="button" onClick={() => setTerminalOpen(false)} className="border border-line px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-muted uppercase hover:text-ink">Close</button>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <label className="block font-display text-[0.55rem] tracking-[0.2em] text-dim uppercase">Enter Explorer Name</label>
                <input
                  value={terminalNameInput}
                  onChange={(e) => setTerminalNameInput(e.target.value)}
                  placeholder="Enter your registered explorer name"
                  autoCapitalize="characters"
                  spellCheck={false}
                  className="mt-2 w-full border border-cyan/30 bg-black/50 px-4 py-3 font-mono text-sm tracking-[0.08em] text-ink outline-none placeholder:text-dim/60 focus:border-cyan/60"
                />
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={terminalStatus === 'verifying' || !explorer.state.registered}
                    onClick={async () => {
                      setTerminalStatus('verifying');
                      setTerminalMessage('');
                      const entered = terminalNameInput.trim().toLowerCase();
                      const registeredName = (explorer.state.name || '').trim().toLowerCase();
                      const registeredUser = (explorer.state.username || '').trim().toLowerCase();
                      if (!explorer.state.registered || !registeredUser) {
                        setTerminalStatus('error');
                        setTerminalMessage('No explorer profile detected. Register in THE WAYFARER first.');
                        setBeaconState('denied');
                        return;
                      }
                      // Compare submitted name with registered identity (name or username)
                      if (entered !== registeredName && entered !== registeredUser) {
                        setTerminalStatus('denied');
                        setTerminalMessage('EXPLORER SIGNATURE NOT RECOGNISED. Access denied.');
                        setBeaconState('denied');
                        return;
                      }
                      try {
                        const key = await explorer.issueOmniverseAccessKey();
                        if (!key?.code) {
                          setTerminalStatus('error');
                          setTerminalMessage('Key issuance failed. Signal unstable. Try again.');
                          return;
                        }
                        explorer.markOmniverseAccessVerified();
                        setBeaconState('granted');
                        setTerminalStatus('granted');
                      } catch {
                        setTerminalStatus('error');
                        setTerminalMessage('Verification failed. Network/signal error. Try again.');
                      }
                    }}
                    className="border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void disabled:opacity-50"
                  >
                    {terminalStatus === 'verifying' ? 'Verifying...' : 'Verify Explorer Identity'}
                  </button>
                  <button type="button" onClick={() => setTerminalOpen(false)} className="border border-line px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-muted uppercase hover:text-ink">Cancel</button>
                </div>
                {!explorer.state.registered ? <p className="mt-3 text-xs text-amber-300/80">No explorer profile detected. Complete registration in THE WAYFARER first.</p> : null}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* contact / artefact modal */}
      {contactOpen ? (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-4">
          <div className="max-w-xl border border-violet/40 bg-[#050814]/95 p-7 backdrop-blur-md">
            <p className="eyebrow text-violet-300">Unknown signal // first contact</p>
            <h3 className="headline mt-2 text-3xl text-ink">{artefactIssued ? "ARTEFACT TRANSFER COMPLETE" : "IT IS AWARE OF YOU"}</h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              {!artefactIssued ? (
                <>
                  <p>The entity does not speak in any known language. Its signals arrive as geometry, pressure, and fragments of meaning that the I.E.A. translator cannot fully resolve.</p>
                  <p className="font-mono text-[0.72rem] tracking-[0.12em] text-cyan/90 uppercase">Signal translation: &quot;BOUNDARY... KEY... PASSAGE... NOT FOR ALL...&quot;</p>
                  <p>It extends a physical geometric artefact. The I.E.A. scanner identifies it as an access credential of unknown origin.</p>
                </>
              ) : (
                <>
                  <p>The artefact has been transferred. Its dimensional signature is active and bound to your explorer identity.</p>
                  <p className="font-mono text-[0.72rem] tracking-[0.12em] text-cyan/90 uppercase">REGISTRATION: COMPLETE / IDENTITY BOUND</p>
                </>
              )}
            </div>
            <div className="mt-5 border border-cyan/25 bg-black/35 p-4">
              <p className="font-display text-[0.55rem] tracking-[0.2em] text-cyan uppercase">Physical artefact detected</p>
              <p className="mt-2 text-sm text-muted">Omniverse Access Key — unknown alloy / active geometry / dimensional signature.</p>
              {issuedCode ? <p className="mt-2 font-mono text-[0.62rem] tracking-[0.14em] text-cyan">REGISTERED: {issuedCode}</p> : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {!artefactIssued ? (
                <button type="button" disabled={issuing} onClick={() => void issueArtefact()} className="border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void disabled:opacity-50">
                  {issuing ? "Registering..." : "Accept artefact"}
                </button>
              ) : (
                <button type="button" onClick={() => { setContactOpen(false); setPhase("report"); }} className="border border-cyan bg-cyan/15 px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan hover:text-void">
                  Continue to report
                </button>
              )}
              <button type="button" onClick={() => setContactOpen(false)} className="border border-line px-5 py-2.5 font-display text-[0.58rem] tracking-[0.2em] text-muted uppercase hover:text-ink">
                {artefactIssued ? "Close" : "Step back"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* mission report */}
      {phase === "report" ? (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-4">
          <div className="max-w-lg border border-cyan/30 bg-[#07131d]/95 p-7 text-center backdrop-blur-md">
            <p className="eyebrow justify-center text-cyan">Expedition report</p>
            <h3 className="headline mt-2 text-3xl text-ink">MISSION COMPLETE</h3>
            <div className="mt-5 space-y-2">
              {["FIRST CONTACT ESTABLISHED", "UNKNOWN ARTEFACT RECOVERED", "OMNIVERSE ACCESS KEY ACQUIRED"].map((line) => (
                <p key={line} className="font-display text-[0.64rem] tracking-[0.16em] text-muted uppercase">{line}</p>
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted">The anomaly site has been logged. The recovered artefact is registered as an Omniverse Access Key and bound to this explorer identity.</p>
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
            <button type="button" onClick={finishMission} className="mt-6 border border-cyan bg-cyan/15 px-6 py-3 font-display text-[0.62rem] tracking-[0.22em] text-cyan uppercase hover:bg-cyan hover:text-void">
              Continue
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FollowCamera({ explorerPos, cameraAngle, cameraPitch }: { explorerPos: React.MutableRefObject<THREE.Vector3>; cameraAngle: React.MutableRefObject<number>; cameraPitch: React.MutableRefObject<number> }) {
  const lookTarget = useRef(new THREE.Vector3());
  useFrame(({ camera }, dt) => {
    const d = Math.min(dt, 0.05);
    const lerp = 1 - Math.exp(-4 * d);
    const behindDist = 7.2;
    const baseHeight = 3.6;
    const height = baseHeight + cameraPitch.current * 4.0;
    const behind = new THREE.Vector3(
      Math.sin(cameraAngle.current) * -behindDist,
      height,
      Math.cos(cameraAngle.current) * -behindDist,
    );
    const desired = explorerPos.current.clone().add(behind);
    const minCamY = sampleAnomalyHeight(desired.x, desired.z) + 1.8;
    desired.y = Math.max(desired.y, minCamY, explorerPos.current.y + 1.2);
    camera.position.lerp(desired, lerp);
    const targetLook = explorerPos.current.clone().add(new THREE.Vector3(0, 2.5 + cameraPitch.current * 1.2, 0));
    lookTarget.current.lerp(targetLook, 1 - Math.exp(-8 * d));
    camera.lookAt(lookTarget.current);
  });
  return null;
}

/**
 * Alien entity: detailed procedural character (organic anatomy, animated).
 * Uses composed geometry with smooth materials (no single-primitive placeholder).
 * If /models/alien.glb is added later it can replace this component.
 */
function AlienEntity({ position, visible, contacted }: { position: THREE.Vector3; visible: boolean; contacted: boolean }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const artifact = useRef<THREE.Group>(null);
  const cloak = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.position.y = position.y + Math.sin(t * 1.1) * 0.05;
      group.current.rotation.y = Math.sin(t * 0.25) * 0.18 + Math.PI * 0.1;
    }
    if (core.current) {
      const mat = core.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.0 + Math.sin(t * 2.4) * 0.35;
    }
    if (head.current) { head.current.rotation.y = Math.sin(t * 0.8) * 0.18; head.current.rotation.x = Math.sin(t * 0.6) * 0.05 - 0.06; }
    if (armL.current) { armL.current.rotation.z = 0.45 + Math.sin(t * 1.1) * 0.08; armL.current.rotation.x = -0.35 + Math.sin(t * 0.7) * 0.06; }
    if (armR.current) { armR.current.rotation.z = -0.45 - Math.sin(t * 1.1 + 0.4) * 0.08; armR.current.rotation.x = contacted ? -0.95 : (-0.35 + Math.sin(t * 0.7) * 0.06); }
    if (artifact.current) { artifact.current.rotation.y += 0.012; artifact.current.rotation.x += 0.004; artifact.current.position.y = 1.15 + Math.sin(t * 2) * 0.04; artifact.current.visible = contacted; }
    if (cloak.current) { cloak.current.scale.y = 1 + Math.sin(t * 1.5) * 0.03; }
  });

  if (!visible) return null;
  const skin = "#7f93a8";
  const skin2 = "#5f7288";
  const dark = "#3f4d5d";
  const glow = contacted ? "#7ef6ff" : "#b79cff";
  const eye = "#dffcff";

  return (
    <group ref={group} position={[position.x, sampleAnomalyHeight(position.x, position.z), position.z]}>
      <pointLight color={glow} intensity={contacted ? 10 : 6} distance={14} />

      {/* lower body / robe-like bioform */}
      <mesh ref={cloak} castShadow position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.22, 0.55, 1.5, 10, 1, true]} />
        <meshStandardMaterial color={dark} roughness={0.7} metalness={0.15} side={THREE.DoubleSide} />
      </mesh>
      <mesh castShadow position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.55, 0.7, 0.5, 10]} />
        <meshStandardMaterial color="#2f3b49" roughness={0.85} metalness={0.1} />
      </mesh>

      {/* legs (digitigrade suggestion) */}
      {[-0.18, 0.18].map((x) => (
        <group key={x} position={[x, 0.55, 0]}>
          <mesh castShadow position={[0, 0.28, 0]} rotation={[0.08, 0, x < 0 ? 0.06 : -0.06]}> <capsuleGeometry args={[0.1, 0.48, 6, 12]} /> <meshStandardMaterial color={skin2} roughness={0.45} metalness={0.2} /> </mesh>
          <mesh castShadow position={[0, -0.18, 0.05]} rotation={[-0.25, 0, 0]}> <capsuleGeometry args={[0.085, 0.46, 6, 12]} /> <meshStandardMaterial color={skin} roughness={0.45} metalness={0.18} /> </mesh>
          <mesh castShadow position={[0, -0.52, 0.12]}> <boxGeometry args={[0.14, 0.08, 0.34]} /> <meshStandardMaterial color="#2f3845" roughness={0.6} metalness={0.2} /> </mesh>
        </group>
      ))}

      {/* torso */}
      <mesh castShadow position={[0, 1.45, 0]}> <capsuleGeometry args={[0.28, 0.85, 8, 16]} /> <meshStandardMaterial color={skin} roughness={0.38} metalness={0.18} emissive="#162030" emissiveIntensity={0.25} /> </mesh>
      <mesh castShadow position={[0, 1.62, 0.14]}> <sphereGeometry args={[0.24, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.75]} /> <meshStandardMaterial color="#6f8298" roughness={0.35} metalness={0.25} /> </mesh>
      {/* chest bioluminescent organ */}
      <mesh ref={core} position={[0, 1.45, 0.25]}> <octahedronGeometry args={[0.09, 0]} /> <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={1.2} roughness={0.12} metalness={0.4} /> </mesh>
      <mesh position={[0, 1.25, 0.23]} rotation={[0.2, 0, 0]}> <torusGeometry args={[0.12, 0.015, 10, 28, Math.PI]} /> <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.8} /> </mesh>

      {/* shoulders */}
      <mesh castShadow position={[0, 1.9, 0]}> <boxGeometry args={[0.78, 0.14, 0.24]} /> <meshStandardMaterial color={dark} roughness={0.4} metalness={0.28} /> </mesh>

      {/* arms */}
      {[-1, 1].map((side) => (
        <group key={side} ref={side === -1 ? armL : armR} position={[side * 0.44, 1.8, 0]}>
          <mesh castShadow position={[side * 0.08, -0.24, 0]} rotation={[0, 0, side * 0.28]}> <capsuleGeometry args={[0.075, 0.48, 6, 12]} /> <meshStandardMaterial color={skin} roughness={0.45} metalness={0.18} /> </mesh>
          <mesh castShadow position={[side * 0.2, -0.68, 0.04]} rotation={[0.35, 0, side * 0.1]}> <capsuleGeometry args={[0.065, 0.46, 6, 12]} /> <meshStandardMaterial color={skin2} roughness={0.45} metalness={0.18} /> </mesh>
          {/* forearm fins */}
          <mesh position={[side * 0.26, -0.62, -0.04]} rotation={[0.2, 0, side * 0.2]}> <boxGeometry args={[0.02, 0.34, 0.14]} /> <meshStandardMaterial color="#52657a" roughness={0.5} metalness={0.2} /> </mesh>
          <mesh castShadow position={[side * 0.24, -0.98, 0.14]}> <sphereGeometry args={[0.08, 12, 12]} /> <meshStandardMaterial color="#607286" roughness={0.5} metalness={0.2} /> </mesh>
          {/* fingers */}
          {[ -0.03, 0, 0.03 ].map((fy) => (
            <mesh key={fy} position={[side * 0.26, -1.08, 0.18 + fy]}> <capsuleGeometry args={[0.015, 0.08, 4, 8]} /> <meshStandardMaterial color="#7e90a5" roughness={0.5} /> </mesh>
          ))}
        </group>
      ))}

      {/* neck */}
      <mesh castShadow position={[0, 2.08, 0]}> <cylinderGeometry args={[0.09, 0.14, 0.22, 10]} /> <meshStandardMaterial color="#6f8196" roughness={0.45} metalness={0.2} /> </mesh>

      {/* head */}
      <group ref={head} position={[0, 2.42, 0.03]}>
        {/* cranium */}
        <mesh castShadow> <sphereGeometry args={[0.3, 22, 22]} /> <meshStandardMaterial color={skin} roughness={0.32} metalness={0.16} emissive="#182334" emissiveIntensity={0.2} /> </mesh>
        {/* elongated crown */}
        <mesh castShadow position={[0, 0.2, -0.08]} scale={[0.85, 1.45, 1.15]}> <sphereGeometry args={[0.24, 18, 18]} /> <meshStandardMaterial color="#8ca0b6" roughness={0.3} metalness={0.2} /> </mesh>
        {/* brow ridge */}
        <mesh castShadow position={[0, 0.05, 0.2]}> <boxGeometry args={[0.34, 0.08, 0.14]} /> <meshStandardMaterial color="#5d6f84" roughness={0.45} metalness={0.2} /> </mesh>
        {/* face plane */}
        <mesh position={[0, -0.08, 0.2]}> <boxGeometry args={[0.18, 0.16, 0.1]} /> <meshStandardMaterial color="#6a7d92" roughness={0.5} metalness={0.15} /> </mesh>
        {/* eyes */}
        {[-0.1, 0.1].map((x) => (
          <group key={x} position={[x, 0.02, 0.27]}>
            <mesh> <sphereGeometry args={[0.042, 12, 12]} /> <meshStandardMaterial color={eye} emissive={glow} emissiveIntensity={2.2} roughness={0.08} metalness={0.1} /> </mesh>
            <mesh position={[0, 0, 0.03]}> <sphereGeometry args={[0.018, 10, 10]} /> <meshStandardMaterial color="#102030" /> </mesh>
          </group>
        ))}
        {/* nasal ridge / sensor */}
        <mesh position={[0, -0.02, 0.3]}> <boxGeometry args={[0.03, 0.12, 0.03]} /> <meshStandardMaterial color="#55677b" /> </mesh>
        {/* mouth slit */}
        <mesh position={[0, -0.14, 0.26]}> <boxGeometry args={[0.14, 0.015, 0.02]} /> <meshStandardMaterial color="#203040" emissive={glow} emissiveIntensity={0.25} /> </mesh>
        {/* side sensory tendrils */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.24, -0.05, -0.02]} rotation={[0.2, side * 0.3, side * 0.6]}>
            <mesh> <capsuleGeometry args={[0.02, 0.32, 4, 8]} /> <meshStandardMaterial color="#6f8298" roughness={0.5} /> </mesh>
            <mesh position={[0, -0.22, 0]}> <sphereGeometry args={[0.03, 8, 8]} /> <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.9} /> </mesh>
          </group>
        ))}
        {/* crest */}
        <mesh castShadow position={[0, 0.34, -0.05]}> <boxGeometry args={[0.06, 0.34, 0.28]} /> <meshStandardMaterial color="#4f6075" roughness={0.4} metalness={0.25} /> </mesh>
      </group>

      {/* floating artefact when contacted */}
      <group ref={artifact} position={[0.55, 1.15, 0.65]}>
        <mesh> <icosahedronGeometry args={[0.18, 0]} /> <meshStandardMaterial color="#9adfff" emissive="#6be9ff" emissiveIntensity={1.6} roughness={0.12} metalness={0.75} /> </mesh>
        <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]}> <torusGeometry args={[0.28, 0.018, 12, 48]} /> <meshStandardMaterial color="#d7faff" emissive="#7ef6ff" emissiveIntensity={1.4} /> </mesh>
        <mesh rotation={[0, Math.PI / 4, Math.PI / 2]}> <torusGeometry args={[0.22, 0.012, 10, 40]} /> <meshStandardMaterial color="#d7faff" emissive="#7ef6ff" emissiveIntensity={0.8} /> </mesh>
        <pointLight color="#7ef6ff" intensity={3} distance={6} />
      </group>
    </group>
  );
}

