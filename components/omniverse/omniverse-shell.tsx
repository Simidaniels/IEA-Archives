"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { OmniverseNav } from "@/components/omniverse/omniverse-nav";
import { OmniverseFooter } from "@/components/omniverse/omniverse-footer";

export function OmniverseShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isCore = pathname === "/omniverse/core";

  if (isCore) {
    return (
      <main id="omniverse-content" tabIndex={-1} className="h-svh w-screen overflow-hidden bg-[#03050B]">
        {children}
      </main>
    );
  }

  return (
    <>
      <OmniverseNav />
      <main id="omniverse-content" tabIndex={-1} className="min-h-[60svh] pt-14">
        {children}
      </main>
      <OmniverseFooter />
    </>
  );
}
