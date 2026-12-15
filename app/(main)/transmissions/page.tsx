import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Transmissions",
  description: "Intercepted transmissions from unregistered realities: signal identifiers, origins, decoded messages and translation status.",
};

export default function TransmissionsPage() {
  return (
    <CollectionView
      type="transmission"
      sectionLabel="Transmissions"
      eyebrow="Signal intercepts"
      title="Transmission log"
      description="Signals received by the analysis cell, filed with origin classification, strength and translation status. Some are addressed to nobody. Some are addressed to us."
      statement="Carrier Zero remains the only transmission whose final 0.3 seconds have never been read."
      tags={["intercepts", "signals", "decoding", "unresolved"]}
    />
  );
}
