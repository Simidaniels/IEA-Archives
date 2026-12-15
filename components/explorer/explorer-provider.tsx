"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { discoveries as discoveryData } from "@/lib/data/discoveries";

const STORAGE_KEY = "iea-explorer-v1"; // active explorer session
const REGISTRY_KEY = "iea-explorers-registry-v1";

export interface ExplorerAccessKey {
  keyId: string;
  code: string;
  signature: string;
  issuedAt: string;
  source: "alien-contact-mercury";
}

export interface ExplorerMissionState {
  firstContactComplete: boolean;
  alienEncountered: boolean;
  accessKeyIssued: boolean;
  omniverseAccessVerified: boolean;
  omniverseEntered: boolean;
}

export interface ExplorerState {
  explorerId: string;
  /** Login username (normalized). */
  username: string;
  /** Display name; editable by the explorer. */
  name: string;
  designation: string;
  clearance: string;
  visited: string[];
  discoveries: string[];
  chapters: Record<string, string>;
  scans: string[];
  evidence: string[];
  registered: boolean;
  registeredAt?: string;
  missionState?: ExplorerMissionState;
  omniverseAccessKey?: ExplorerAccessKey;
}

interface ExplorerRecord {
  explorerId: string;
  username: string; // normalized key
  displayName: string;
  designation: string;
  clearance: string;
  visited: string[];
  discoveries: string[];
  chapters: Record<string, string>;
  scans: string[];
  evidence: string[];
  registered: boolean;
  registeredAt?: string;
  missionState?: ExplorerMissionState;
  omniverseAccessKey?: ExplorerAccessKey;
}

interface Registry {
  explorers: Record<string, ExplorerRecord>;
  activeUsername?: string;
}

const DEFAULT_EXPLORER_ID = "IEA-EXP-0000";

const EMPTY: ExplorerState = {
  explorerId: DEFAULT_EXPLORER_ID,
  username: "",
  name: "RECRUIT",
  designation: "RECRUIT",
  clearance: "TIER 1",
  visited: [],
  discoveries: [],
  chapters: {},
  scans: [],
  evidence: [],
  registered: false,
};

interface ExplorerContextValue {
  state: ExplorerState;
  hydrated: boolean;
  unlock: (id: string) => void;
  markChapter: (chapterId: string, choiceId: string) => void;
  recordScan: (regionId: string, resultId: string) => void;
  readEvidence: (evidenceId: string) => void;
  updateName: (name: string) => void;
  /** Back-compat: register by name only (creates/uses active). */
  registerExplorer: (name: string) => void;
  registerNewExplorer: (username: string) => { ok: true } | { ok: false; error: string };
  loginExplorer: (username: string) => { ok: true } | { ok: false; error: string };
  logoutExplorer: () => void;
  reset: () => void;
  hasDiscovery: (id: string) => boolean;
  chapterChoice: (chapterId: string) => string | undefined;
  hasScanned: (regionId: string) => boolean;
  hasReadEvidence: (id: string) => boolean;
  issueOmniverseAccessKey: () => Promise<ExplorerAccessKey | null>;
  markOmniverseAccessVerified: () => void;
  setMissionState: (patch: Partial<ExplorerMissionState>) => void;
}

const ExplorerContext = createContext<ExplorerContextValue | null>(null);

function normalizeUsername(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function validateUsername(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 3) return "Username must be at least 3 characters.";
  if (trimmed.length > 24) return "Username must be 24 characters or fewer.";
  if (!/^[A-Za-z0-9 _-]+$/.test(trimmed)) return "Use letters, numbers, spaces, _ or - only.";
  return null;
}

function generateDesignation(): string {
  const alphabet = "0123456789ABCDEF";
  let code = "";
  for (let i = 0; i < 4; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `RECRUIT-${code}`;
}

function generateExplorerId(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `IEA-EXP-${n}`;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function toState(r: ExplorerRecord): ExplorerState {
  return {
    explorerId: r.explorerId,
    username: r.username,
    name: r.displayName,
    designation: r.designation,
    clearance: r.clearance,
    visited: r.visited,
    discoveries: r.discoveries,
    chapters: r.chapters,
    scans: r.scans,
    evidence: r.evidence,
    registered: r.registered,
    registeredAt: r.registeredAt,
    missionState: r.missionState,
    omniverseAccessKey: r.omniverseAccessKey,
  };
}

function fromState(s: ExplorerState): ExplorerRecord {
  return {
    explorerId: s.explorerId,
    username: s.username,
    displayName: s.name,
    designation: s.designation,
    clearance: s.clearance,
    visited: s.visited,
    discoveries: s.discoveries,
    chapters: s.chapters,
    scans: s.scans,
    evidence: s.evidence,
    registered: s.registered,
    registeredAt: s.registeredAt,
    missionState: s.missionState,
    omniverseAccessKey: s.omniverseAccessKey,
  };
}

function loadRegistry(): Registry {
  try {
    const raw = window.localStorage.getItem(REGISTRY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Registry;
      if (parsed && typeof parsed === "object" && parsed.explorers) return parsed;
    }
  } catch { /* ignore */ }
  // migrate legacy single-profile
  try {
    const legacyRaw = window.localStorage.getItem(STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<ExplorerState>;
      if (legacy && legacy.registered && typeof legacy.name === "string") {
        const uname = normalizeUsername(legacy.name) || "explorer";
        const rec: ExplorerRecord = {
          explorerId: typeof legacy.explorerId === "string" ? legacy.explorerId : generateExplorerId(),
          username: uname,
          displayName: legacy.name,
          designation: typeof legacy.designation === "string" ? legacy.designation : generateDesignation(),
          clearance: typeof legacy.clearance === "string" ? legacy.clearance : "TIER 1",
          visited: isStringArray(legacy.visited) ? legacy.visited : [],
          discoveries: isStringArray(legacy.discoveries) ? legacy.discoveries : [],
          chapters: legacy.chapters && typeof legacy.chapters === "object" ? (legacy.chapters as Record<string,string>) : {},
          scans: isStringArray(legacy.scans) ? legacy.scans : [],
          evidence: isStringArray(legacy.evidence) ? legacy.evidence : [],
          registered: true,
          registeredAt: typeof legacy.registeredAt === "string" ? legacy.registeredAt : undefined,
          missionState: (legacy as Partial<ExplorerRecord>).missionState,
          omniverseAccessKey: (legacy as Partial<ExplorerRecord>).omniverseAccessKey,
        };
        return { explorers: { [uname]: rec }, activeUsername: uname };
      }
    }
  } catch { /* ignore */ }
  return { explorers: {} };
}

function saveRegistry(reg: Registry) {
  window.localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg));
}

export function ExplorerProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<ExplorerState>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [notices, setNotices] = useState<string[]>([]);
  const seen = useRef<Set<string>>(new Set());
  const registryRef = useRef<Registry>({ explorers: {} });
  const stateRef = useRef<ExplorerState>(EMPTY);
  const issuePromiseRef = useRef<Promise<ExplorerAccessKey | null> | null>(null);
  useEffect(() => { stateRef.current = state; }, [state]);

  useEffect(() => {
    const reg = loadRegistry();
    registryRef.current = reg;
    const active = reg.activeUsername ? reg.explorers[reg.activeUsername] : undefined;
    const initial: ExplorerState = active ? toState(active) : { ...EMPTY, designation: generateDesignation() };
    seen.current = new Set(initial.discoveries);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(initial);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    // persist active explorer to registry
    if (state.registered && state.username) {
      registryRef.current.explorers[state.username] = fromState(state);
      registryRef.current.activeUsername = state.username;
      saveRegistry(registryRef.current);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      // not registered yet; keep session only
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const route = pathname.split("?")[0] ?? pathname;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((prev) => {
      const visited = prev.visited.includes(route) ? prev.visited : [...prev.visited, route];
      const unlocked = discoveryData
        .filter((discovery) => discovery.condition.type === "visit" && visited.includes(discovery.condition.target))
        .map((discovery) => discovery.id);
      const discoveries = unlocked.length > 0 ? Array.from(new Set([...prev.discoveries, ...unlocked])) : prev.discoveries;
      if (visited === prev.visited && discoveries === prev.discoveries) return prev;
      return { ...prev, visited, discoveries };
    });
  }, [pathname, hydrated]);

  const unlock = useCallback((id: string) => {
    setState((prev) => (prev.discoveries.includes(id) ? prev : { ...prev, discoveries: [...prev.discoveries, id] }));
  }, []);

  const markChapter = useCallback((chapterId: string, choiceId: string) => {
    setState((prev) => ({ ...prev, chapters: { ...prev.chapters, [chapterId]: choiceId } }));
  }, []);

  const recordScan = useCallback((regionId: string, resultId: string) => {
    const entry = `${regionId}:${resultId}`;
    setState((prev) => (prev.scans.includes(entry) ? prev : { ...prev, scans: [...prev.scans, entry] }));
  }, []);

  const readEvidence = useCallback((evidenceId: string) => {
    setState((prev) => (prev.evidence.includes(evidenceId) ? prev : { ...prev, evidence: [...prev.evidence, evidenceId] }));
  }, []);

  const updateName = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 32);
    if (!trimmed) return;
    setState((prev) => (prev.name === trimmed ? prev : { ...prev, name: trimmed }));
  }, []);

  const registerExplorer = useCallback((name: string) => {
    const trimmed = name.trim().slice(0, 32);
    if (!trimmed) return;
    setState((prev) => {
      const username = prev.username || normalizeUsername(trimmed);
      const explorerId = prev.explorerId && prev.explorerId !== DEFAULT_EXPLORER_ID ? prev.explorerId : generateExplorerId();
      return { ...prev, explorerId, username, name: trimmed, registered: true, registeredAt: prev.registeredAt ?? new Date().toISOString(), clearance: prev.clearance === "TIER 1" ? "TIER 1 Â· CLEARED" : prev.clearance };
    });
  }, []);

  const registerNewExplorer = useCallback((usernameInput: string) => {
    const err = validateUsername(usernameInput);
    if (err) return { ok: false as const, error: err };
    const key = normalizeUsername(usernameInput);
    const reg = registryRef.current;
    if (reg.explorers[key]) return { ok: false as const, error: "That username is already registered. Use RETURNING EXPLORER to log in." };
    const rec: ExplorerRecord = {
      explorerId: generateExplorerId(),
      username: key,
      displayName: usernameInput.trim(),
      designation: generateDesignation(),
      clearance: "TIER 1 Â· CLEARED",
      visited: [],
      discoveries: [],
      chapters: {},
      scans: [],
      evidence: [],
      registered: true,
      registeredAt: new Date().toISOString(),
    };
    reg.explorers[key] = rec;
    reg.activeUsername = key;
    registryRef.current = reg;
    saveRegistry(reg);
    setState(toState(rec));
    seen.current = new Set(rec.discoveries);
    return { ok: true as const };
  }, []);

  const loginExplorer = useCallback((usernameInput: string) => {
    const key = normalizeUsername(usernameInput);
    if (!key) return { ok: false as const, error: "Enter your username." };
    const reg = registryRef.current;
    const rec = reg.explorers[key];
    if (!rec) return { ok: false as const, error: "No explorer profile found for that username." };
    reg.activeUsername = key;
    registryRef.current = reg;
    saveRegistry(reg);
    setState(toState(rec));
    seen.current = new Set(rec.discoveries);
    return { ok: true as const };
  }, []);

  const logoutExplorer = useCallback(() => {
    registryRef.current.activeUsername = undefined;
    saveRegistry(registryRef.current);
    setState({ ...EMPTY, designation: generateDesignation() });
    seen.current = new Set();
  }, []);

  const reset = useCallback(() => {
    const reg = registryRef.current;
    if (state.username && reg.explorers[state.username]) {
      delete reg.explorers[state.username];
      reg.activeUsername = undefined;
      saveRegistry(reg);
    }
    setState({ ...EMPTY, designation: generateDesignation() });
    seen.current = new Set();
  }, [state.username]);

  const setMissionState = useCallback((patch: Partial<ExplorerMissionState>) => {
    setState((current) => {
      const nextMission: ExplorerMissionState = {
        firstContactComplete: false,
        alienEncountered: false,
        accessKeyIssued: false,
        omniverseAccessVerified: false,
        omniverseEntered: false,
        ...(current.missionState ?? {}),
        ...patch,
      };
      return { ...current, missionState: nextMission };
    });
  }, []);

  const issueOmniverseAccessKey = useCallback(async (): Promise<ExplorerAccessKey | null> => {
    const current = stateRef.current;
    if (!current.registered || !current.username) return null;
    if (current.omniverseAccessKey?.code) {
      setMissionState({ firstContactComplete: true, alienEncountered: true, accessKeyIssued: true });
      return current.omniverseAccessKey;
    }
    // Deduplicate concurrent issuance so all callers receive the same canonical key.
    if (issuePromiseRef.current) return issuePromiseRef.current;

    const promise = (async (): Promise<ExplorerAccessKey | null> => {
      try {
        const latest = stateRef.current;
        if (latest.omniverseAccessKey?.code) return latest.omniverseAccessKey;

        const res = await fetch("/api/omniverse-access/issue", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ explorerId: latest.explorerId, username: latest.username }),
        });
        const data = (await res.json()) as { ok?: boolean; key?: ExplorerAccessKey };
        if (!res.ok || !data.ok || !data.key?.code || !data.key.keyId || !data.key.signature || !data.key.issuedAt) {
          throw new Error("issue failed");
        }
        const issued: ExplorerAccessKey = {
          keyId: String(data.key.keyId),
          code: String(data.key.code).trim().toUpperCase(),
          signature: String(data.key.signature),
          issuedAt: String(data.key.issuedAt),
          source: "alien-contact-mercury",
        };

        // If a key was stored while the request was in flight, keep the stored (canonical) key.
        const already = stateRef.current.omniverseAccessKey;
        if (already?.code) return already;

        const nextMission: ExplorerMissionState = {
          firstContactComplete: true,
          alienEncountered: true,
          accessKeyIssued: true,
          omniverseAccessVerified: stateRef.current.missionState?.omniverseAccessVerified ?? false,
          omniverseEntered: stateRef.current.missionState?.omniverseEntered ?? false,
        };
        const nextState: ExplorerState = { ...stateRef.current, omniverseAccessKey: issued, missionState: nextMission };
        stateRef.current = nextState;
        setState(nextState);
        return issued;
      } catch {
        return null;
      } finally {
        issuePromiseRef.current = null;
      }
    })();

    issuePromiseRef.current = promise;
    return promise;
  }, [setMissionState]);

  const markOmniverseAccessVerified = useCallback(() => {
    setMissionState({ omniverseAccessVerified: true, omniverseEntered: true });
  }, [setMissionState]);

  useEffect(() => {
    if (!hydrated) return;
    const fresh = state.discoveries.filter((id) => !seen.current.has(id));
    if (fresh.length === 0) return;
    for (const id of fresh) seen.current.add(id);
    setNotices((current) => [...current, ...fresh]);
  }, [state.discoveries, hydrated]);

  useEffect(() => {
    if (notices.length === 0) return;
    const timer = window.setTimeout(() => setNotices((current) => current.slice(1)), 5200);
    return () => window.clearTimeout(timer);
  }, [notices]);

  const value = useMemo<ExplorerContextValue>(
    () => ({
      state,
      hydrated,
      unlock,
      markChapter,
      recordScan,
      readEvidence,
      updateName,
      registerExplorer,
      registerNewExplorer,
      loginExplorer,
      logoutExplorer,
      reset,
      hasDiscovery: (id) => state.discoveries.includes(id),
      chapterChoice: (id) => state.chapters[id],
      hasScanned: (regionId) => state.scans.some((scan) => scan.startsWith(regionId)),
      hasReadEvidence: (id) => state.evidence.includes(id),
      issueOmniverseAccessKey,
      markOmniverseAccessVerified,
      setMissionState,
    }),
    [state, hydrated, unlock, markChapter, recordScan, readEvidence, updateName, registerExplorer, registerNewExplorer, loginExplorer, logoutExplorer, reset, issueOmniverseAccessKey, markOmniverseAccessVerified, setMissionState],
  );

  return (
    <ExplorerContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[90] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6">
        <AnimatePresence>
          {notices.map((id) => {
            const discovery = discoveryData.find((item) => item.id === id);
            if (!discovery) return null;
            return (
              <motion.div key={id} initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} className="pointer-events-auto flex w-full max-w-sm items-start gap-3 border border-cyan/40 bg-abyss/95 p-4 shadow-[0_0_40px_rgba(77,232,255,0.15)] backdrop-blur">
                <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cyan" />
                <div className="min-w-0">
                  <p className="font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">Discovery logged</p>
                  <p className="mt-1 text-sm text-ink">{discovery.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{discovery.clue}</p>
                </div>
                <button type="button" aria-label="Dismiss discovery notice" onClick={() => setNotices((current) => current.filter((item) => item !== id))} className="ml-auto text-dim transition-colors hover:text-ink">
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ExplorerContext.Provider>
  );
}

export function useExplorer(): ExplorerContextValue {
  const context = useContext(ExplorerContext);
  if (!context) throw new Error("useExplorer must be used within ExplorerProvider");
  return context;
}











