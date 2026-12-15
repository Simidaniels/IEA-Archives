import type { Metadata } from "next";
import { CollectionView } from "@/components/sections/collection-view";

export const metadata: Metadata = {
  title: "Gateways",
  description: "Dimensional gateways, wormhole networks, unstable passages and restricted thresholds of the I.E.A. archive.",
};

export default function GatewaysPage() {
  return (
    <CollectionView
      type="gateway"
      sectionLabel="Gateways"
      eyebrow="Dimensional travel network"
      title="Gateway registry"
      description="Every confirmed aperture between realities, with stability ratings and travel status. Open gateways include a transit console; restricted ones explain the refusal."
      statement="Two gateways currently permit supervised transit. The rest are restricted, unstable, sealed or unknown."
      tags={["thresholds", "stability", "transit", "restricted"]}
    />
  );
}
