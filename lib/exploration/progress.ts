import type { ExplorationProgress } from "./types";

/**
 * Local expedition persistence. Stored entirely in this browser's
 * localStorage under a versioned key — never sent to a server, no account
 * is involved. Clearing site data or "Restart expedition" resets it.
 */
export const EXPEDITION_STORAGE_KEY = "iea-wayfarer-expedition-v1";

export function emptyProgress(): ExplorationProgress {
  return {
    version: 1,
    visitedSystemIds: [],
    visitedPlanetIds: [],
    landedPlanetIds: [],
    landings: [],
    currentGalaxyId: null,
    currentSystemId: null,
    currentPlanetId: null,
    score: 0,
  };
}

export function loadProgress(): ExplorationProgress {
  try {
    const raw = window.localStorage.getItem(EXPEDITION_STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw) as Partial<ExplorationProgress>;
    if (parsed.version !== 1 || !Array.isArray(parsed.visitedSystemIds)) return emptyProgress();
    return {
      version: 1,
      visitedSystemIds: parsed.visitedSystemIds.filter((v): v is string => typeof v === "string"),
      visitedPlanetIds: Array.isArray(parsed.visitedPlanetIds) ? parsed.visitedPlanetIds : [],
      landedPlanetIds: Array.isArray(parsed.landedPlanetIds) ? parsed.landedPlanetIds : [],
      landings: Array.isArray(parsed.landings) ? parsed.landings : [],
      currentGalaxyId: parsed.currentGalaxyId ?? null,
      currentSystemId: parsed.currentSystemId ?? null,
      currentPlanetId: parsed.currentPlanetId ?? null,
      score: typeof parsed.score === "number" ? parsed.score : 0,
    };
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: ExplorationProgress): void {
  try {
    window.localStorage.setItem(EXPEDITION_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* Private mode / quota: progress simply lives in memory for the session. */
  }
}

export function clearStoredProgress(): void {
  try {
    window.localStorage.removeItem(EXPEDITION_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function addUnique(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

/** Returns a new progress object with a system marked visited. */
export function markSystemVisited(progress: ExplorationProgress, systemId: string, galaxyId: string): ExplorationProgress {
  return {
    ...progress,
    visitedSystemIds: addUnique(progress.visitedSystemIds, systemId),
    currentGalaxyId: galaxyId,
    currentSystemId: systemId,
  };
}

export function markPlanetVisited(
  progress: ExplorationProgress,
  systemId: string,
  planetId: string,
): ExplorationProgress {
  return {
    ...progress,
    visitedPlanetIds: addUnique(progress.visitedPlanetIds, planetId),
    currentSystemId: systemId,
    currentPlanetId: planetId,
  };
}

export function markLanded(
  progress: ExplorationProgress,
  planetId: string,
  zoneId: string,
  extraScore: number,
): ExplorationProgress {
  return {
    ...progress,
    landedPlanetIds: addUnique(progress.landedPlanetIds, planetId),
    visitedPlanetIds: addUnique(progress.visitedPlanetIds, planetId),
    landings: [...progress.landings, { planetId, zoneId, at: new Date().toISOString() }],
    currentPlanetId: planetId,
    score: progress.score + extraScore,
  };
}

export function expeditionCompletion(progress: ExplorationProgress, totalPlanets: number): number {
  if (totalPlanets <= 0) return 0;
  return Math.round((progress.landedPlanetIds.length / totalPlanets) * 100);
}
