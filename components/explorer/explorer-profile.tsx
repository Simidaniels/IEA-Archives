"use client";

import Link from "next/link";
import { Award, Fingerprint, MapPin, Radar, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { useExplorer } from "@/components/explorer/explorer-provider";
import { discoveries } from "@/lib/data/discoveries";
import { storyChapters } from "@/lib/data/story";
import { ClearanceBadge } from "@/components/ui/badges";

const ACHIEVEMENTS: { id: string; name: string; test: (stats: { discoveries: number; chapters: number; scans: number; visited: number }) => boolean }[] = [
  { id: "first", name: "First Contact", test: (stats) => stats.discoveries >= 1 },
  { id: "cartographer", name: "Cartographer", test: (stats) => stats.visited >= 8 },
  { id: "field", name: "Field Reader", test: (stats) => stats.scans >= 3 },
  { id: "narrative", name: "Ninth Line Initiate", test: (stats) => stats.chapters >= 2 },
  { id: "deep", name: "Deep Archive", test: (stats) => stats.discoveries >= 6 },
];

export function ExplorerProfile() {
  const { state, hydrated, reset } = useExplorer();

  if (!hydrated) {
    return <p className="border border-line p-6 font-display text-[0.6rem] tracking-[0.2em] uppercase text-dim">Reading local explorer record…</p>;
  }

  const stats = {
    discoveries: state.discoveries.length,
    chapters: Object.keys(state.chapters).length,
    scans: state.scans.length,
    visited: state.visited.length,
  };

  const confirmReset = () => {
    if (window.confirm("Reset your local explorer progress? Discoveries, chapters and scans in this browser will be cleared. This cannot be undone.")) {
      reset();
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <aside className="space-y-5">
        <div className="hud-corners border border-line bg-abyss/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">Explorer identity</span>
            <ClearanceBadge level="RESTRICTED" />
          </div>
          <div className="mt-5 flex items-center gap-4">
            <div className="grid size-16 place-items-center rounded-full border border-cyan/50 bg-cyan/5">
              <Fingerprint aria-hidden="true" className="size-7 text-cyan" />
            </div>
            <div>
              <p className="font-display text-lg text-ink">{state.designation}</p>
              <p className="mt-1 font-display text-[0.55rem] tracking-[0.2em] uppercase text-cyan/80">Clearance · {state.clearance}</p>
            </div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-px border border-line bg-line">
            {[
              ["Discoveries", `${stats.discoveries}/${discoveries.length}`],
              ["Chapters", `${stats.chapters}/${storyChapters.length}`],
              ["Scans", String(stats.scans)],
              ["Locations", String(stats.visited)],
            ].map(([label, value]) => (
              <div key={label} className="bg-void/70 p-3">
                <dt className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">{label}</dt>
                <dd className="mt-1 font-display text-lg text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={confirmReset}
            className="mt-5 inline-flex items-center gap-2 border border-line px-3 py-2 font-display text-[0.55rem] tracking-[0.18em] uppercase text-muted transition-colors hover:border-[#ff6b6b] hover:text-[#ff6b6b]"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" /> Reset local progress
          </button>
        </div>

        <div className="border border-line p-4">
          <h2 className="flex items-center gap-2 font-display text-[0.58rem] tracking-[0.22em] uppercase text-cyan">
            <Award aria-hidden="true" className="size-3.5" /> Achievements
          </h2>
          <ul className="mt-3 space-y-2">
            {ACHIEVEMENTS.map((achievement) => {
              const earned = achievement.test(stats);
              return (
                <li key={achievement.id} className={earned ? "flex items-center gap-2 text-xs text-ink" : "flex items-center gap-2 text-xs text-dim"}>
                  <span aria-hidden="true" className={earned ? "size-1.5 rounded-full bg-[#7df3c0]" : "size-1.5 rounded-full border border-line"} />
                  {achievement.name}
                  <span className="ml-auto font-display text-[0.48rem] tracking-[0.16em] uppercase">{earned ? "earned" : "locked"}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="border border-line p-4 font-display text-[0.5rem] leading-relaxed tracking-[0.16em] uppercase text-dim">
          This profile is stored only in your browser. It is not a registered I.E.A. account, and no data leaves this device.
        </p>
      </aside>

      <div className="min-w-0 space-y-8">
        <section aria-labelledby="discovery-archive">
          <h2 id="discovery-archive" className="flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
            <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Discovery archive
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {discoveries.map((discovery) => {
              const unlocked = state.discoveries.includes(discovery.id);
              return (
                <li key={discovery.id} className={unlocked ? "border border-line bg-abyss/60 p-4" : "border border-dashed border-line bg-void/40 p-4"}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{discovery.id}</span>
                    <span className={unlocked ? "font-display text-[0.5rem] tracking-[0.16em] uppercase text-[#7df3c0]" : "font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim"}>
                      {unlocked ? "logged" : "sealed"}
                    </span>
                  </div>
                  <h3 className={unlocked ? "mt-2 font-display text-sm text-ink" : "mt-2 font-display text-sm text-muted"}>{unlocked ? discovery.name : "Unlogged discovery"}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{discovery.clue}</p>
                  {unlocked ? <p className="mt-2 text-[0.65rem] leading-relaxed text-cyan/70">{discovery.summary}</p> : null}
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="exploration-history">
          <h2 id="exploration-history" className="flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
            <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Exploration history
          </h2>
          {state.visited.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No locations visited yet. Start at the <Link href="/multiverse-map" className="text-cyan underline underline-offset-4">multiverse map</Link>.</p>
          ) : (
            <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
              {state.visited.map((route) => (
                <li key={route} className="flex items-center gap-2 border border-line px-3 py-1.5 text-xs text-muted">
                  <MapPin aria-hidden="true" className="size-3 shrink-0 text-cyan/60" /> {route}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="identity-notes">
          <h2 id="identity-notes" className="flex items-center gap-3 font-display text-xs tracking-[0.26em] uppercase text-cyan">
            <span aria-hidden="true" className="h-px w-6 bg-cyan/60" /> Standing notes
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, title: "Clearance", text: "Tier 1 · recruit. Access expands only in fiction." },
              { icon: Radar, text: "Scan results are drawn from local fictional data, not a backend service.", title: "Scanning" },
              { icon: Sparkles, title: "Discoveries", text: "Unlock by exploring routes, scanning regions and reading case evidence." },
            ].map((note) => (
              <div key={note.title} className="border border-line p-4">
                <note.icon aria-hidden="true" className="size-4 text-cyan/70" />
                <h3 className="mt-3 font-display text-[0.58rem] tracking-[0.18em] uppercase text-ink">{note.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{note.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
