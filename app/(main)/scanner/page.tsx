import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { RealityScanner } from "@/components/scanner/reality-scanner";

export const metadata: Metadata = {
  title: "Reality Scanner",
  description: "Scan fictional regions of the multiverse for energy signatures, dimensional instability, ancient technology and unregistered gateways.",
};

export default function ScannerPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Reality Scanner"
        eyebrow="Survey instrument"
        title="Reality scanner"
        description="Run a survey sweep over an unexplored region. Returns are classified by the analysis cell and logged to your explorer record. The scanner reads local archive data only."
        classification="RESTRICTED"
        meta="06 regions · local dataset"
      />
      <div className="mt-10">
        <RealityScanner />
      </div>
    </div>
  );
}
