import { GAME_CONFIG } from "./game-config";

/** Score accrues with distance plus a flat bonus per near miss. */
export function scoreFor(distanceUnits: number, nearMisses: number): number {
  return Math.floor(distanceUnits * 2) + nearMisses * GAME_CONFIG.nearMissBonus;
}

export function metresFor(distanceUnits: number): number {
  return Math.floor(distanceUnits * GAME_CONFIG.metresPerUnit);
}

export function formatMetres(metres: number): string {
  return metres.toLocaleString("en-GB");
}

export function formatScore(score: number): string {
  return score.toLocaleString("en-GB");
}

/** Best score is stored locally only — never on a server. */
export function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(GAME_CONFIG.bestScoreKey);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function writeBestScore(score: number): void {
  try {
    window.localStorage.setItem(GAME_CONFIG.bestScoreKey, String(score));
  } catch {
    /* Storage may be unavailable (private mode); the run still counts locally. */
  }
}
