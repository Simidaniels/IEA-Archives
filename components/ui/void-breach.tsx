"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight, KeyRound, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useExplorer } from "@/components/explorer/explorer-provider";

const WayfarerScene = dynamic(() => import("./wayfarer-scene"), { ssr: false, loading: () => null });

function supportsWebgl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const STAGE_NAMES = ["Departure from the Multiverse","Hyperdrive activation","Leaving the Multiverse","Wormhole approach","Wormhole traversal","Dimensional instability","Dimensional collapse","The message","Omniverse arrival"] as const;
const STAGE_TIMES = [0, 4500, 9500, 14000, 18500, 23500, 27500, 30500, 34500] as const;
const NAVIGATE_MS = 38000;
const REDUCED_STAGE_TIMES = [0, 0, 0, 0, 0, 0, 0, 1500, 3500] as const;
const REDUCED_NAVIGATE_MS = 6500;
const RING_DURATIONS = [[36,24,18,12],[16,11,8,5],[9,7,5,3.5],[5,3.8,2.8,2],[3.5,2.6,2,1.4],[1.6,1.2,0.85,0.6],[0.9,0.7,0.5,0.35],[60,50,40,30],[26,18,14,10]] as const;
const RINGS = [
  { size: "min(92vw, 92svh)", className: "border-cyan/30" },
  { size: "min(66vw, 66svh)", className: "border-violet/35" },
  { size: "min(42vw, 42svh)", className: "border-magenta/30", dashed: true },
  { size: "min(22vw, 22svh)", className: "border-cyan/45" },
] as const;
const FRACTURES = [0, 32, 68, 112, 156, 204, 248, 292] as const;
const TELEMETRY: Record<number, readonly string[]> = {
  0: ["WAYFARER ONLINE", "DEPARTING MULTIVERSE ARCHIVE", "COURSE: UNKNOWN BOUNDARY"],
  1: ["HYPERDRIVE: ENGAGED", "VELOCITY: BEYOND LOCAL SPACETIME", "DESTINATION: NOT MAPPED"],
  2: ["MULTIVERSE PERIMETER: BEHIND", "REALITY INDEX: DRIFTING", "STABILISERS: NOMINAL"],
  3: ["WORMHOLE DETECTED", "GRAVITATIONAL SHEAR: RISING", "HOLD COURSE"],
  4: ["INSIDE WORMHOLE", "SPACETIME: NON-LINEAR", "EXTERNAL REFERENCE: NONE"],
  5: ["WARNING: DIMENSIONAL INSTABILITY", "HULL INTEGRITY: COMPROMISED", "NAVIGATION: FAILING"],
  6: ["DIMENSIONAL CRASH", "COORDINATES: LOST", "ALL SYSTEMS: UNKNOWN"],
  8: ["LOCATION: UNDEFINED", "DIMENSION: UNRECOGNISED", "STATUS: ARRIVED"],
};
const WARNINGS = ["WARNING: DIMENSIONAL STABILITY DECLINING","WARNING: MULTIVERSAL COORDINATES FAILING","WARNING: UNKNOWN DIMENSIONAL PRESSURE","WARNING: REALITY STRUCTURE UNSTABLE"] as const;
const GLITCH_LINES = ["INITIATING DIMENSIONAL CONNECTION...","UNKNOWN SIGNAL DETECTED","REALITY ANCHOR UNSTABLE","UNREGISTERED DIMENSIONAL SIGNATURE","DIMENSIONAL ACCESS REQUIRES AUTHORISATION","PRESENT OMNIVERSE ACCESS KEY"] as const;
const DARK_OPACITY = [0.45, 0.55, 0.7, 0.82, 0.9, 0.94, 0.98, 1, 0.72] as const;
const RING_OPACITY = [0.9, 0.95, 1, 1, 1, 0.95, 0.35, 0, 0.85] as const;

function stageTransform(stage: number): string {
  switch (stage) {
    case 0: return "scale(0.8) rotate(0deg)";
    case 1: return "scale(0.92) rotate(2deg)";
    case 2: return "scale(1.05) rotate(-1deg)";
    case 3: return "scale(1.15) rotate(1deg)";
    case 4: return "scale(1.7) rotate(-2deg)";
    case 5: return "scale(1.9) rotate(3deg) skewX(-3deg)";
    case 6: return "scale(2.6) rotate(2deg)";
    case 7: return "scale(0.8) rotate(0deg)";
    default: return "scale(0.95) rotate(1deg)";
  }
}

type GatePhase = "idle" | "glitch" | "terminal" | "unlock" | "transit";

function GlitchFx({ intensity = 1, reduced = false }: { intensity?: number; reduced?: boolean }) {
  if (reduced) return <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_45%,rgba(139,92,246,0.16),transparent_70%),linear-gradient(180deg,#020208_0%,#000_100%)]" />;
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_45%_at_50%_40%,rgba(20,255,255,0.08),transparent_55%),radial-gradient(ellipse_40%_35%_at_60%_60%,rgba(255,0,170,0.08),transparent_60%),linear-gradient(180deg,#02030a_0%,#000_100%)]" />
      <div className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 1px, transparent 1px, transparent 4px)" }} />
      <div className="absolute inset-0 mix-blend-screen opacity-30" style={{ backgroundImage: "linear-gradient(90deg, rgba(255,0,120,0.12), transparent 20%, transparent 80%, rgba(0,240,255,0.12))" }} />
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="absolute left-[-10%] h-[2px] w-[120%] bg-gradient-to-r from-transparent via-cyan/70 to-transparent" style={{ top: `${8 + i * 11}%`, opacity: 0.12 + (i % 3) * 0.08, transform: `translateX(${(i % 2 ? 1 : -1) * 12 * intensity}px)`, filter: "blur(0.5px)" }} />
      ))}
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={`b${i}`} className="absolute inset-x-0 bg-cyan/10 mix-blend-screen" style={{ top: `${15 + i * 17}%`, height: `${6 + i * 2}px`, transform: `translateX(${(i % 2 ? -1 : 1) * 28 * intensity}px) skewX(${i % 2 ? -8 : 8}deg)`, opacity: 0.08 + intensity * 0.08 }} />
      ))}
      <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_50%_50%,rgba(77,232,255,0.08),transparent_45%)]" />
      <div className="absolute left-0 top-0 h-full w-full" style={{ boxShadow: "inset 0 0 140px rgba(0,0,0,0.95)" }} />
    </div>
  );
}

export function VoidBreachButton() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const explorer = useExplorer();
  const [gate, setGate] = useState<GatePhase>("idle");
  const [glitchStep, setGlitchStep] = useState(0);
  const [keyInput, setKeyInput] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);

  const [active, setActive] = useState(false);
  const [stage, setStage] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const navigated = useRef(false);
  const activeRef = useRef(false);

  useEffect(() => {
    const pending = timers.current;
    return () => { pending.forEach((timer) => clearTimeout(timer)); document.body.style.overflow = ""; };
  }, []);

  useEffect(() => {
    if (!active && gate === "idle") return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [active, gate]);



  const clearTimers = () => { timers.current.forEach((timer) => clearTimeout(timer)); timers.current = []; };
  const navigate = () => {
    if (navigated.current) return;
    navigated.current = true; clearTimers();
    router.push("/omniverse?entry=1"); activeRef.current = false; setActive(false); setGate("idle");
  };

  const beginBreach = () => {
    if (activeRef.current) return;
    activeRef.current = true; navigated.current = false; setStage(0); setActive(true); setGate("transit");
    timers.current.push(setTimeout(() => setStage(1), 1800));
    timers.current.push(setTimeout(() => setStage(2), 4200));
    timers.current.push(setTimeout(() => setStage(3), 7600));
    timers.current.push(setTimeout(() => setStage(4), 10500));
    timers.current.push(setTimeout(() => setStage(5), 12500));
    timers.current.push(setTimeout(navigate, reduced ? 7000 : 15000));
    timers.current.push(setTimeout(navigate, (reduced ? 7000 : 15000) + 1500));
  };

  const sessionStorageKey = () => `iea-omni-gate-session:${explorer.state.explorerId || "anon"}`;

  const loadStoredSession = () => {
    try { return window.localStorage.getItem(sessionStorageKey()); } catch { return null; }
  };
  const storeSession = (token: string | null) => {
    try { if (!token) window.localStorage.removeItem(sessionStorageKey()); else window.localStorage.setItem(sessionStorageKey(), token); } catch {}
  };

  const startSession = async (forceNew = false) => {
    if (!forceNew) {
      const existing = loadStoredSession();
      if (existing) {
        setSessionToken(existing);
        // decode attempts/locked for UI only; server remains authority
        try {
          const raw = existing.split(".")[0] || ""; const payload = JSON.parse(atob(raw.replace(/-/g, "+").replace(/_/g, "/")));
          setAttempts(Number(payload.attempts || 0));
          setLocked(!!payload.locked || Number(payload.attempts || 0) >= 3);
        } catch {}
        return existing;
      }
    }
    const res = await fetch("/api/omniverse-access/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ explorerId: explorer.state.explorerId, username: explorer.state.username }) });
    const data = await res.json().catch(() => ({} as { token?: string }));
    if (res.ok && data?.token) {
      setSessionToken(data.token); storeSession(data.token); setAttempts(0); setLocked(false); return data.token as string;
    }
    return null;
  };

  const beginGate = async () => {
    if (gate !== "idle" || active) return;
    setKeyInput(""); setVerifyError(null); setGlitchStep(0); setLocked(false); setAttempts(0);
    await startSession(false);
    setGate("glitch");
  };

  useEffect(() => {
    if (gate !== "glitch") return;
    const steps = [0, 650, 1300, 2000, 2800, 3600];
    const ids = steps.map((ms, i) => setTimeout(() => setGlitchStep(i), ms));
    ids.push(setTimeout(() => setGate("terminal"), 4600));
    return () => ids.forEach(clearTimeout);
  }, [gate]);

  const submitKey = async () => {
    setVerifyError(null);
    if (locked) { setVerifyError("EMERGENCY: ACCESS TERMINATED. DIMENSIONAL GATEWAY LOCKDOWN INITIATED."); return; }
    const entered = keyInput.trim().toUpperCase();
    if (!entered) { setVerifyError("Enter the access key recovered during the first-contact mission."); return; }
    const owned = explorer.state.omniverseAccessKey;
    const hasMission = !!explorer.state.missionState?.accessKeyIssued;
    if (!explorer.state.registered) { setVerifyError("NO EXPLORER PROFILE DETECTED. Register and complete the discovery mission in THE WAYFARER."); return; }
    if (!owned || !hasMission) { setVerifyError("NO ACCESS KEY REGISTERED. RETURN TO THE MULTIVERSE AND COMPLETE THE DISCOVERY MISSION."); return; }
    let token = sessionToken || loadStoredSession();
    if (!token) token = await startSession(true);
    if (!token) { setVerifyError("ACCESS SESSION UNAVAILABLE. Restart access and try again."); return; }
    setVerifying(true);
    try {
      const res = await fetch("/api/omniverse-access/verify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ explorerId: explorer.state.explorerId, username: explorer.state.username, keyId: owned.keyId, code: entered, issuedAt: owned.issuedAt, signature: owned.signature, sessionToken: token }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; attempts?: number; locked?: boolean; sessionToken?: string; reason?: string };
      if (data.sessionToken) { setSessionToken(data.sessionToken); storeSession(data.sessionToken); }
      if (typeof data.attempts === "number") setAttempts(data.attempts);
      if (data.locked) setLocked(true);

      if (!res.ok || !data.ok) {
        if (data.reason === "session") {
          // Session is invalid/stale (not a wrong key). Clear it so next attempt starts fresh.
          storeSession(null);
          setSessionToken(null);
          setVerifyError("ACCESS SESSION EXPIRED. Restart access and try again.");
          return;
        }
        if (data.reason === "error") {
          // Internal verification failure - do not treat as an incorrect credential.
          setVerifyError("VERIFICATION FAILED. SIGNAL UNSTABLE. TRY AGAIN.");
          return;
        }
        const a = typeof data.attempts === "number" ? data.attempts : attempts;
        if (data.locked || a >= 3) {
          setLocked(true);
          setVerifyError("EMERGENCY: ACCESS TERMINATED\nMULTIVERSE INTEGRITY AT RISK\nDIMENSIONAL GATEWAY LOCKDOWN INITIATED");
        } else if (a === 2) {
          setVerifyError("CRITICAL WARNING\nUNKNOWN SIGNATURE DETECTED\nDIMENSIONAL BOUNDARY COLLAPSE IMMINENT");
        } else {
          setVerifyError("WARNING: DIMENSIONAL SIGNATURE MISMATCH\nMULTIVERSE STABILITY COMPROMISED");
        }
        return;
      }
      explorer.markOmniverseAccessVerified();
      setGate("unlock");
      setTimeout(() => beginBreach(), 2200);
    } catch {
      setVerifyError("VERIFICATION FAILED. SIGNAL UNSTABLE. TRY AGAIN.");
    } finally {
      setVerifying(false);
    }
  };

  const closeGate = () => { if (gate === "transit") return; clearTimers(); activeRef.current = false; setActive(false); setGate("idle"); setGlitchStep(0); setVerifyError(null); setVerifying(false); };

  const showGateOverlay = gate === "glitch" || gate === "terminal" || gate === "unlock";

  return (
    <>
      <button type="button" onClick={beginGate} disabled={active || gate !== "idle"} aria-label="Enter the Omniverse — begin access sequence" className="group inline-flex items-center justify-center gap-3 border border-line-strong px-6 py-3.5 font-display text-[0.68rem] tracking-[0.22em] uppercase text-ink transition-all hover:border-violet hover:text-violet disabled:cursor-wait disabled:opacity-60">
        ENTER THE OMNIVERSE
        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </button>

      {showGateOverlay ? createPortal(
        <div role="dialog" aria-modal="true" aria-label="Omniverse access sequence" className="fixed inset-0 z-[200] overflow-hidden bg-black text-ink">
          <GlitchFx intensity={gate === "glitch" ? 1.2 : locked ? 1.4 : attempts >= 2 ? 1.0 : attempts === 1 ? 0.7 : 0.45} reduced={!!reduced} />
          {(attempts >= 1 || locked) ? <div aria-hidden="true" className={cn("absolute inset-0", locked ? "bg-red-950/35" : attempts >= 2 ? "bg-red-950/20" : "bg-amber-950/10")} /> : null}
          {!reduced ? <div aria-hidden="true" className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"120\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.9\" numOctaves=\"2\" stitchTiles=\"stitch\"/></filter><rect width=\"120\" height=\"120\" filter=\"url(%23n)\" opacity=\"0.35\"/></svg>')" }} /> : null}
          {gate === "glitch" ? (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="relative max-w-3xl text-center">
                <div aria-hidden="true" className="absolute -inset-x-10 top-1/2 h-24 -translate-y-1/2 bg-cyan/5 blur-2xl" />
                <p className="font-mono text-[0.65rem] tracking-[0.4em] text-cyan/80 uppercase">I.E.A. // Dimensional Gateway</p>
                <div className="mt-8 space-y-3 font-mono text-sm tracking-[0.18em] uppercase sm:text-lg">
                  {GLITCH_LINES.slice(0, glitchStep + 1).map((line, i) => (
                    <p key={line} className={cn("relative", i === GLITCH_LINES.length - 1 ? "text-cyan" : i >= 3 ? "text-magenta" : "text-ink/85")} style={{ textShadow: "2px 0 rgba(255,0,140,0.35), -2px 0 rgba(77,232,255,0.35)" }}>
                      <span className="relative z-10">{line}</span>
                    </p>
                  ))}
                </div>
                <div className="mx-auto mt-10 h-1 w-56 overflow-hidden bg-white/10"><div className="h-full bg-gradient-to-r from-cyan via-violet to-magenta transition-all duration-500" style={{ width: `${((glitchStep + 1) / GLITCH_LINES.length) * 100}%` }} /></div>
              </div>
            </div>
          ) : null}

          {gate === "terminal" ? (
            <div className="absolute inset-0 flex items-center justify-center overflow-y-auto p-6">
              <div className="relative w-full max-w-xl border border-cyan/20 bg-black/55 p-6 shadow-[0_0_80px_rgba(77,232,255,0.08)] backdrop-blur-md sm:p-8">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan/70 to-transparent" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-magenta/50 to-transparent" />
                <p className="font-display text-[0.55rem] tracking-[0.28em] text-cyan/85 uppercase">Omniverse Access Terminal</p>
                <h2 className="mt-3 font-display text-2xl tracking-[0.1em] text-ink uppercase sm:text-3xl" style={{ textShadow: "1px 0 rgba(255,0,140,0.25), -1px 0 rgba(77,232,255,0.25)" }}>Present your access key</h2>
                <p className="mt-4 text-sm leading-relaxed text-muted">Dimensional access requires authorisation. Present the Omniverse Access Key recovered during the first-contact mission.</p>
                <div className="mt-6 flex items-start gap-4 border border-line bg-black/30 p-4">
                  <div className="relative mt-1 flex size-16 shrink-0 items-center justify-center border border-cyan/30 bg-cyan/5">
                    <div aria-hidden="true" className="absolute inset-2 rotate-45 border border-violet/50" />
                    <div aria-hidden="true" className="absolute size-5 rounded-full border border-cyan/70" />
                    <KeyRound aria-hidden="true" className="relative size-5 text-cyan" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-[0.55rem] tracking-[0.2em] text-dim uppercase">Geometric artefact signature</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">The key is bound to the explorer identity that received it. Manual entry required.</p>
                    {explorer.state.omniverseAccessKey ? <p className="mt-2 font-mono text-[0.62rem] tracking-[0.14em] text-cyan/70">REGISTERED KEY ID: {explorer.state.omniverseAccessKey.keyId}</p> : <p className="mt-2 font-mono text-[0.62rem] tracking-[0.14em] text-amber-300/80">NO ACCESS KEY REGISTERED</p>}
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <label className="block font-display text-[0.55rem] tracking-[0.2em] text-dim uppercase">Access key</label>
                  <p className={cn("font-mono text-[0.58rem] tracking-[0.16em] uppercase", attempts >= 2 ? "text-red-300" : attempts === 1 ? "text-amber-300" : "text-dim")}>Attempt {Math.min(attempts, 3)} of 3</p>
                </div>
                <input value={keyInput} onChange={(e) => setKeyInput(e.target.value)} disabled={locked || verifying} placeholder="IEA-XXXX-XXXX-XXXX" autoCapitalize="characters" spellCheck={false} className="mt-2 w-full border border-violet/30 bg-black/50 px-4 py-3 font-mono text-sm tracking-[0.14em] text-ink outline-none placeholder:text-dim/60 focus:border-cyan/60 disabled:opacity-40" />
                {verifyError ? (
                  <div className={cn("mt-4 flex gap-3 border p-3 text-sm", locked || attempts >= 3 ? "border-red-500/50 bg-red-950/35 text-red-100" : attempts === 2 ? "border-red-400/40 bg-red-950/25 text-red-100/95" : "border-amber-400/40 bg-amber-950/20 text-amber-100") }>
                    <ShieldAlert aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", attempts >= 2 || locked ? "text-red-300" : "text-amber-300")} />
                    <div>
                      {verifyError.split("\n").map((line) => <p key={line} className={line.includes("EMERGENCY") || line.includes("CRITICAL") || line.includes("WARNING") ? "font-display tracking-[0.12em] uppercase" : ""}>{line}</p>)}
                      {verifyError.includes("NO ACCESS KEY REGISTERED") ? <button type="button" onClick={() => { closeGate(); router.push("/flight-simulator"); }} className="mt-2 font-display text-[0.55rem] tracking-[0.16em] text-cyan uppercase underline decoration-cyan/40 underline-offset-4">Return to The Wayfarer</button> : null}
                    </div>
                  </div>
                ) : null}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" onClick={() => void submitKey()} disabled={verifying || locked} className="border border-cyan/60 bg-cyan/10 px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] text-cyan uppercase hover:bg-cyan/20 disabled:opacity-50">{verifying ? "Verifying..." : "Verify access key"}</button>
                  {locked ? (
                    <button type="button" onClick={() => { void (async () => { storeSession(null); setSessionToken(null); setAttempts(0); setLocked(false); setVerifyError(null); setKeyInput(""); await startSession(true); })(); }} className="border border-amber-400/50 bg-amber-400/10 px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] text-amber-200 uppercase hover:bg-amber-400/20">Restart Access Session</button>
                  ) : null}
                  <button type="button" onClick={closeGate} className="border border-line px-5 py-3 font-display text-[0.62rem] tracking-[0.2em] text-muted uppercase hover:text-ink">Cancel</button>
                </div>
                <p className="mt-5 text-[0.68rem] leading-relaxed text-dim">Unauthorised access will be denied. Verification is bound to the current explorer identity.</p>
              </div>
            </div>
          ) : null}

          {gate === "unlock" ? (
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="relative max-w-xl text-center">
                <div aria-hidden="true" className="absolute -inset-x-20 top-1/2 h-28 -translate-y-1/2 bg-cyan/10 blur-3xl" />
                <p className="font-display text-[0.6rem] tracking-[0.35em] text-cyan uppercase">Access key verified</p>
                <h2 className="mt-4 font-display text-3xl tracking-[0.12em] text-ink uppercase sm:text-5xl" style={{ textShadow: "2px 0 rgba(255,0,140,0.25), -2px 0 rgba(77,232,255,0.25)" }}>Dimensional boundary unlocked</h2>
                <div className="mx-auto mt-6 space-y-2 font-mono text-[0.68rem] tracking-[0.18em] text-cyan/85 uppercase">
                  <p>Explorer signature recognised</p>
                  <p>Gateway opening...</p>
                </div>
                <div className="mx-auto mt-8 h-px w-64 bg-gradient-to-r from-transparent via-cyan to-transparent" />
              </div>
            </div>
          ) : null}
        </div>, document.body
      ) : null}

            {active && gate === "transit" ? createPortal(
        <div role="dialog" aria-modal="true" aria-label="The Transit" className="fixed inset-0 z-[200] overflow-hidden bg-black text-ink">
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_45%,rgba(40,15,80,0.35),transparent_60%),radial-gradient(ellipse_50%_40%_at_50%_55%,rgba(0,200,255,0.12),transparent_65%),linear-gradient(180deg,#02010a_0%,#000_100%)]" />
          {!reduced ? (
            <div aria-hidden="true" className="absolute inset-0">
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} className="absolute left-1/2 top-1/2 border border-cyan/20" style={{ width: `${12 + i * 7}vmin`, height: `${8 + i * 5}vmin`, transform: `translate(-50%,-50%) rotate(${i * 9}deg) translateZ(0)`, opacity: 0.08 + (i % 4) * 0.03, boxShadow: i % 3 === 0 ? "0 0 30px rgba(77,232,255,0.08)" : "none" }} />
              ))}
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={`l${i}`} className="absolute left-1/2 top-1/2 h-px bg-gradient-to-r from-transparent via-violet/50 to-transparent" style={{ width: `${30 + i * 10}vw`, transform: `translate(-50%,-50%) rotate(${i * 36}deg)`, opacity: 0.15 }} />
              ))}
              <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_50%_50%,rgba(77,232,255,0.10),transparent_35%)]" />
            </div>
          ) : null}
          <div className="absolute inset-0" style={{ background: "radial-gradient(circle at center, transparent 20%, rgba(0,0,0,0.55) 100%)" }} />

          <div className="absolute inset-x-0 top-10 z-20 text-center sm:top-14">
            <p className="font-mono text-[0.62rem] tracking-[0.38em] text-cyan/80 uppercase">The Transit</p>
            <p className="mt-2 font-display text-[0.55rem] tracking-[0.24em] text-violet-200/80 uppercase">Dimensional transportation in progress</p>
          </div>

          <div className="absolute inset-0 z-20 flex items-center justify-center p-6">
            <div className="max-w-2xl text-center">
              {stage <= 1 ? (
                <>
                  <p className="font-mono text-sm tracking-[0.2em] text-cyan/90 uppercase sm:text-base">Gateway activation</p>
                  <p className="mt-4 font-display text-3xl tracking-[0.1em] text-ink uppercase sm:text-5xl" style={{ textShadow: "0 0 40px rgba(139,92,246,0.4)" }}>Dimensional boundary open</p>
                </>
              ) : null}
              {stage === 2 ? (
                <>
                  <p className="font-mono text-sm tracking-[0.2em] text-cyan/90 uppercase sm:text-base">Dimensional transportation</p>
                  <p className="mt-4 font-display text-2xl tracking-[0.08em] text-ink uppercase sm:text-4xl">Geometry is no longer stable</p>
                </>
              ) : null}
              {stage === 3 ? (
                <>
                  <p className="font-mono text-sm tracking-[0.2em] text-cyan/90 uppercase sm:text-base">Reality transformation</p>
                  <p className="mt-4 font-display text-2xl tracking-[0.08em] text-ink uppercase sm:text-4xl">Direction loses meaning</p>
                </>
              ) : null}
              {stage >= 4 ? (
                <div className="space-y-3">
                  <p className="font-mono text-[0.65rem] tracking-[0.35em] text-cyan/85 uppercase">LOCATION: UNREGISTERED</p>
                  <p className="font-mono text-[0.65rem] tracking-[0.35em] text-cyan/85 uppercase">DIMENSION: UNKNOWN</p>
                  <p className="font-mono text-[0.65rem] tracking-[0.35em] text-cyan/85 uppercase">RETURN COORDINATES: UNAVAILABLE</p>
                  {stage >= 5 ? <p className="pt-6 font-display text-xl tracking-[0.35em] text-ink uppercase sm:text-3xl" style={{ textShadow: "0 0 30px rgba(77,232,255,0.5)" }}>IT KNOWS YOU ARE HERE.</p> : null}
                </div>
              ) : null}
            </div>
          </div>

          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black to-transparent" />
          <p className="sr-only" role="status">Transit in progress.</p>
        </div>, document.body) : null}
    </>
  );
}








