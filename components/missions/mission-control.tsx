import Link from "next/link";
import { ArrowUpRight, Radio } from "lucide-react";
import type { Mission } from "@/lib/types";
import { StatusPill } from "@/components/ui/badges";

const STATUS_ORDER = ["ACTIVE", "PLANNING", "COMPLETED", "CLASSIFIED", "CONTACT LOST"];

const STATUS_DOT: Record<string, string> = {
  ACTIVE: "bg-cyan",
  PLANNING: "bg-[#ffb37a]",
  COMPLETED: "bg-[#7fe1a8]",
  CLASSIFIED: "bg-magenta",
  "CONTACT LOST": "bg-[#ff6b6b]",
};

function commander(team: string): string {
  const first = team.split("·")[0]?.trim() ?? team;
  return first.startsWith("Lead ") ? first.replace(/^Lead\s+/, "") : first;
}

/** Operations board: statuses, launch order and case-file links for every mission. */
export function MissionControl({ missions }: { missions: Mission[] }) {
  const counts = missions.reduce<Record<string, number>>((acc, mission) => {
    acc[mission.status] = (acc[mission.status] ?? 0) + 1;
    return acc;
  }, {});
  const ordered = [...missions].sort((a, b) => a.launched.localeCompare(b.launched) || a.id.localeCompare(b.id));

  return (
    <section aria-labelledby="mission-control-title" className="border border-line bg-abyss/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h2 id="mission-control-title" className="flex items-center gap-2 font-display text-[0.55rem] tracking-[0.22em] uppercase text-cyan">
          <Radio aria-hidden="true" className="size-3.5" /> Mission control · operations board
        </h2>
        <p className="font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">
          {ordered.length} files · {counts.ACTIVE ?? 0} active · {counts["CONTACT LOST"] ?? 0} lost
        </p>
      </div>

      <ul className="hidden divide-y divide-line md:block">
        {ordered.map((mission) => (
          <li key={mission.id}>
            <Link
              href={`/missions/${mission.slug}`}
              className="group grid grid-cols-[6.5rem_minmax(0,1fr)_10rem_7.5rem_2rem] items-center gap-4 px-4 py-3 transition-colors hover:bg-cyan/5"
            >
              <span className="flex items-center gap-2 font-mono text-[0.6rem] text-cyan/80">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${STATUS_DOT[mission.status] ?? "bg-line"}`} />
                {mission.id}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-[0.85rem] text-ink transition-colors group-hover:text-cyan">
                  {mission.name}
                </span>
                <span className="mt-0.5 block truncate text-[0.62rem] uppercase tracking-[0.12em] text-dim">
                  {mission.designation}
                </span>
              </span>
              <span className="truncate text-xs text-muted">{commander(mission.team)}</span>
              <span className="text-[0.62rem] uppercase tracking-[0.12em] text-dim">{mission.launched}</span>
              <ArrowUpRight aria-hidden="true" className="size-3.5 justify-self-end text-dim transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan" />
            </Link>
          </li>
        ))}
      </ul>

      <ul className="divide-y divide-line md:hidden">
        {ordered.map((mission) => (
          <li key={mission.id}>
            <Link href={`/missions/${mission.slug}`} className="group flex flex-col gap-2 p-4 transition-colors hover:bg-cyan/5">
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-mono text-[0.6rem] text-cyan/80">
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${STATUS_DOT[mission.status] ?? "bg-line"}`} />
                  {mission.id} · {mission.launched}
                </span>
                <StatusPill status={mission.status} />
              </span>
              <span className="font-display text-base text-ink transition-colors group-hover:text-cyan">{mission.name}</span>
              <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.62rem] uppercase tracking-[0.12em] text-dim">
                <span>{commander(mission.team)}</span>
                <span>Threat · {mission.threat}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">
        {STATUS_ORDER.filter((status) => (counts[status] ?? 0) > 0).map((status) => (
          <span key={status} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-1 rounded-full ${STATUS_DOT[status] ?? "bg-line"}`} />
            {status} · {counts[status]}
          </span>
        ))}
      </div>
    </section>
  );
}
