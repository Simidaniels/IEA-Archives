import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { SignalDecoder, type DecoderSignal } from "@/components/decoder/signal-decoder";
import { transmissions } from "@/lib/data";

export const metadata: Metadata = {
  title: "Signal Decoder",
  description: "Inspect and decode fictional I.E.A. transmissions with a technical workstation interface.",
};

export default function DecoderPage() {
  const signals: DecoderSignal[] = transmissions.map((transmission) => ({
    id: transmission.id,
    signalId: transmission.signalId,
    name: transmission.name,
    origin: transmission.origin,
    strength: transmission.strength,
    translationStatus: transmission.translationStatus,
    decoded: transmission.decoded,
    threat: transmission.threat,
    frequency: transmission.frequency,
    raw: transmission.raw,
  }));

  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Signal Decoder"
        eyebrow="Technical workstation"
        title="Signal decoder"
        description="Select an intercepted transmission, run the decode sequence and watch the message resolve. Raw signal notation is shown exactly as archived, including the corrupted sections."
        classification="RESTRICTED"
        meta="08 signals · local archive"
      />
      <div className="mt-10">
        <SignalDecoder signals={signals} />
      </div>
    </div>
  );
}
