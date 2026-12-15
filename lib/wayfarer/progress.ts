import { ORIGIN_UNIVERSE_ID, PLANETS, getMissionForPlanet } from "./data";
import type { MissionProgress, WayfarerProgress } from "./types";

export const WAYFARER_PROGRESS_KEY = "iea-wayfarer-expedition-v1";
export function wayfarerProgressKey(explorerId?: string): string {
  return explorerId ? `${WAYFARER_PROGRESS_KEY}:${explorerId}` : WAYFARER_PROGRESS_KEY;
}

export function emptyWayfarerProgress(): WayfarerProgress {
  return {
    version: 1,
    selectedUniverseId: null,
    currentPlanetId: null,
    unlockedPlanetIds: ["mercury"],
    completedMissionIds: [],
    discoveries: [],
    missionProgress: {},
    originCompleted: false,
  };
}

export function loadWayfarerProgress(explorerId?: string): WayfarerProgress {
  if (typeof window === "undefined") return emptyWayfarerProgress();
  try {
    const raw = window.localStorage.getItem(wayfarerProgressKey(explorerId)) ?? (explorerId ? window.localStorage.getItem(WAYFARER_PROGRESS_KEY) : null);
    if (!raw) return emptyWayfarerProgress();
    const parsed = JSON.parse(raw) as Partial<WayfarerProgress>;
    if (!parsed || parsed.version !== 1) return emptyWayfarerProgress();
    return {
      ...emptyWayfarerProgress(),
      ...parsed,
      unlockedPlanetIds: Array.isArray(parsed.unlockedPlanetIds) && parsed.unlockedPlanetIds.length > 0
        ? parsed.unlockedPlanetIds.filter((x): x is string => typeof x === "string")
        : ["mercury"],
      completedMissionIds: Array.isArray(parsed.completedMissionIds)
        ? parsed.completedMissionIds.filter((x): x is string => typeof x === "string")
        : [],
      discoveries: Array.isArray(parsed.discoveries) ? (parsed.discoveries as WayfarerProgress["discoveries"]) : [],
      missionProgress: parsed.missionProgress && typeof parsed.missionProgress === "object"
        ? (parsed.missionProgress as Record<string, MissionProgress>)
        : {},
    };
  } catch {
    return emptyWayfarerProgress();
  }
}

export function saveWayfarerProgress(p: WayfarerProgress, explorerId?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(wayfarerProgressKey(explorerId), JSON.stringify(p));
  } catch {
    // ignore
  }
}

export function isPlanetUnlocked(progress: WayfarerProgress, planetId: string): boolean {
  return progress.unlockedPlanetIds.includes(planetId);
}

export function isMissionCompleted(progress: WayfarerProgress, missionId: string): boolean {
  return progress.completedMissionIds.includes(missionId);
}

export function completeMission(progress: WayfarerProgress, missionId: string): WayfarerProgress {
  const mission = getMissionForPlanetByMissionId(missionId);
  const next: WayfarerProgress = {
    ...progress,
    completedMissionIds: progress.completedMissionIds.includes(missionId)
      ? progress.completedMissionIds
      : [...progress.completedMissionIds, missionId],
    missionProgress: {
      ...progress.missionProgress,
      [missionId]: {
        ...(progress.missionProgress[missionId] ?? { missionId, objectiveStatus: {}, collected: false }),
        missionId,
        status: "COMPLETED",
        collected: true,
        completedAt: progress.missionProgress[missionId]?.completedAt ?? new Date().toISOString(),
      },
    },
  };
  // Unlock next planet if mission defines it
  if (mission?.rewards.unlockPlanetId && !next.unlockedPlanetIds.includes(mission.rewards.unlockPlanetId)) {
    next.unlockedPlanetIds = [...next.unlockedPlanetIds, mission.rewards.unlockPlanetId];
  }
  // Origin completion: all required campaign missions complete (only EXP-001 is actually playable now,
  // but we do NOT auto-complete others; originCompleted becomes true only when all defined missions
  // that are actually completable are done - for now only EXP-001 exists as playable; keep rule explicit).
  const allPlayableDone = ["EXP-001"].every((id) => next.completedMissionIds.includes(id));
  // NOTE: We only mark originCompleted when the full campaign is complete. Since only EXP-001 is
  // implemented, originCompleted stays false until future missions are implemented+completed.
  // This avoids fabricating completion.
  void allPlayableDone;
  return next;
}

function getMissionForPlanetByMissionId(missionId: string) {
  return PLANETS.flatMap((p) => {
    const m = getMissionForPlanet(p.id);
    return m ? [m] : [];
  }).find((m) => m.id === missionId);
}

export function recordDiscovery(progress: WayfarerProgress, record: WayfarerProgress["discoveries"][number]): WayfarerProgress {
  if (progress.discoveries.some((d) => d.id === record.id)) return progress;
  return { ...progress, discoveries: [...progress.discoveries, record] };
}

export function canAccessUniverse(_universeId: string): boolean {
  // Only The Origin is playable in this build.
  return _universeId === ORIGIN_UNIVERSE_ID;
}
