"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, ChevronRight, Scan } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { ExplorerRegistration } from "./explorer-registration";
import { AnomalyMission } from "./anomaly-mission";
import { DiscoveryArchive } from "./discovery-archive";
import {
  emptyWayfarerProgress,
  loadWayfarerProgress,
  saveWayfarerProgress,
  completeMission,
  recordDiscovery,
} from "@/lib/wayfarer/progress";
import type { WayfarerProgress, DiscoveryRecord } from "@/lib/wayfarer/types";

type Step = "registration" | "intro" | "briefing" | "mission" | "complete";

export function WayfarerExperience() {
  const explorer = useExplorer();
  const [step, setStep] = useState<Step>("registration");
  const [progress, setProgress] = useState<WayfarerProgress>(emptyWayfarerProgress());
  const [loaded, setLoaded] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [lastReport, setLastReport] = useState<string[]>([]);

  const loadedForRef = useRef<string>("");
  useEffect(() => {
    if (!explorer.hydrated) return;
    const id = explorer.state.explorerId;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted progress for active explorer
    setProgress(loadWayfarerProgress(id));
    loadedForRef.current = id;
    setLoaded(true);
  }, [explorer.hydrated, explorer.state.explorerId]);

  useEffect(() => {
    if (!loaded || !explorer.hydrated) return;
    if (loadedForRef.current !== explorer.state.explorerId) return;
    saveWayfarerProgress(progress, explorer.state.explorerId);
  }, [progress, loaded, explorer.hydrated, explorer.state.explorerId]);

  useEffect(() => {
    if (!explorer.hydrated) return;
    if (explorer.state.registered) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync step with external explorer registration state
      setStep((s) => (s === "registration" ? "intro" : s));
    } else {
      setStep("registration");
    }
  }, [explorer.hydrated, explorer.state.registered]);

  const persist = useCallback((updater: (p: WayfarerProgress) => WayfarerProgress) => {
    setProgress((p) => {
      const next = updater(p);
      saveWayfarerProgress(next, explorer.state.explorerId);
      return next;
    });
  }, [explorer.state.explorerId]);

  const handleRegistered = () => { setStep("intro"); };

  const handleMissionRecorded = useCallback((missionId: string, discovery: DiscoveryRecord) => {
    persist((p) => recordDiscovery(completeMission(p, missionId), discovery));
  }, [persist]);

  const handleMissionComplete = (missionId: string, discovery: DiscoveryRecord, report: string[]) => {
    persist((p) => {
      const next = recordDiscovery(completeMission(p, missionId), discovery);
      return { ...next, currentPlanetId: "anomaly-site", originCompleted: true };
    });
    setLastReport(report);
    setStep("complete");
  };

  const missionComplete = explorer.state.missionState?.accessKeyIssued || progress.completedMissionIds.includes("EXP-001");

  return (
    <div className="fixed inset-0 h-dvh overflow-hidden bg-[#010208] text-ink select-none">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-start justify-between gap-3 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5">
        <Link href="/" className="pointer-events-auto inline-flex items-center gap-2 border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.55rem] tracking-[0.2em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan">
          <LogOut aria-hidden="true" className="size-3.5" />
          <span className="hidden sm:inline">Exit</span>
        </Link>
        <div className="pointer-events-auto flex items-center gap-2">
          {explorer.hydrated && explorer.state.registered ? (
            <button type="button" onClick={() => setArchiveOpen(true)} className="inline-flex items-center gap-2 border border-line bg-void/70 px-3 py-2.5 font-display text-[0.5rem] tracking-[0.16em] text-muted uppercase backdrop-blur-md transition-colors hover:border-cyan hover:text-cyan">
              <span className="hidden sm:inline">Discovery archive</span><span className="sm:hidden">Archive</span>
            </button>
          ) : null}
          <span className="hidden border border-line bg-void/70 px-3.5 py-2.5 font-display text-[0.52rem] tracking-[0.2em] text-dim uppercase backdrop-blur-md sm:inline-flex">THE WAYFARER — FIRST CONTACT</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === "registration" && (!explorer.hydrated || !explorer.state.registered) ? (
          <motion.div key="registration" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <ExplorerRegistration initialName={explorer.state.name !== "RECRUIT" ? explorer.state.name : ""} onComplete={handleRegistered} />
          </motion.div>
        ) : null}

        {step === "intro" ? (
          <motion.div key="intro" className="absolute inset-0 z-20 overflow-y-auto bg-[#02050b]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_30%,rgba(18,60,82,0.45),transparent_70%),linear-gradient(180deg,#050b14_0%,#02050b_45%,#010208_100%)]" />
            <div className="relative mx-auto flex min-h-full max-w-3xl flex-col justify-center px-[var(--gutter)] py-16">
              <p className="eyebrow text-cyan/90">Interdimensional Exploration Agency</p>
              <p className="mt-4 font-display text-[0.72rem] tracking-[0.35em] text-muted uppercase">THE WAYFARER</p>
              <h1 className="headline mt-2 text-[clamp(2rem,6vw,4rem)] leading-[1.05] text-ink">FIRST CONTACT</h1>
              <p className="mt-2 font-display text-[0.72rem] tracking-[0.28em] text-cyan/90 uppercase">Mission: The Anomaly</p>
              <div className="mt-6 space-y-2 font-display text-[0.68rem] tracking-[0.2em] text-muted uppercase">
                <p><span className="text-cyan">IDENTITY VERIFIED</span></p>
                <p>EXPLORER: <span className="text-ink">{explorer.state.name}</span></p>
                <p>IDENTIFICATION: <span className="text-ink">{explorer.state.explorerId}</span></p>
                <p>FIELD ASSIGNMENT: <span className="text-ink">THE WAYFARER / I.E.A. EXPLORATION DIVISION</span></p>
              </div>
              <div className="mt-8 border border-line bg-[#07131d]/70 p-6 backdrop-blur-md">
                <p className="font-display text-[0.55rem] tracking-[0.24em] text-cyan uppercase">Classified Exploration Mission</p>
                <p className="mt-4 text-sm leading-[1.9] text-muted">The I.E.A. has detected an unexplained dimensional signature in a restricted region of the Multiverse. An unidentified structure has been discovered at the source. Its origin, purpose, and inhabitants are unknown. You are assigned to investigate the site on foot and determine the source of the anomaly.</p>
                <div className="mt-5 grid gap-2 font-display text-[0.58rem] tracking-[0.18em] uppercase sm:grid-cols-2">
                  <p className="text-dim">MISSION: <span className="text-ink">THE ANOMALY</span></p>
                  <p className="text-dim">STATUS: <span className={missionComplete ? "text-cyan" : "text-amber-300"}>{missionComplete ? "COMPLETED / KEY REGISTERED" : "AWAITING FIELD ENTRY"}</span></p>
                  <p className="text-dim">CLASSIFICATION: <span className="text-ink">RESTRICTED / FIRST CONTACT</span></p>
                  <p className="text-dim">OBJECTIVE: <span className="text-ink">INVESTIGATE THE ANOMALY</span></p>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => setStep("briefing")} className="inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-7 py-3.5 font-display text-[0.68rem] tracking-[0.24em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void">
                  <Scan aria-hidden="true" className="size-4" />
                  {missionComplete ? "Review Mission" : "Begin Mission"}
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
                {missionComplete ? (
                  <button type="button" onClick={() => setStep("mission")} className="inline-flex items-center gap-2 border border-line px-7 py-3.5 font-display text-[0.68rem] tracking-[0.24em] text-muted uppercase transition-colors hover:border-cyan hover:text-cyan">Re-enter anomaly site</button>
                ) : null}
              </div>
            </div>
          </motion.div>
        ) : null}

        {step === "briefing" ? (
          <motion.div key="briefing" className="absolute inset-0 z-20 overflow-y-auto bg-[#02050b]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="relative mx-auto flex min-h-full max-w-3xl flex-col justify-center px-[var(--gutter)] py-16">
              <p className="eyebrow text-cyan/90">Mission Briefing</p>
              <h2 className="headline mt-3 text-[clamp(1.8rem,5vw,3.2rem)] leading-[1.05] text-ink">THE ANOMALY</h2>
              <div className="mt-6 border border-line bg-[#07131d]/70 p-6 backdrop-blur-md">
                <p className="font-display text-[0.55rem] tracking-[0.24em] text-cyan uppercase">Mission objective</p>
                <p className="mt-4 text-sm leading-[1.9] text-muted">Investigate an unidentified structure and establish contact with any intelligent entity discovered within the region.</p>
                <p className="mt-6 font-display text-[0.55rem] tracking-[0.24em] text-cyan uppercase">Primary objectives</p>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
                  <li>1. Enter the designated exploration zone.</li>
                  <li>2. Investigate the unidentified structure.</li>
                  <li>3. Locate the source of the dimensional anomaly.</li>
                  <li>4. Record environmental readings and evidence.</li>
                  <li>5. Establish contact with any intelligent entity.</li>
                  <li>6. Recover the unidentified artefact.</li>
                </ul>
                <p className="mt-6 font-display text-[0.55rem] tracking-[0.24em] text-dim uppercase">Field notes</p>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
                  <li>• No spacecraft deployment is required. You are already on site.</li>
                  <li>• Environmental readings may become unstable near the anomaly.</li>
                  <li>• Proceed on foot and follow instrument guidance.</li>
                </ul>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <button type="button" onClick={() => { persist((p) => ({ ...p, selectedUniverseId: "UNI-001", currentPlanetId: "anomaly-site" })); setStep("mission"); }} className="inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-7 py-3.5 font-display text-[0.68rem] tracking-[0.24em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void">
                  Begin Mission
                  <ChevronRight aria-hidden="true" className="size-4" />
                </button>
                <button type="button" onClick={() => setStep("intro")} className="border border-line px-6 py-3.5 font-display text-[0.62rem] tracking-[0.2em] text-muted uppercase hover:text-ink">Back</button>
              </div>
            </div>
          </motion.div>
        ) : null}

        {step === "mission" ? (
          <motion.div key="mission-anomaly" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnomalyMission onExit={() => setStep("intro")} onMissionRecorded={handleMissionRecorded} onComplete={handleMissionComplete} />
          </motion.div>
        ) : null}

        {step === "complete" ? (
          <motion.div key="complete" className="absolute inset-0 z-20 overflow-y-auto bg-[#02050b]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="relative mx-auto flex min-h-full max-w-3xl flex-col justify-center px-[var(--gutter)] py-16">
              <p className="eyebrow text-cyan/90">Expedition report</p>
              <h2 className="headline mt-3 text-[clamp(2rem,6vw,4rem)] leading-[1.05] text-ink">MISSION COMPLETE</h2>
              <div className="mt-6 border border-cyan/30 bg-[#07131d]/70 p-6 backdrop-blur-md">
                <div className="space-y-2 font-display text-[0.68rem] tracking-[0.18em] text-muted uppercase">
                  {(lastReport.length ? lastReport : ["MISSION COMPLETE", "FIRST CONTACT ESTABLISHED", "UNKNOWN ARTEFACT RECOVERED", "OMNIVERSE ACCESS KEY ACQUIRED"]).map((line) => <p key={line} className="text-cyan/90">{line}</p>)}
                </div>
                <p className="mt-5 text-sm leading-relaxed text-muted">The Omniverse Access Key has been registered to your explorer identity. Return to the I.E.A. gateway and present the key to enter the Omniverse.</p>
                {explorer.state.omniverseAccessKey?.code ? (
                  <div className="mt-4 flex items-center gap-3">
                    <p className="font-mono text-[0.72rem] tracking-[0.16em] text-cyan">ACCESS KEY: {explorer.state.omniverseAccessKey.code}</p>
                    <button type="button" aria-label="Copy access key" title="Copy access key" onClick={async () => { const code = explorer.state.omniverseAccessKey?.code || ""; try { await navigator.clipboard.writeText(code); } catch { const ta=document.createElement("textarea"); ta.value=code; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta); } }} className="inline-flex size-8 items-center justify-center border border-cyan/35 text-cyan/80 hover:bg-cyan/10">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true"><rect x="9" y="9" width="10" height="10" rx="2"/><path d="M7 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1"/></svg>
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/" className="inline-flex items-center gap-2 border border-cyan bg-cyan/15 px-7 py-3.5 font-display text-[0.68rem] tracking-[0.24em] text-cyan uppercase transition-colors hover:bg-cyan hover:text-void">Return to I.E.A. Gateway <ChevronRight aria-hidden="true" className="size-4" /></Link>
                <button type="button" onClick={() => setStep("intro")} className="border border-line px-6 py-3.5 font-display text-[0.62rem] tracking-[0.2em] text-muted uppercase hover:text-ink">Mission screen</button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <DiscoveryArchive open={archiveOpen} onClose={() => setArchiveOpen(false)} discoveries={progress.discoveries} />
    </div>
  );
}
