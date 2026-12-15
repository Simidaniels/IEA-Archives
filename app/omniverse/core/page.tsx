import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OmniverseCoreRoot } from "@/components/omniverse/core/OmniverseCoreRoot";

export const metadata: Metadata = {
  title: "The Omniverse Core",
  description:
    "A live holographic Omniverse intelligence structure. Continuously animated, interactive, and observed through the I.E.A. interface.",
};

export default function OmniverseCorePage() {
  return (
    <div className="relative h-svh w-screen overflow-hidden bg-[#03050B]">
      <div className="absolute inset-0">
        <OmniverseCoreRoot />
      </div>

      {/* Back control */}
      <div className="absolute left-4 top-4 z-20 sm:left-6 sm:top-6">
        <Link
          href="/omniverse"
          aria-label="Back to Omniverse"
          title="Back to Omniverse"
          className="inline-flex size-10 items-center justify-center border border-[#FF9D00]/25 bg-[#03050B]/35 text-[#FFC247]/80 backdrop-blur-md transition-colors hover:border-[#FF9D00]/60 hover:bg-[#FF9D00]/[0.06] hover:text-[#FFC247] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9D00]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </div>
  );
}
