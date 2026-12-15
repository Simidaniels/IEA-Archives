import type { Metadata } from "next";
import { PageHeader } from "@/components/sections/page-header";
import { ExplorerProfile } from "@/components/explorer/explorer-profile";

export const metadata: Metadata = {
  title: "Explorer Identity",
  description: "Your local I.E.A. explorer profile: clearance, discoveries, completed story chapters, scans and achievements.",
};

export default function ExplorerPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-10 pb-16">
      <PageHeader
        section="Explorer Identity"
        eyebrow="Personal agency profile"
        title="Explorer identity"
        description="Your progress through this archive, stored only in this browser. Discoveries unlock as you explore routes, scan regions, read case evidence and make narrative choices."
        classification="RESTRICTED"
        meta="Local browser record · not an account"
      />
      <div className="mt-10">
        <ExplorerProfile />
      </div>
    </div>
  );
}
