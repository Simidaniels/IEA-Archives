import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Gavel, ScrollText, Vote } from "lucide-react";
import { PageHeader } from "@/components/sections/page-header";
import { ClearanceBadge } from "@/components/ui/badges";
import { getRecord, recordHref } from "@/lib/data";
import { senateTreaties, senateVotes } from "@/lib/data/trade";

export const metadata: Metadata = {
  title: "Continuum Senate",
  description:
    "The fictional Continuum Senate: treaties, motions and voting records between civilizations and factions of the multiverse.",
};

function resolve(id: string): { name: string; href?: string } {
  if (id === "I.E.A.") return { name: "I.E.A." };
  const hit = getRecord(id);
  if (!hit) return { name: id };
  return { name: hit.record.name, href: recordHref(hit.type, hit.record.slug) };
}

function MemberLink({ id }: { id: string }) {
  const member = resolve(id);
  if (!member.href) {
    return <span className="border border-line px-2 py-1 text-[0.62rem] text-muted">{member.name}</span>;
  }
  return (
    <Link
      href={member.href}
      className="border border-line px-2 py-1 text-[0.62rem] text-muted transition-colors hover:border-cyan/50 hover:text-cyan"
    >
      {member.name}
    </Link>
  );
}

export default function SenatePage() {
  const passed = senateVotes.filter((vote) => vote.result.startsWith("PASSED")).length;
  const failed = senateVotes.length - passed;

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Senate"
        eyebrow="Interstate governance"
        title="The Continuum Senate"
        description="A deliberative body of civilizations, factions and blocs that agrees on very little and records all of it. Treaties are ratified, motions fail, and the minutes are the closest thing the multiverse has to a shared history."
        classification="RESTRICTED"
        meta="Session records - Cycle 09 / 2857"
      />

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Treaties on file", value: String(senateTreaties.length), hint: "ratified or in force" },
          { label: "Recorded motions", value: String(senateVotes.length), hint: "2853 to 2857" },
          { label: "Motions passed", value: String(passed), hint: "carried" },
          { label: "Motions failed", value: String(failed), hint: "not carried" },
        ].map((stat) => (
          <div key={stat.label} className="bg-abyss/80 p-4">
            <p className="font-display text-[0.5rem] tracking-[0.18em] uppercase text-dim">{stat.label}</p>
            <p className="mt-1 font-display text-2xl text-ink">{stat.value.padStart(2, "0")}</p>
            <p className="mt-1 text-[0.62rem] uppercase tracking-[0.14em] text-dim">{stat.hint}</p>
          </div>
        ))}
      </div>

      <section aria-labelledby="treaties-title" className="mt-12">
        <div className="flex items-center gap-3">
          <ScrollText aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="treaties-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Treaties and accords
          </h2>
        </div>
        <ul className="mt-5 grid gap-4 lg:grid-cols-2">
          {senateTreaties.map((treaty) => (
            <li key={treaty.id} className="border border-line bg-abyss/60 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">{treaty.id}</p>
                  <h3 className="mt-1 font-display text-lg text-ink">{treaty.name}</h3>
                </div>
                <ClearanceBadge level="RESTRICTED" />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">{treaty.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {treaty.parties.map((party) => (
                  <MemberLink key={party} id={party} />
                ))}
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-px border border-line bg-line">
                <div className="bg-void/60 p-3">
                  <dt className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">Status</dt>
                  <dd className="mt-1 text-xs text-ink">{treaty.status}</dd>
                </div>
                <div className="bg-void/60 p-3">
                  <dt className="font-display text-[0.48rem] tracking-[0.16em] uppercase text-dim">Signed</dt>
                  <dd className="mt-1 text-xs text-ink">{treaty.signed}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="votes-title" className="mt-14">
        <div className="flex items-center gap-3">
          <Vote aria-hidden="true" className="size-4 text-cyan" />
          <h2 id="votes-title" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
            Voting record
          </h2>
        </div>
        <ul className="mt-5 divide-y divide-line border border-line">
          {senateVotes.map((vote) => {
            const forCount = vote.for.length;
            const againstCount = vote.against.length;
            const abstainCount = vote.abstained.length;
            const total = Math.max(1, forCount + againstCount + abstainCount);
            const carried = vote.result.startsWith("PASSED");
            return (
              <li key={vote.id} className="bg-abyss/50 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-[0.52rem] tracking-[0.2em] uppercase text-dim">
                      {vote.id} - {vote.date}
                    </p>
                    <h3 className="mt-1 font-display text-base text-ink">{vote.motion}</h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-display text-[0.52rem] tracking-[0.18em] uppercase ${
                      carried ? "border-cyan/40 text-cyan" : "border-magenta/40 text-magenta"
                    }`}
                  >
                    <Gavel aria-hidden="true" className="size-3" />
                    {carried ? "Carried" : "Not carried"}
                  </span>
                </div>

                <div className="mt-3 flex h-1.5 overflow-hidden bg-line" aria-hidden="true">
                  <span className="bg-cyan" style={{ width: `${(forCount / total) * 100}%` }} />
                  <span className="bg-magenta/70" style={{ width: `${(againstCount / total) * 100}%` }} />
                  <span className="bg-dim/60" style={{ width: `${(abstainCount / total) * 100}%` }} />
                </div>
                <p className="mt-2 font-display text-[0.5rem] tracking-[0.16em] uppercase text-dim">
                  {forCount} for - {againstCount} against - {abstainCount} abstained
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: "For", ids: vote.for, tone: "text-cyan" },
                    { label: "Against", ids: vote.against, tone: "text-magenta" },
                    { label: "Abstained", ids: vote.abstained, tone: "text-dim" },
                  ].map((bloc) => (
                    <div key={bloc.label}>
                      <p className={`font-display text-[0.5rem] tracking-[0.18em] uppercase ${bloc.tone}`}>
                        {bloc.label}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {bloc.ids.length === 0 ? <span className="text-[0.62rem] text-dim">None</span> : null}
                        {bloc.ids.map((id) => (
                          <MemberLink key={id} id={id} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-4 border-l border-cyan/40 pl-3 text-xs leading-relaxed text-muted">{vote.note}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-line bg-void/50 p-5">
        <p className="max-w-2xl text-xs leading-relaxed text-muted">
          The Senate is a fictional institution. Every vote, treaty and party on this page is local
          narrative data. No real organisation, government or payment system is represented.
        </p>
        <Link
          href="/factions"
          className="group inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 font-display text-[0.58rem] tracking-[0.2em] uppercase text-ink transition-colors hover:border-cyan hover:text-cyan"
        >
          Faction register
          <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
