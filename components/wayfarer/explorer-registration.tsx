"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Fingerprint, ScanLine, ShieldCheck, UserRound, LogIn, UserPlus } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";

type Props = {
  initialName?: string;
  onComplete: (name: string) => void;
};

export function ExplorerRegistration({ initialName = "", onComplete }: Props) {
  const explorer = useExplorer();
  const [mode, setMode] = useState<"new" | "returning">("new");
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "verifying" | "verified">("idle");
  const [scan, setScan] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setScan((v) => (v + 1) % 100), 60);
    return () => window.clearInterval(id);
  }, []);

  const canSubmit = name.trim().length >= 3 && name.trim().length <= 24;

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed.length < 3) { setError("Username must be at least 3 characters."); return; }
    if (trimmed.length > 24) { setError("Username must be 24 characters or fewer."); return; }
    if (!/^[A-Za-z0-9 _-]+$/.test(trimmed)) { setError("Use letters, numbers, spaces, _ or - only."); return; }

    const result = mode === "new" ? explorer.registerNewExplorer(trimmed) : explorer.loginExplorer(trimmed);
    if (!result.ok) { setError(result.error); return; }

    setError(null);
    setPhase("verifying");
    window.setTimeout(() => setPhase("verified"), 900);
    window.setTimeout(() => onComplete(trimmed), 1500);
  };

  const statusLabel =
    phase === "idle" ? (mode === "new" ? "AWAITING REGISTRATION" : "AWAITING LOGIN") : phase === "verifying" ? "VERIFYING IDENTITY" : "IDENTITY VERIFIED";

  const readout = useMemo(() => {
    const n = name.trim() || "UNASSIGNED";
    return [
      { k: "USERNAME", v: n.toUpperCase() },
      { k: "AGENCY", v: "I.E.A." },
      { k: "VESSEL", v: "THE WAYFARER" },
      { k: "MODE", v: mode === "new" ? "NEW EXPLORER" : "RETURNING EXPLORER" },
    ];
  }, [name, mode]);

  return (
    <div className="absolute inset-0 z-40 overflow-y-auto bg-[#02050b] text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_30%,rgba(18,60,82,0.55),transparent_70%),linear-gradient(180deg,#050b14_0%,#02050b_45%,#010208_100%)]" />
        <div className="absolute inset-0 opacity-[0.18] [background-image:linear-gradient(rgba(77,232,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(77,232,255,0.18)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:repeating-linear-gradient(180deg,transparent,transparent_2px,rgba(77,232,255,0.08)_2px,rgba(77,232,255,0.08)_4px)]" />
        <div className="absolute left-1/2 top-0 h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-cyan/5 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-[1280px] flex-col justify-center px-[var(--gutter)] py-10">
        <p className="eyebrow text-center text-cyan/90">Interdimensional Exploration Agency</p>
        <h1 className="headline mt-3 text-center text-[clamp(1.8rem,5vw,3.6rem)] leading-[1.05] text-ink">
          EXPLORER <span className="text-gradient">REGISTRATION</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-muted sm:text-base">
          Before entering the unknown, your identity must be established within the Agency.
        </p>

        <div className="mx-auto mt-6 flex gap-2">
          <button type="button" onClick={() => { setMode("new"); setError(null); }} className={`inline-flex items-center gap-2 border px-4 py-2 font-display text-[0.58rem] tracking-[0.2em] uppercase ${mode === "new" ? "border-cyan bg-cyan/15 text-cyan" : "border-line text-muted hover:border-cyan/50"}`}>
            <UserPlus className="size-3.5" /> New explorer
          </button>
          <button type="button" onClick={() => { setMode("returning"); setError(null); }} className={`inline-flex items-center gap-2 border px-4 py-2 font-display text-[0.58rem] tracking-[0.2em] uppercase ${mode === "returning" ? "border-cyan bg-cyan/15 text-cyan" : "border-line text-muted hover:border-cyan/50"}`}>
            <LogIn className="size-3.5" /> Returning explorer
          </button>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative border border-cyan/25 bg-[#07131d]/75 p-5 backdrop-blur-md sm:p-7">
            <div aria-hidden="true" className="absolute left-0 top-0 h-10 w-10 border-l border-t border-cyan/60" />
            <div aria-hidden="true" className="absolute right-0 top-0 h-10 w-10 border-r border-t border-cyan/60" />
            <div aria-hidden="true" className="absolute bottom-0 left-0 h-10 w-10 border-b border-l border-cyan/60" />
            <div aria-hidden="true" className="absolute bottom-0 right-0 h-10 w-10 border-b border-r border-cyan/60" />

            <div className="flex items-center justify-between gap-4 border-b border-line/70 pb-4">
              <div>
                <p className="font-display text-[0.55rem] tracking-[0.28em] text-cyan uppercase">Identity terminal</p>
                <p className="mt-1 font-display text-[0.62rem] tracking-[0.16em] text-dim uppercase">I.E.A. // PERSONNEL REGISTRY</p>
              </div>
              <div className="flex items-center gap-2 text-cyan">
                <ScanLine aria-hidden="true" className="size-4" />
                <span className="font-mono text-[0.62rem] tracking-[0.16em]">{statusLabel}</span>
              </div>
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-[180px_minmax(0,1fr)]">
              <div className="relative mx-auto w-full max-w-[180px]">
                <div className="relative aspect-[3/4] overflow-hidden border border-cyan/30 bg-[#030a12]">
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_25%,rgba(77,232,255,0.16),transparent_70%)]" />
                  <ExplorerPortrait active={phase !== "idle"} />
                  <div aria-hidden="true" className="absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-cyan/18 to-transparent" style={{ top: `${scan}%`, transform: "translateY(-50%)" }} />
                  <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#030a12] to-transparent" />
                </div>
                <p className="mt-2 text-center font-display text-[0.48rem] tracking-[0.2em] text-dim uppercase">Explorer visual record</p>
              </div>

              <div>
                <label htmlFor="explorer-name" className="block font-display text-[0.58rem] tracking-[0.24em] text-cyan uppercase">
                  {mode === "new" ? "Enter your explorer username" : "Enter your registered username"}
                </label>
                <div className="mt-2 flex items-stretch gap-0 border border-line bg-void/60 focus-within:border-cyan/70">
                  <span className="flex items-center border-r border-line px-3 text-cyan/80">
                    <UserRound aria-hidden="true" className="size-4" />
                  </span>
                  <input id="explorer-name" value={name} onChange={(e) => { setName(e.target.value); setError(null); }} onKeyDown={(e) => { if (e.key === "Enter") submit(); }} maxLength={24} autoComplete="username" placeholder="Explorer username" className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-sm tracking-[0.08em] text-ink placeholder:text-dim/70 outline-none" aria-describedby={error ? "explorer-name-error" : undefined} />
                </div>
                {error ? (
                  <p id="explorer-name-error" className="mt-2 font-display text-[0.58rem] tracking-[0.12em] text-magenta">{error}</p>
                ) : (
                  <p className="mt-2 font-display text-[0.52rem] tracking-[0.14em] text-dim uppercase">
                    {mode === "new" ? "3–24 characters · letters/numbers/spaces/_/- · used to access your profile on this device" : "Enter the username you registered on this device to restore your progress"}
                  </p>
                )}

                <dl className="mt-5 space-y-2 border border-line/60 bg-void/35 p-3">
                  {readout.map((row) => (
                    <div key={row.k} className="flex items-center justify-between gap-3 font-mono text-[0.62rem]">
                      <dt className="tracking-[0.16em] text-dim uppercase">{row.k}</dt>
                      <dd className="text-right tracking-[0.08em] text-ink">{row.v}</dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 font-mono text-[0.62rem]">
                    <dt className="tracking-[0.16em] text-dim uppercase">STATUS</dt>
                    <dd className={phase === "verified" ? "text-cyan" : "text-muted"}>{statusLabel}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={submit} disabled={!canSubmit || phase !== "idle"} className="inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-6 py-3 font-display text-[0.62rem] tracking-[0.24em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void disabled:cursor-not-allowed disabled:opacity-45">
                    <ShieldCheck aria-hidden="true" className="size-4" />
                    {phase === "idle" ? (mode === "new" ? "Register explorer" : "Access profile") : phase === "verifying" ? "Verifying..." : "Verified"}
                  </button>
                  <span className="font-display text-[0.5rem] tracking-[0.16em] text-dim uppercase">Local profile access (not secure cloud authentication)</span>
                </div>
              </div>
            </div>
          </motion.section>

          <motion.aside initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="relative border border-line bg-[#050d16]/70 p-5 backdrop-blur-md sm:p-7">
            <p className="font-display text-[0.55rem] tracking-[0.28em] text-cyan uppercase">Biometric verification</p>
            <p className="mt-1 font-display text-[0.62rem] tracking-[0.16em] text-dim uppercase">Identity scan matrix</p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="border border-line/70 bg-void/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[0.48rem] tracking-[0.18em] text-dim uppercase">Fingerprint</span>
                  <Fingerprint aria-hidden="true" className="size-4 text-cyan/80" />
                </div>
                <FingerprintGraphic active={phase !== "idle"} />
                <p className="mt-2 font-mono text-[0.58rem] tracking-[0.14em] text-muted">{phase === "idle" ? "SCAN READY" : phase === "verifying" ? "MATCHING..." : "MATCH CONFIRMED"}</p>
              </div>
              <div className="border border-line/70 bg-void/40 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-[0.48rem] tracking-[0.18em] text-dim uppercase">Neural signature</span>
                  <span className="font-mono text-[0.58rem] text-cyan/80">{String(scan).padStart(2, "0")}%</span>
                </div>
                <SignalBars value={phase === "verified" ? 100 : phase === "verifying" ? scan : 24} />
                <p className="mt-2 font-mono text-[0.58rem] tracking-[0.14em] text-muted">SIGNAL TRACE</p>
              </div>
            </div>
            <div className="mt-5 border border-line/70 bg-void/40 p-4">
              <p className="font-display text-[0.48rem] tracking-[0.18em] text-dim uppercase">Registry log</p>
              <div className="mt-3 space-y-1.5 font-mono text-[0.6rem] tracking-[0.06em] text-muted">
                <p><span className="text-cyan/80">&gt;</span> I.E.A. personnel gateway online</p>
                <p><span className="text-cyan/80">&gt;</span> Expedition vessel: THE WAYFARER (IEA-EXPLORER-01)</p>
                <p><span className="text-cyan/80">&gt;</span> Destination dossier: UNI-001 / THE ORIGIN</p>
                <p><span className="text-cyan/80">&gt;</span> {phase === "idle" ? (mode === "new" ? "Awaiting new explorer registration..." : "Awaiting returning explorer username...") : phase === "verifying" ? "Verifying explorer record..." : "Identity verified. Clearance granted."}</p>
              </div>
            </div>
            <AnimatePresence>
              {phase === "verified" ? (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 border border-cyan/35 bg-cyan/8 p-4">
                  <p className="font-display text-[0.62rem] tracking-[0.22em] text-cyan uppercase">Identity verified</p>
                  <p className="mt-1 text-sm text-muted">Explorer profile active. Preparing expedition briefing...</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}

function ExplorerPortrait({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 180 240" className="absolute inset-0 h-full w-full" role="img" aria-label="Explorer portrait preview">
      <defs>
        <linearGradient id="suitG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#7fdcff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1a5a78" stopOpacity="0.15" />
        </linearGradient>
        <linearGradient id="visorG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#9ff6ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#1e90aa" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="180" height="240" fill="#07131d" />
      <g opacity={active ? 1 : 0.85}>
        <path d="M20 240 L45 150 L70 132 L110 132 L135 150 L160 240 Z" fill="url(#suitG)" stroke="#5fdfff" strokeOpacity="0.45" />
        <path d="M75 132 L90 170 L105 132" fill="#0c2233" stroke="#7fe9ff" strokeOpacity="0.35" />
        <rect x="58" y="138" width="64" height="18" rx="4" fill="#0e2a3a" stroke="#5fdfff" strokeOpacity="0.35" />
        <rect x="145" y="150" width="18" height="52" rx="5" fill="#123246" stroke="#5fdfff" strokeOpacity="0.25" />
        <rect x="80" y="112" width="20" height="24" rx="6" fill="#8aa7b8" />
        <ellipse cx="90" cy="78" rx="38" ry="42" fill="#16384d" stroke="#7fe9ff" strokeOpacity="0.55" />
        <ellipse cx="90" cy="84" rx="28" ry="24" fill="url(#visorG)" stroke="#b8fbff" strokeOpacity="0.5" />
        <path d="M66 84 C75 72, 105 72, 114 84 C105 96, 75 96, 66 84 Z" fill="#0a2433" fillOpacity="0.35" />
        <path d="M72 78 L98 72" stroke="#d8ffff" strokeOpacity="0.7" strokeWidth="2" />
        <circle cx="104" cy="82" r="2" fill="#d8ffff" fillOpacity="0.8" />
        <path d="M52 78 L62 78 M118 78 L128 78" stroke="#7fe9ff" strokeOpacity="0.6" />
        <rect x="82" y="38" width="16" height="5" rx="2" fill="#7fe9ff" fillOpacity="0.35" />
      </g>
      <g stroke="#7fe9ff" strokeOpacity="0.35" fill="none">
        <path d="M18 30 L18 18 L30 18 M150 18 L162 18 L162 30 M18 210 L18 222 L30 222 M150 222 L162 222 L162 210" />
        <circle cx="90" cy="84" r="52" strokeOpacity="0.12" />
        <path d="M20 130 H160" strokeOpacity="0.08" />
      </g>
      <text x="90" y="228" textAnchor="middle" fill="#7fe9ff" fillOpacity="0.55" fontSize="7" fontFamily="monospace">IEA EXPLORER // BIOMETRIC ID</text>
    </svg>
  );
}

function FingerprintGraphic({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 120 120" className="mx-auto mt-3 h-28 w-28" aria-hidden="true">
      <g fill="none" stroke={active ? "#7fe9ff" : "#4a7a8f"} strokeWidth="1.5">
        {[18, 26, 34, 42, 50].map((r, i) => (
          <path key={r} d={`M ${60 - r} 68 A ${r} ${r} 0 1 1 ${60 + r} 68`} strokeOpacity={0.25 + i * 0.14} />
        ))}
        <path d="M42 70 C42 46, 78 46, 78 70 C78 86, 68 96, 60 100 C52 96, 42 86, 42 70 Z" strokeOpacity="0.7" />
        <path d="M52 72 C52 58, 68 58, 68 72 C68 82, 62 88, 60 90" strokeOpacity="0.9" />
      </g>
      {active ? <circle cx="60" cy="72" r="3" fill="#7fe9ff" /> : null}
    </svg>
  );
}

function SignalBars({ value }: { value: number }) {
  const bars = 12;
  const activeCount = Math.round((value / 100) * bars);
  return (
    <div className="mt-4 flex items-end gap-1">
      {Array.from({ length: bars }).map((_, i) => (
        <div key={i} className="flex-1 bg-cyan/70 transition-opacity" style={{ height: 10 + i * 5, opacity: i < activeCount ? 0.9 : 0.15 }} />
      ))}
    </div>
  );
}
