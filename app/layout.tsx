import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { bodyFont, displayFont } from "@/lib/fonts";
import { site } from "@/lib/site";
import { MotionProvider } from "@/components/ui/motion-provider";
import { ExplorerProvider } from "@/components/explorer/explorer-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} · Interdimensional Exploration Agency`,
    template: `%s · ${site.shortName} Archive`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.agency }],
  keywords: [
    "science fiction",
    "multiverse",
    "interdimensional agency",
    "worldbuilding",
    "space exploration",
    "fictional archive",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} · Interdimensional Exploration Agency`,
    description: site.description,
    images: [{ url: "/images/hero-nebula.jpg", width: 1200, height: 630, alt: "A deep-space nebula lit in cyan and violet" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · Interdimensional Exploration Agency`,
    description: site.description,
    images: ["/images/hero-nebula.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#02030a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/**
 * Minimal root layout: fonts, global styles and the shared providers only.
 * Environment chrome is owned by the route-group layouts below it — the
 * main archive layout (`app/(main)/layout.tsx`) and the Omniverse layout
 * (`app/omniverse/layout.tsx`) never render at the same time.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`} data-scroll-behavior="smooth">
      <body className="min-h-svh antialiased">
        <ExplorerProvider>
          <MotionProvider>{children}</MotionProvider>
        </ExplorerProvider>
      </body>
    </html>
  );
}
