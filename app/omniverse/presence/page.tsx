import type { Metadata } from "next";
import Link from "next/link";
import { RealmHeader } from "@/components/omniverse/realm-header";
import { realmLink } from "@/lib/omniverse";

export const metadata: Metadata = {
  title: "The Presence",
  description:
    "The Omniverse's central open question: the message arrived before its sender can be located. Five theories, none established, all filed.",
};

const THEORIES: { title: string; text: string }[] = [
  {
    title: "Something is observing the vessel",
    text: "The Second Observer (UEN-002) and the coordination across instruments (UEN-007) behave like attention. Attention implies an attender. No attender has been detected by any instrument, including the ones the attention appears to use.",
  },
  {
    title: "The environment reacts to observation",
    text: "The Unprompted Rest (UPH-008), the cataloguing effects elsewhere in the expedition's experience, and the Census Wall's responsiveness all suggest the region answers being watched — the way a still lake answers a stone, without deciding to.",
  },
  {
    title: "The message is a memory from another expedition",
    text: "The Other Arrival file (OVD-006's successor evidence, UOB-002, SIG-004) contains preparations that predate the Wayfarer's arrival. If a previous expedition crossed, its closest remaining artefact may be the greeting itself, kept like a harbour light.",
  },
  {
    title: "The structure already knew the ship would arrive",
    text: "The harbour prepared for a manifest, letters addressed before berths, a census updated before transfers: the environment's readiness is the evidence. Whether readiness is prophecy, recording, or architecture is precisely what cannot be established from inside.",
  },
  {
    title: "The message was not intended for the spacecraft at all",
    text: "The expedition may have been the occasion, not the addressee. A signal that predates its receivers (SIG-004) and a rest that ends every transmission (UPH-008) suggest traffic the Wayfarer overhears rather than receives. The archivist's note stands: overhearing is still a relationship.",
  },
];

const EVIDENCE_IDS = ["UEN-002", "UEN-007", "UPH-008", "SIG-001", "SIG-002", "UST-003"] as const;

export default function PresencePage() {
  return (
    <div className="mx-auto max-w-[1100px] px-[var(--gutter)] pt-10 pb-16">
      <RealmHeader
        section="Restricted"
        eyebrow="The Presence"
        title="The Presence"
        description="After crossing, the Wayfarer received one message with no identifiable sender, channel or intent. This dossier collects what the expedition knows about it — which is, after six cycles, chiefly how much it does not know."
        classification="FORBIDDEN"
        meta="Central mystery · unresolved by design"
      />

      <blockquote className="mt-10 border border-violet/40 bg-black/80 px-5 py-10 text-center">
        <p className="font-display text-2xl tracking-[0.3em] text-ink uppercase sm:text-3xl">
          IT KNOWS YOU ARE HERE.
        </p>
        <cite className="mt-3 block font-mono text-[0.62rem] tracking-[0.2em] text-dim uppercase not-italic">
          Crossing terminus · source unidentified · intent unestablished
        </cite>
      </blockquote>

      <section aria-labelledby="presence-theories" className="mt-10">
        <h2 id="presence-theories" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
          Five theories, none established
        </h2>
        <ol className="mt-4 space-y-3">
          {THEORIES.map((theory, index) => (
            <li key={theory.title} className="border border-violet/25 bg-black/60 p-4">
              <p className="font-display text-sm text-ink">
                <span className="mr-2 text-[0.62rem] text-violet-300">{String(index + 1).padStart(2, "0")}</span>
                {theory.title}
              </p>
              <p className="mt-1.5 text-sm leading-[1.9] text-muted">{theory.text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-dim">
          The archive does not rank these theories. Ranking implies a favourite, and the expedition&apos;s
          archivist has minuted that favouring one is how the region files its next coincidence. The
          PRESENCE storyline (chapters 06–08) follows each theory to the point where the evidence stops —
          which is, in every case, respectably soon.
        </p>
      </section>

      <section aria-labelledby="presence-evidence" className="mt-10">
        <h2 id="presence-evidence" className="font-display text-xs tracking-[0.26em] uppercase text-cyan">
          Evidence threads
        </h2>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {EVIDENCE_IDS.map((id) => {
            const link = realmLink(id);
            return link ? (
              <li key={id}>
                <Link
                  href={link.href}
                  className="border border-violet/40 px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-cyan hover:text-cyan"
                >
                  {link.name} ({id})
                </Link>
              </li>
            ) : null;
          })}
        </ul>
        <p className="mt-4 text-sm leading-[1.9] text-muted">
          Settlement status: <span className="text-ink">UNRESOLVED</span>. The Omniverse does not owe the
          visitor an explanation, and this dossier does not manufacture one.{" "}
          <Link href="/omniverse/storyline" className="text-cyan underline underline-offset-4 hover:text-ink">
            Read the PRESENCE storyline
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
