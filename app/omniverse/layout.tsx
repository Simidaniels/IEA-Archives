import type { ReactNode } from "react";
import { OmniverseShell } from "@/components/omniverse/omniverse-shell";

/**
 * Omniverse layout: standalone navigation and footer for /omniverse and
 * child routes. The Core page uses a full-screen immersive shell without
 * nav/footer.
 */
export default function OmniverseLayout({ children }: { children: ReactNode }) {
  return <OmniverseShell>{children}</OmniverseShell>;
}
