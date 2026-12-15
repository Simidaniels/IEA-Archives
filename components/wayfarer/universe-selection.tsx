"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Lock, Unlock, ChevronRight, Globe2 } from "lucide-react";
import { universes } from "@/lib/data/universes";
import type { Universe } from "@/lib/types";
import { canAccessUniverse } from "@/lib/wayfarer/progress";
import type { WayfarerProgress } from "@/lib/wayfarer/types";

type Props = {
  progress: WayfarerProgress;
  onEnterOrigin: () => void;
};

export function UniverseSelection({ progress, onEnterOrigin }: Props) {
  const [selected, setSelected] = useState<string>("UNI-001");
  const [notice, setNotice] = useState<string | null>(null);

  const selectedUniverse: Universe | undefined = useMemo(
    () => universes.find((u) => u.id === selected) ?? universes[0],
    [selected],
  );

  const handleSelect = (u: Universe) => {
    setSelected(u.id);
    setNotice(null);
  };

  const handleEnter = () => {
    if (!selectedUniverse) return;
    if (!canAccessUniverse(selectedUniverse.id)) {
      setNotice("UNIVERSE ACCESS RESTRICTED\nCOMPLETE THE CURRENT EXPEDITION TO ADVANCE.");
      return;
    }
    onEnterOrigin();
  };

  return (
    <div className="absolute inset-0 z-30 overflow-y-auto bg-[#02050b] text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_20%,rgba(18,60,82,0.45),transparent_70%),linear-gradient(180deg,#050b14_0%,#02050b_50%,#010208_100%)]" />
        <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(77,232,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(77,232,255,0.16)_1px,transparent_1px)] [background-size:52px_52px]" />
      </div>

      <div className="relative mx-auto flex min-h-full w-full max-w-[1440px] flex-col px-[var(--gutter)] py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line/70 pb-5">
          <div>
            <p className="eyebrow text-cyan/90">Interdimensional Exploration Agency</p>
            <h1 className="headline mt-2 text-[clamp(1.8rem,4.8vw,3.2rem)] leading-none text-ink">
              UNIVERSE <span className="text-gradient">ARCHIVE</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              Select a universe destination. Expedition access is governed by I.E.A. progression protocol.
            </p>
          </div>
          <div className="border border-line bg-void/50 px-4 py-3 font-display text-[0.55rem] tracking-[0.18em] text-dim uppercase">
            <span className="text-cyan">1</span> / {universes.length} universes accessible
          </div>
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* grid */}
          <div className="grid gap-3 sm:grid-cols-2">
            {universes.map((u) => {
              const unlocked = canAccessUniverse(u.id);
              const isSelected = selected === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleSelect(u)}
                  className={`group relative overflow-hidden border text-left transition-colors ${isSelected ? "border-cyan/70 bg-cyan/8" : "border-line bg-[#07131d]/55 hover:border-cyan/35"}`}
                >
                  <div className="relative h-28 w-full overflow-hidden bg-[#050d16]">
                    {u.image ? (
                      <Image
                        src={u.image}
                        alt={u.name}
                        fill
                        className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${unlocked ? "opacity-80" : "opacity-35 grayscale"}`}
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(77,232,255,0.12),transparent_70%)]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07131d] via-[#07131d]/20 to-transparent" />
                    {!unlocked ? <div className="absolute inset-0 bg-[#02050b]/35" /> : null}
                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <span className="border border-line/80 bg-void/70 px-2 py-1 font-mono text-[0.52rem] tracking-[0.14em] text-muted">
                        {u.id}
                      </span>
                      <span className={`inline-flex items-center gap-1 border px-2 py-1 font-display text-[0.48rem] tracking-[0.16em] uppercase ${unlocked ? "border-cyan/40 bg-cyan/10 text-cyan" : "border-line bg-void/70 text-dim"}`}>
                        {unlocked ? <Unlock aria-hidden="true" className="size-3" /> : <Lock aria-hidden="true" className="size-3" />}
                        {unlocked ? "UNLOCKED" : "LOCKED"}
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-display text-[0.52rem] tracking-[0.18em] text-dim uppercase">{u.classification}</p>
                    <p className="mt-1 font-display text-[0.95rem] tracking-[0.04em] text-ink">{u.name}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{u.designation}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* detail panel */}
          <div className="border border-line bg-[#07131d]/65 p-5 backdrop-blur-md sm:p-6">
            {selectedUniverse ? (
              <>
                <div className="relative aspect-[16/9] overflow-hidden border border-line bg-[#050d16]">
                  {selectedUniverse.image ? (
                    <Image
                      src={selectedUniverse.image}
                      alt={selectedUniverse.name}
                      fill
                      className={`object-cover ${canAccessUniverse(selectedUniverse.id) ? "opacity-90" : "opacity-40 grayscale"}`}
                      sizes="(max-width: 1024px) 100vw, 45vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(77,232,255,0.15),transparent_70%)]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07131d] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <p className="font-mono text-[0.6rem] tracking-[0.16em] text-cyan/90">{selectedUniverse.id}</p>
                    <h2 className="headline mt-1 text-2xl text-ink sm:text-3xl">{selectedUniverse.name}</h2>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="border border-line bg-void/50 px-2.5 py-1 font-display text-[0.5rem] tracking-[0.16em] text-muted uppercase">{selectedUniverse.classification}</span>
                  <span className="border border-line bg-void/50 px-2.5 py-1 font-display text-[0.5rem] tracking-[0.16em] text-muted uppercase">{selectedUniverse.designation}</span>
                  {selectedUniverse.threat ? (
                    <span className="border border-line bg-void/50 px-2.5 py-1 font-display text-[0.5rem] tracking-[0.16em] text-muted uppercase">THREAT: {selectedUniverse.threat}</span>
                  ) : null}
                </div>

                <p className="mt-4 text-sm leading-[1.85] text-muted">{selectedUniverse.summary}</p>

                <div className="mt-5 border border-line/70 bg-void/35 p-4">
                  <p className="font-display text-[0.5rem] tracking-[0.2em] text-cyan uppercase">Expedition status</p>
                  {canAccessUniverse(selectedUniverse.id) ? (
                    <div className="mt-2">
                      <p className="font-display text-[0.72rem] tracking-[0.14em] text-ink uppercase">UNLOCKED — EXPEDITION AVAILABLE</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        The Origin is the first accessible universe. Proceed to the Solar System expedition map.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <p className="font-display text-[0.72rem] tracking-[0.14em] text-magenta uppercase">LOCKED</p>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        This universe is recorded in the I.E.A. archive but is not accessible in this expedition build.
                      </p>
                    </div>
                  )}
                </div>

                {notice ? (
                  <div className="mt-4 border border-magenta/35 bg-magenta/8 p-4">
                    {notice.split("\n").map((line) => (
                      <p key={line} className="font-display text-[0.62rem] tracking-[0.16em] text-magenta uppercase">{line}</p>
                    ))}
                  </div>
                ) : null}

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleEnter}
                    className={`inline-flex items-center gap-2 border px-6 py-3 font-display text-[0.62rem] tracking-[0.22em] uppercase transition-colors ${canAccessUniverse(selectedUniverse.id) ? "border-cyan bg-cyan/15 text-cyan hover:bg-cyan hover:text-void" : "border-line text-dim hover:border-magenta/50 hover:text-magenta"}`}
                  >
                    <Globe2 aria-hidden="true" className="size-4" />
                    {canAccessUniverse(selectedUniverse.id) ? "Begin expedition" : "Access restricted"}
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
