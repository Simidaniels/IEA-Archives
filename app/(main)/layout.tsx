import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FlightLauncher } from "@/components/layout/flight-launcher";
import { PageTransition } from "@/components/ui/page-transition";

/**
 * Main I.E.A. archive layout (route group `(main)` — the group segment does
 * not appear in URLs). Owns the archive header, cosmic background, page
 * transition and footer for every non-Omniverse route. Omniverse routes use
 * `app/omniverse/layout.tsx` instead; the two never nest.
 */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to archive content
      </a>
      <div aria-hidden="true" className="cosmic-background">
        <div className="cosmic-grid" />
      </div>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="min-h-[60svh] pt-16 lg:pt-[4.5rem]">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter />
      {/* Wayfarer flight-simulator launcher: main archive only — never in the Omniverse. */}
      <FlightLauncher />
    </>
  );
}
