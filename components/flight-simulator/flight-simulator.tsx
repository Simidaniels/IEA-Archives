"use client";

import { Component, useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Pause, Play } from "lucide-react";
import { GAME_CONFIG } from "@/lib/flight-simulator/game-config";
import { readBestScore, writeBestScore } from "@/lib/flight-simulator/scoring";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { ExplorerRegistration } from "@/components/wayfarer/explorer-registration";
import {
  createInputState,
  type InputState,
  type RunResult,
  type Telemetry,
} from "@/lib/flight-simulator/game-types";
import { GALAXY, getGalaxy, getPlanet, getStar, getStarSystem } from "@/lib/exploration/galaxy-data";
import {
  clearStoredProgress,
  emptyProgress,
  loadProgress,
  markLanded,
  markPlanetVisited,
  markSystemVisited,
  saveProgress,
} from "@/lib/exploration/progress";
import type { ExplorationProgress, GameMode, Planet, StarSystem } from "@/lib/exploration/types";
import { galaxyTypeLabel } from "@/lib/exploration/types";
import { GameHUD } from "./game-hud";
import { GameMenu } from "./game-menu";
import { TouchControls } from "./touch-controls";
import { GalaxyMap } from "./galaxy-map";
import { HyperdrivePreparationPanel, GalaxyEntryPanel } from "./cinematic-hud";
import { PlanetaryOverlay, SystemOverlay, TravelOverlay } from "./exploration-overlays";
import type { SelectedObject } from "./star-system-canvas";
import type { PlanetaryTelemetry } from "./planetary-canvas";

/**
 * The three 3D decks are lazy-loaded (ssr: false) so Three.js stays out of
 * the server render and the archive bundle; each mounts only for its leg of
 * the expedition and unmounts (disposing GL resources) when left behind.
 */
const deckLoading = (
  <div className="flex h-full items-center justify-center bg-[#010208]">
    <p className="font-display text-[0.62rem] tracking-[0.3em] text-dim uppercase">
      Establishing uplink — loading flight deck
    </p>
  </div>
);
const GameCanvas = dynamic(() => import("./game-canvas").then((m) => m.GameCanvas), { ssr: false, loading: () => deckLoading });
const StarSystemCanvas = dynamic(
  () => import("./star-system-canvas").then((m) => m.StarSystemCanvas),
  { ssr: false, loading: () => deckLoading },
);
const PlanetaryCanvas = dynamic(
  () => import("./planetary-canvas").then((m) => m.PlanetaryCanvas),
  { ssr: false, loading: () => deckLoading },
);

class FlightDeckBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* Fallback UI below explains the failure; details stay in the console. */
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full items-center justify-center p-6">
          <div className="max-w-md border border-line bg-abyss/90 p-6 text-center">
            <h2 className="headline text-2xl text-ink">Flight deck offline</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The 3D renderer failed to start in this browser. The archive itself is unaffected —
              return to the I.E.A. archive below.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan/25"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Exit simulator
            </Link>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

const IDLE_TELEMETRY: Telemetry = {
  distanceMetres: 0,
  score: 0,
  speedMetresPerSecond: 0,
  hullIntegrity: 100,
  nearMisses: 0,
};

const IDLE_PLANETARY: PlanetaryTelemetry = { distanceMetres: 0, velocityMetresPerSecond: 0, altitudeMetres: 0 };

const PAUSABLE: GameMode[] = [
  "flight",
  "galaxy-approach",
  "hyperdrive-preparation",
  "hyperdrive",
  "galaxy-entry",
  "galaxy-map",
  "system-exploration",
  "planet-selection",
  "planetary-approach",
  "orbit",
  "descent",
  "landing",
  "planet-surface",
];

const FLIGHT_FAMILY: GameMode[] = [
  "briefing",
  "flight",
  "galaxy-approach",
  "hyperdrive-preparation",
  "hyperdrive",
  "galaxy-entry",
  "gameover",
];
const SYSTEM_FAMILY: GameMode[] = ["system-exploration", "planet-selection"];
const PLANETARY_FAMILY: GameMode[] = ["planetary-approach", "orbit", "descent", "landing", "planet-surface"];

export function FlightSimulator() {
  const explorer = useExplorer();
  const [mode, setMode] = useState<GameMode>("briefing");
  const modeRef = useRef<GameMode>("briefing");
  const [pausedFrom, setPausedFrom] = useState<GameMode | null>(null);
  const inputRef = useRef(createInputState());

  const [telemetry, setTelemetry] = useState<Telemetry>(IDLE_TELEMETRY);
  const [result, setResult] = useState<RunResult | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const bestScoreRef = useRef(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [runId, setRunId] = useState(0);
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  // Expedition state
  const [progress, setProgress] = useState<ExplorationProgress>(emptyProgress());
  const progressRef = useRef<ExplorationProgress>(emptyProgress());
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);
  const [selectedObject, setSelectedObject] = useState<SelectedObject>(null);
  const [selectedMapSystemId, setSelectedMapSystemId] = useState<string | null>(null);
  const [currentPlanetId, setCurrentPlanetId] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(null);
  const [direction, setDirection] = useState<"descend" | "ascend">("descend");
  const [planetaryRunId, setPlanetaryRunId] = useState(0);
  const [skipToken, setSkipToken] = useState(0);
  const [planetaryTelemetry, setPlanetaryTelemetry] = useState<PlanetaryTelemetry>(IDLE_PLANETARY);
  const [surfaceView, setSurfaceView] = useState<"ship" | "surroundings">("ship");
  const [cameraResetToken, setCameraResetToken] = useState(0);
  const [travelLabel, setTravelLabel] = useState<string | null>(null);
  const travelTimeout = useRef<number | null>(null);
  const landingTimeout = useRef<number | null>(null);
  const pausedFromRef = useRef<GameMode | null>(null);
  const currentPlanetIdRef = useRef<string | null>(null);
  const selectedZoneIdRef = useRef<string | null>(null);

  // Selected galaxy (stable id).
  const [selectedGalaxyId, setSelectedGalaxyId] = useState<string | null>(null);
  const selectedGalaxyIdRef = useRef<string | null>(null);

  const applyMode = useCallback((next: GameMode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const sceneMode: GameMode = mode === "paused" || mode === "galaxy-map"
    ? (pausedFrom ?? "flight")
    : mode;
  const selectedSystem: StarSystem | null = selectedSystemId ? getStarSystem(selectedSystemId) ?? null : null;
  const currentPlanet: Planet | null = currentPlanetId ? getPlanet(currentPlanetId) ?? null : null;

  const commitProgress = useCallback((next: ExplorationProgress) => {
    progressRef.current = next;
    setProgress(next);
    saveProgress(next);
  }, []);

  const clearInputs = useCallback(() => {
    inputRef.current = createInputState();
  }, []);

  /* --- capability + local storage reads (client-only) --- */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client capability/storage read after mount
    setWebglOk(detectWebGL());
    const storedBest = readBestScore();
    bestScoreRef.current = storedBest;
    setBestScore(storedBest);
    const storedProgress = loadProgress();
    progressRef.current = storedProgress;
    setProgress(storedProgress);
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const travelTimer = travelTimeout;
    const landingTimer = landingTimeout;
    return () => {
      document.body.style.overflow = previous;
      if (travelTimer.current) window.clearTimeout(travelTimer.current);
      if (landingTimer.current) window.clearTimeout(landingTimer.current);
    };
  }, []);

  /* --- flight leg actions --- */
  const startFlight = useCallback(() => {
    clearInputs();
    setResult(null);
    setIsNewBest(false);
    setTelemetry(IDLE_TELEMETRY);
    setDirection("descend");
    setRunId((current) => current + 1);
    applyMode("flight");
  }, [applyMode, clearInputs]);

  const togglePause = useCallback(() => {
    const current = modeRef.current;
    if (current === "paused") {
      const from = pausedFromRef.current ?? "flight";
      clearInputs();
      setPausedFrom(null);
      applyMode(from);
    } else if (current === "galaxy-map") {
      // The galaxy map is an overlay: closing it restores the underlying mode.
      const from = pausedFromRef.current ?? "flight";
      pausedFromRef.current = null;
      setPausedFrom(null);
      applyMode(from);
    } else if (PAUSABLE.includes(current)) {
      pausedFromRef.current = current;
      setPausedFrom(current);
      clearInputs();
      applyMode("paused");
    }
  }, [applyMode, clearInputs]);

  const restartSequence = useCallback(() => {
    const from = pausedFromRef.current ?? "flight";
    clearInputs();
    pausedFromRef.current = null;
    setPausedFrom(null);
    if (FLIGHT_FAMILY.includes(from) || from === "flight") {
      setRunId((current) => current + 1);
    } else {
      setPlanetaryRunId((current) => current + 1);
      setDirection("descend");
    }
    applyMode(from === "briefing" ? "flight" : from);
  }, [applyMode, clearInputs]);

  const handleGameOver = useCallback(
    (runResult: RunResult) => {
      setResult(runResult);
      setTelemetry({
        distanceMetres: runResult.distanceMetres,
        score: runResult.score,
        speedMetresPerSecond: 0,
        hullIntegrity: 0,
        nearMisses: runResult.nearMisses,
      });
      if (runResult.score > bestScoreRef.current) {
        bestScoreRef.current = runResult.score;
        writeBestScore(runResult.score);
        setBestScore(runResult.score);
        setIsNewBest(true);
      } else {
        setIsNewBest(false);
      }
      clearInputs();
      applyMode("gameover");
    },
    [applyMode, clearInputs],
  );

  const handleTelemetry = useCallback((next: Telemetry) => {
    setTelemetry(next);
  }, []);

  /* --- galaxy selection (from the galaxy map) --- */
  const selectGalaxy = useCallback(
    (galaxyId: string) => {
      const galaxy = getGalaxy(galaxyId);
      if (!galaxy) return;
      if (selectedGalaxyIdRef.current !== galaxyId) {
        selectedGalaxyIdRef.current = galaxyId;
        setSelectedGalaxyId(galaxyId);
      }
      setTravelLabel(`Approaching ${galaxy.designation} · ${galaxy.name}`);
      // Leaving the map overlay (if open) and starting the approach.
      if (modeRef.current === "galaxy-map") {
        const from = pausedFromRef.current ?? "flight";
        pausedFromRef.current = null;
        setPausedFrom(null);
        applyMode(from);
      }
      if (modeRef.current === "flight") {
        applyMode("galaxy-approach");
      }
    },
    [applyMode],
  );

  /** Open the galaxy map as an overlay on top of the current scene. */
  const openGalaxyMap = useCallback(() => {
    if (modeRef.current === "galaxy-map") return;
    const from = modeRef.current;
    if (from !== "briefing" && !PAUSABLE.includes(from)) return;
    pausedFromRef.current = from;
    setPausedFrom(from);
    clearInputs();
    applyMode("galaxy-map");
  }, [applyMode, clearInputs]);

  const closeGalaxyMap = useCallback(() => {
    if (modeRef.current !== "galaxy-map") return;
    const from = pausedFromRef.current ?? "flight";
    pausedFromRef.current = null;
    setPausedFrom(null);
    applyMode(from);
  }, [applyMode]);

  /* --- galaxy approach → hyperdrive → galaxy entry sequence --- */
  const handleReachGalaxy = useCallback(() => {
    if (modeRef.current !== "flight") return;
    if (!selectedGalaxyIdRef.current) {
      selectedGalaxyIdRef.current = GALAXY.id;
      setSelectedGalaxyId(GALAXY.id);
    }
    applyMode("galaxy-approach");
  }, [applyMode]);

  /** Advance from the approach phase into hyperdrive preparation. */
  const handleApproachComplete = useCallback(() => {
    if (modeRef.current === "galaxy-approach") applyMode("hyperdrive-preparation");
  }, [applyMode]);

  /** Advance from hyperdrive preparation into the hyperdrive transit. */
  const handleHyperdrivePreparationComplete = useCallback(() => {
    if (modeRef.current === "hyperdrive-preparation") applyMode("hyperdrive");
  }, [applyMode]);

  /** Advance from the hyperdrive transit into galaxy entry. */
  const handleHyperdriveComplete = useCallback(() => {
    if (modeRef.current === "hyperdrive") applyMode("galaxy-entry");
  }, [applyMode]);

  const handleEntryComplete = useCallback(() => {
    if (modeRef.current === "galaxy-entry") {
      commitProgress({ ...progressRef.current, currentGalaxyId: GALAXY.id });
      // Galaxy entry completes → the galaxy map overlay opens on top of
      // the entered galaxy scene.
      openGalaxyMap();
    }
  }, [commitProgress, openGalaxyMap]);

  const skipCinematic = useCallback(() => {
    const current = modeRef.current;
    if (current === "galaxy-approach") {
      // Skip the approach itself; the destination and the hyperdrive
      // preparation state initialisation are preserved.
      applyMode("hyperdrive-preparation");
    } else if (current === "hyperdrive-preparation") {
      applyMode("hyperdrive");
    } else if (current === "hyperdrive") {
      applyMode("galaxy-entry");
    } else if (current === "galaxy-entry") {
      handleEntryComplete();
    }
  }, [applyMode, handleEntryComplete]);

  /* --- map / system actions --- */
  const enterSystem = useCallback(
    (systemId: string) => {
      const system = getStarSystem(systemId);
      if (!system) return;
      // Preserve the selected system immediately so the transition cannot
      // lose the selection if the map unmounts mid-flight.
      setSelectedSystemId(systemId);
      setTravelLabel(`Navigating to ${system.designation} · ${system.name}`);
      // Leaving the map overlay: clear the paused-from restore point.
      pausedFromRef.current = null;
      setPausedFrom(null);
      if (travelTimeout.current) window.clearTimeout(travelTimeout.current);
      travelTimeout.current = window.setTimeout(() => {
        commitProgress(markSystemVisited(progressRef.current, systemId, GALAXY.id));
        setSelectedObject(null);
        setCurrentPlanetId(null);
        setTravelLabel(null);
        applyMode("system-exploration");
      }, 1800);
    },
    [applyMode, commitProgress],
  );

  const handleSelectObject = useCallback(
    (selection: SelectedObject) => {
      setSelectedObject(selection);
      if (selection?.kind === "planet") {
        const planet = getPlanet(selection.id);
        if (planet) {
          setCurrentPlanetId(planet.id);
          commitProgress(markPlanetVisited(progressRef.current, planet.starSystemId, planet.id));
        }
        applyMode("planet-selection");
      } else {
        applyMode("system-exploration");
      }
    },
    [applyMode, commitProgress],
  );

  const approachPlanet = useCallback(
    (planet: Planet) => {
      setCurrentPlanetId(planet.id);
      setSelectedZoneId(planet.landingZones[0]?.id ?? null);
      setDirection("descend");
      setPlanetaryTelemetry(IDLE_PLANETARY);
      setSurfaceView("ship");
      commitProgress(markPlanetVisited(progressRef.current, planet.starSystemId, planet.id));
      applyMode("planetary-approach");
    },
    [applyMode, commitProgress],
  );

  const returnToSystem = useCallback(() => {
    setDirection("descend");
    if (currentPlanetId) {
      setSelectedObject({ kind: "planet", id: currentPlanetId });
      applyMode("planet-selection");
    } else {
      applyMode("system-exploration");
    }
  }, [applyMode, currentPlanetId]);

  /* --- planetary sequence callbacks --- */
  const handlePlanetaryTelemetry = useCallback((next: PlanetaryTelemetry) => {
    setPlanetaryTelemetry(next);
  }, []);

  const handleApproachPlanetComplete = useCallback(() => {
    if (modeRef.current === "planetary-approach") {
      setPlanetaryTelemetry({ distanceMetres: 2640, velocityMetresPerSecond: 0, altitudeMetres: 2640 });
      applyMode("orbit");
    }
  }, [applyMode]);

  const handleTouchdown = useCallback(() => {
    if (modeRef.current !== "descent") return;
    const planetId = currentPlanetIdRef.current;
    const zoneId = selectedZoneIdRef.current;
    if (planetId && zoneId) {
      commitProgress(markLanded(progressRef.current, planetId, zoneId, 500));
    }
    applyMode("landing");
    if (landingTimeout.current) window.clearTimeout(landingTimeout.current);
    const advance = () => {
      if (modeRef.current === "landing") {
        applyMode("planet-surface");
      } else if (modeRef.current === "paused") {
        // Paused mid-landing: retry shortly instead of overriding the pause.
        landingTimeout.current = window.setTimeout(advance, 600);
      }
    };
    landingTimeout.current = window.setTimeout(advance, 1900);
  }, [applyMode, commitProgress]);
  useEffect(() => {
    currentPlanetIdRef.current = currentPlanetId;
  }, [currentPlanetId]);
  useEffect(() => {
    selectedZoneIdRef.current = selectedZoneId;
  }, [selectedZoneId]);

  const handleAscentComplete = useCallback(() => {
    if (modeRef.current === "descent") {
      setDirection("descend");
      applyMode("orbit");
    }
  }, [applyMode]);

  const initiateDescent = useCallback(() => {
    setDirection("descend");
    setPlanetaryRunId((current) => current + 1);
    applyMode("descent");
  }, [applyMode]);

  const launchToOrbit = useCallback(() => {
    setDirection("ascend");
    setSurfaceView("ship");
    applyMode("descent");
  }, [applyMode]);

  const resumeExpedition = useCallback(() => {
    const saved = progressRef.current;
    if (saved.currentSystemId && getStarSystem(saved.currentSystemId)) {
      setSelectedSystemId(saved.currentSystemId);
      if (saved.currentPlanetId && getPlanet(saved.currentPlanetId)) {
        setCurrentPlanetId(saved.currentPlanetId);
        setSelectedObject({ kind: "planet", id: saved.currentPlanetId });
        setPlanetaryTelemetry(IDLE_PLANETARY);
        applyMode("planet-selection");
        return;
      }
      applyMode("system-exploration");
      return;
    }
    openGalaxyMap();
  }, [applyMode, openGalaxyMap]);

  const restartExpedition = useCallback(() => {
    clearStoredProgress();
    const fresh = emptyProgress();
    progressRef.current = fresh;
    setProgress(fresh);
    setSelectedObject(null);
    setSelectedMapSystemId(null);
    setSelectedSystemId(null);
    setCurrentPlanetId(null);
    setSelectedZoneId(null);
    setDirection("descend");
    applyMode("galaxy-map");
  }, [applyMode]);

  const replayFlight = useCallback(() => {
    startFlight();
  }, [startFlight]);

  /* --- keyboard --- */
  useEffect(() => {
    // W/S — forward/reverse thrust, A/D — yaw, ArrowUp/Down — pitch,
    // Q/E — roll, Space — boost.
    interface KeyAction {
      set: (input: InputState) => void;
      clear: (input: InputState) => void;
    }
    const KEY_ACTIONS: Record<string, KeyAction> = {
      KeyW: { set: (input) => { input.forward = true; }, clear: (input) => { input.forward = false; } },
      KeyS: { set: (input) => { input.reverse = true; }, clear: (input) => { input.reverse = false; } },
      ArrowUp: { set: (input) => { input.pitchUp = true; input.up = true; }, clear: (input) => { input.pitchUp = false; input.up = false; } },
      ArrowDown: { set: (input) => { input.pitchDown = true; input.down = true; }, clear: (input) => { input.pitchDown = false; input.down = false; } },
      KeyA: { set: (input) => { input.yawLeft = true; input.left = true; }, clear: (input) => { input.yawLeft = false; input.left = false; } },
      KeyD: { set: (input) => { input.yawRight = true; input.right = true; }, clear: (input) => { input.yawRight = false; input.right = false; } },
      KeyQ: { set: (input) => { input.rollLeft = true; }, clear: (input) => { input.rollLeft = false; } },
      KeyE: { set: (input) => { input.rollRight = true; }, clear: (input) => { input.rollRight = false; } },
      Space: { set: (input) => { input.boost = true; }, clear: (input) => { input.boost = false; } },
    };
    const downKeys = new Map<string, KeyAction>(Object.entries(KEY_ACTIONS));

    const onKeyDown = (event: KeyboardEvent) => {
      const current = modeRef.current;
      const steerAction = downKeys.get(event.code);
      if (steerAction) {
        if (current === "flight") {
          event.preventDefault();
          steerAction.set(inputRef.current);
        }
        // Space also acts as start/resume outside the flight leg.
        if (event.code !== "Space") return;
      }
      if (event.repeat) return;
      if (event.code === "Space" || event.code === "Enter") {
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === "BUTTON" || target.tagName === "A")) return;
        if (current === "briefing") {
          event.preventDefault();
          startFlight();
        } else if (current === "gameover") {
          event.preventDefault();
          startFlight();
        } else if (current === "paused" && event.code === "Enter") {
          event.preventDefault();
          togglePause();
        }
      } else if (event.code === "Escape" || event.code === "KeyP") {
        if (current === "paused" || PAUSABLE.includes(current)) togglePause();
      } else if (event.code === "KeyR") {
        if (current === "gameover") startFlight();
        else if (current === "paused") restartSequence();
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const steerAction = downKeys.get(event.code);
      if (steerAction) {
        steerAction.clear(inputRef.current);
      }
    };
    const onBlur = () => clearInputs();
    const onVisibility = () => {
      if (document.hidden && PAUSABLE.includes(modeRef.current)) togglePause();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [clearInputs, restartSequence, startFlight, togglePause]);

  const galaxyMorph = GALAXY.morphology;
  const galaxyTypeText = `${galaxyMorph?.armCount ?? 3}-arm ${galaxyTypeLabel(galaxyMorph?.type ?? "spiral").toLowerCase()} galaxy`;

  const announcement = (() => {
    switch (mode) {
      case "gameover":
        return result
          ? `Hull breach. Run over. Final score ${result.score.toLocaleString("en-GB")}, distance ${result.distanceMetres.toLocaleString("en-GB")} metres.`
          : "Hull breach. Run over.";
      case "paused":
        return "Flight paused.";
      case "flight":
        return `Flight started. Fly toward GAL-001, the Veyraxis Spiral, a ${galaxyTypeText}. Steer with W A S D or the arrow keys.`;
      case "galaxy-approach":
        return `Approaching GAL-001, the Veyraxis Spiral, a ${galaxyTypeText}.`;
      case "galaxy-entry":
        return `Entering GAL-001, a ${galaxyTypeText}.`;
      case "galaxy-map":
        return `Galaxy map open. GAL-001 is a ${galaxyTypeText}. Select a star system to enter it.`;
      case "system-exploration":
      case "planet-selection":
        return selectedSystem ? `Star system ${selectedSystem.name} in GAL-001, a ${galaxyTypeText}. Select a planet to inspect it.` : "Star system view.";
      case "planetary-approach":
        return currentPlanet ? `Planetary approach to ${currentPlanet.name}.` : "Planetary approach.";
      case "orbit":
        return currentPlanet ? `Planetary orbit established around ${currentPlanet.name}.` : "In planetary orbit.";
      case "descent":
        return direction === "descend" ? "Descent in progress." : "Ascending back to orbit.";
      case "landing":
        return "Touchdown imminent.";
      case "planet-surface":
        return currentPlanet ? `Landed on ${currentPlanet.name}. Landing successful.` : "Landed.";
      default:
        return "The Wayfarer. Deep space flight simulator. Press Start flight to begin the expedition.";
    }
  })();

  const approachProgress = Math.min(1, telemetry.distanceMetres / GAME_CONFIG.metresPerUnit / GAME_CONFIG.galaxyReachDistance);
  const hasSavedExpedition = progress.visitedSystemIds.length > 0 || progress.landedPlanetIds.length > 0;
  const showTopBar = mode !== "galaxy-map";
  const pauseVisible = PAUSABLE.includes(mode) || mode === "paused";
  const mapAvailable = (mode === "briefing" || PAUSABLE.includes(mode)) && mode !== "galaxy-map" && mode !== "paused";
  const needsRegistration = explorer.hydrated && !explorer.state.registered;
  const showRegistration = needsRegistration && mode === "briefing";

  return (
    <div className="fixed inset-0 h-dvh overflow-hidden bg-[#010208] text-ink select-none">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {/* 3D / DOM scenes */}
      <div className="absolute inset-0">
        {webglOk === false ? (
          <div className="flex h-full items-center justify-center p-6">
            <div className="max-w-md border border-line bg-abyss/90 p-6 text-center">
              <h2 className="headline text-2xl text-ink">WebGL unavailable</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                This browser could not create a WebGL context, which the flight simulator needs
                for its 3D view. Try a recent desktop or mobile browser with hardware
                acceleration enabled.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan/25"
              >
                <LogOut aria-hidden="true" className="size-4" />
                Exit simulator
              </Link>
            </div>
          </div>
        ) : null}
        {/* flight deck (flight / galaxy approach / hyperdrive / galaxy entry) */}
        {FLIGHT_FAMILY.includes(sceneMode) ? (
          <FlightDeckBoundary>
            <GameCanvas
              mode={sceneMode}
              modeRef={modeRef}
              inputRef={inputRef}
              runId={runId}
              onTelemetry={handleTelemetry}
              onGameOver={handleGameOver}
              onReachGalaxy={handleReachGalaxy}
              onApproachComplete={handleApproachComplete}
              onEntryComplete={handleEntryComplete}
              onHyperdrivePreparationComplete={handleHyperdrivePreparationComplete}
              onHyperdriveComplete={handleHyperdriveComplete}
            />
          </FlightDeckBoundary>
        ) : null}
        {/* star system exploration deck */}
        {SYSTEM_FAMILY.includes(sceneMode) && selectedSystem ? (
          <FlightDeckBoundary>
            <StarSystemCanvas
              system={selectedSystem}
              selectedObject={selectedObject}
              onSelectObject={handleSelectObject}
              modeRef={modeRef}
            />
          </FlightDeckBoundary>
        ) : null}
        {/* planetary deck */}
        {PLANETARY_FAMILY.includes(sceneMode) && currentPlanet && selectedSystem ? (
          <FlightDeckBoundary>
            <PlanetaryCanvas
              planet={currentPlanet}
              starColor={getStar(selectedSystem.starId)?.visualProperties.glowColor ?? "#ffd9a0"}
              mode={sceneMode}
              modeRef={modeRef}
              direction={direction}
              runId={planetaryRunId}
              skipToken={skipToken}
              surfaceView={surfaceView}
              cameraResetToken={cameraResetToken}
              onTelemetry={handlePlanetaryTelemetry}
              onApproachComplete={handleApproachPlanetComplete}
              onTouchdown={handleTouchdown}
              onAscentComplete={handleAscentComplete}
            />
          </FlightDeckBoundary>
        ) : null}
        {/* galaxy navigation map — rendered as an overlay on top of the
            current scene (the underlying flight state is preserved). */}
        {mode === "galaxy-map" ? (
          <GalaxyMap
            progress={progress}
            selectedSystemId={selectedMapSystemId}
            onSelectSystem={setSelectedMapSystemId}
            onEnterSystem={enterSystem}
            onReplayFlight={replayFlight}
            onRestartExpedition={restartExpedition}
            onCloseMap={closeGalaxyMap}
            onSelectGalaxy={selectGalaxy}
            selectedGalaxyId={selectedGalaxyId}
          />
        ) : null}
      </div>

      {/* impact flash on collision */}
      {mode === "gameover" ? (
        <motion.div
          key={`flash-${runId}-${result?.score ?? 0}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 border-2 border-magenta/70 bg-magenta/15"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        />
      ) : null}

      {/* always-visible exit + pause (except the galaxy map, which has its own header) */}
      {showTopBar ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-start justify-between p-3 sm:p-4">
          <Link
            href="/"
            className="pointer-events-auto inline-flex items-center gap-2 border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.2em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan"
            aria-label="Exit simulator and return to the I.E.A. archive"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            Exit simulator
          </Link>
          {pauseVisible ? (
            <button
              type="button"
              onClick={togglePause}
              className="pointer-events-auto inline-flex items-center gap-2 border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.2em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan"
              aria-label={mode === "paused" ? "Resume" : "Pause"}
            >
              {mode === "paused" ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
              {mode === "paused" ? "Resume" : "Pause"}
            </button>
          ) : (
            <span className="hidden font-display text-[0.52rem] tracking-[0.24em] text-dim uppercase sm:block">
              {GAME_CONFIG.missionClassification}
            </span>
          )}
          {mapAvailable ? (
            <button
              type="button"
              onClick={openGalaxyMap}
              className="pointer-events-auto inline-flex items-center gap-2 border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.2em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan"
            >
              MAP
            </button>
          ) : null}
        </div>
      ) : null}

      {/* flight HUD */}
      {(sceneMode === "flight" ||
        sceneMode === "galaxy-approach" ||
        sceneMode === "hyperdrive-preparation" ||
        sceneMode === "hyperdrive" ||
        sceneMode === "galaxy-entry" ||
        (mode === "paused" && FLIGHT_FAMILY.includes(sceneMode))) ? (
        <GameHUD
          telemetry={telemetry}
          phase={sceneMode === "flight" ? "playing" : mode === "paused" ? "paused" : "playing"}
          destination={
            sceneMode === "flight" || sceneMode === "galaxy-approach" || sceneMode === "galaxy-entry"
              ? { label: `${GALAXY.designation} · ${GALAXY.name}`, progress: approachProgress }
              : null
          }
          onOpenMap={openGalaxyMap}
        />
      ) : null}

      {/* hyperdrive preparation telemetry */}
      {sceneMode === "hyperdrive-preparation" ? (
        <HyperdrivePreparationPanel
          onSkip={() => {
            if (modeRef.current === "hyperdrive-preparation") applyMode("hyperdrive");
          }}
        />
      ) : null}
      {/* galaxy entry confirmation */}
      {sceneMode === "galaxy-entry" ? <GalaxyEntryPanel systemCount={GALAXY.starSystemIds.length} /> : null}

      {/* galaxy approach / entry captions */}
      {sceneMode === "galaxy-approach" ? (
        <div className="pointer-events-none absolute bottom-20 left-1/2 z-20 w-[min(92vw,26rem)] -translate-x-1/2 border border-line bg-void/70 px-4 py-3 text-center backdrop-blur-md">
          <p className="eyebrow justify-center">Galaxy Level 01</p>
          <p className="headline mt-1 text-lg text-ink">
            {GALAXY.designation} — {GALAXY.name}
          </p>
          <p className="mt-1 font-display text-[0.52rem] tracking-[0.18em] text-dim uppercase">
            {GALAXY.classification} · {GALAXY.starSystemIds.length} known star systems · Approach vector locked
          </p>
          <button
            type="button"
            onClick={skipCinematic}
            className="pointer-events-auto mt-3 border border-line px-4 py-2 font-display text-[0.52rem] tracking-[0.2em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan"
          >
            Skip approach
          </button>
        </div>
      ) : null}
      {sceneMode === "galaxy-entry" ? (
        <div className="pointer-events-none absolute bottom-16 left-1/2 z-20 -translate-x-1/2 text-center">
          <p className="font-display text-[0.62rem] tracking-[0.34em] text-cyan uppercase">
            Entering {GALAXY.designation}
          </p>
          <button
            type="button"
            onClick={skipCinematic}
            className="pointer-events-auto mt-3 border border-line bg-void/70 px-4 py-2 font-display text-[0.52rem] tracking-[0.2em] text-muted uppercase backdrop-blur transition-colors hover:border-cyan hover:text-cyan"
          >
            Skip entry
          </button>
        </div>
      ) : null}

      {/* touch helm (flight leg only) */}
      {sceneMode === "flight" && mode !== "paused" ? <TouchControls inputRef={inputRef} /> : null}

      {/* star-system overlay */}
      {SYSTEM_FAMILY.includes(sceneMode) && selectedSystem && mode !== "galaxy-map" ? (
        <SystemOverlay
          system={selectedSystem}
          star={getStar(selectedSystem.starId)!}
          selectedObject={selectedObject}
          progress={progress}
          onClearSelection={() => handleSelectObject(null)}
          onApproachPlanet={approachPlanet}
          onBackToMap={() => {
            setSelectedObject(null);
            openGalaxyMap();
          }}
        />
      ) : null}

      {/* planetary overlay */}
      {PLANETARY_FAMILY.includes(sceneMode) && currentPlanet && mode !== "paused" ? (
        <PlanetaryOverlay
          planet={currentPlanet}
          mode={sceneMode}
          telemetry={planetaryTelemetry}
          selectedZoneId={selectedZoneId}
          onSelectZone={setSelectedZoneId}
          onInitiateDescent={initiateDescent}
          onReturnToSystem={returnToSystem}
          onSkipSequence={() => setSkipToken((t) => t + 1)}
          onLaunchToOrbit={launchToOrbit}
          surfaceView={surfaceView}
          onToggleSurroundings={() => setSurfaceView((v) => (v === "ship" ? "surroundings" : "ship"))}
          onReturnToShip={() => {
            setSurfaceView("ship");
            setCameraResetToken((t) => t + 1);
          }}
        />
      ) : null}

      {/* travel transition */}
      {travelLabel ? <TravelOverlay label={travelLabel} /> : null}

      {/* explorer registration (first-time identity establishment) */}
      {showRegistration ? (
        <ExplorerRegistration
          initialName={explorer.state.name !== "RECRUIT" ? explorer.state.name : ""}
          onComplete={(name) => {
            explorer.registerExplorer(name);
          }}
        />
      ) : null}

      {/* briefing / pause / game-over overlays */}
      <AnimatePresence mode="wait" initial={false}>
        {(mode === "briefing" || mode === "paused" || mode === "gameover") && !showRegistration ? (
          <motion.div
            key={mode}
            className="absolute inset-0 z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <GameMenu
              phase={mode === "briefing" ? "entry" : mode}
              result={result}
              bestScore={bestScore}
              isNewBest={isNewBest}
              onStart={startFlight}
              onResume={togglePause}
              onRestart={mode === "paused" ? restartSequence : startFlight}
              hasSavedExpedition={hasSavedExpedition}
              onResumeExpedition={resumeExpedition}
              onOpenMap={openGalaxyMap}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
