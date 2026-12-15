"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { VoidExitButton } from "./void-exit";
import { OmniverseSearch } from "./omniverse-search";
import { cn } from "@/lib/utils";

interface OmniNavItem {
  href: string;
  label: string;
}

const GROUPS: { label: string; items: OmniNavItem[] }[] = [
  {
    label: "Omniverse",
    items: [
      { href: "/omniverse", label: "Overview" },
      { href: "/omniverse/arrival", label: "The Arrival" },
      { href: "/omniverse/explorer", label: "Omniverse Explorer" },
    ],
  },
  {
    label: "Discoveries",
    items: [
      { href: "/omniverse/structures", label: "Unknown Structures" },
      { href: "/omniverse/entities", label: "Unidentified Entities" },
      { href: "/omniverse/locations", label: "Unknown Locations" },
      { href: "/omniverse/phenomena", label: "Unexplained Phenomena" },
    ],
  },
  {
    label: "Investigations",
    items: [
      { href: "/omniverse/observations", label: "Observation Records" },
      { href: "/omniverse/expedition-logs", label: "Expedition Logs" },
      { href: "/omniverse/signals", label: "Signal Records" },
      { href: "/omniverse/unresolved", label: "Unresolved Cases" },
    ],
  },
  {
    label: "Restricted",
    items: [
      { href: "/omniverse/presence", label: "The Presence" },
      { href: "/omniverse/other-arrival", label: "The Other Arrival" },
      { href: "/omniverse/forbidden", label: "Forbidden Observations" },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/omniverse") return pathname === "/omniverse";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Standalone Omniverse navigation: identity, four compact click-dropdown
 * groups (desktop), collapsible groups (mobile), and the EXIT OMNIVERSE
 * control. No horizontal scrolling anywhere â€” groups collapse into
 * dropdowns instead of overflowing.
 */
export function OmniverseNav() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  const close = () => {
    setOpenGroup(null);
    setMobileOpen(false);
  };

  /* Close dropdowns on Escape or pointer-down outside the nav. */
  useEffect(() => {
    if (!openGroup && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpenGroup(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [openGroup, mobileOpen]);

  return (
    <div ref={navRef} className="fixed inset-x-0 top-0 z-50 border-b border-violet/30 bg-black/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-[var(--gutter)]">
        <Link href="/omniverse" className="flex shrink-0 items-baseline gap-2.5" aria-label="Omniverse overview">
          <span aria-hidden="true" className="size-2 rotate-45 bg-violet shadow-[0_0_12px_rgba(139,92,246,0.9)]" />
          <span className="font-display text-sm tracking-[0.3em] text-ink uppercase">Omniverse</span>
          <span className="hidden font-display text-[0.5rem] tracking-[0.22em] text-dim uppercase md:inline">
            Beyond the Archive
          </span>
        </Link>

        {/* Desktop dropdown groups â€” compact by design, fits from lg up. */}
        <nav aria-label="Omniverse navigation" className="hidden lg:block">
          <ul className="flex items-center gap-0.5">
            {GROUPS.map((group) => {
              const expanded = openGroup === group.label;
              const groupActive = group.items.some((item) => isActive(pathname, item.href));
              return (
                <li key={group.label} className="relative">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-haspopup="true"
                    aria-controls={`omni-menu-${group.label.toLowerCase()}`}
                    onClick={() => setOpenGroup(expanded ? null : group.label)}
                    className={cn(
                      "relative flex items-center gap-1.5 whitespace-nowrap px-2.5 py-2 font-display text-[0.62rem] tracking-[0.16em] uppercase transition-colors",
                      groupActive || expanded ? "text-cyan" : "text-muted hover:text-ink",
                    )}
                  >
                    {group.label}
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("size-3 transition-transform duration-200", expanded && "rotate-180")}
                    />
                    {groupActive ? (
                      <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-px h-px bg-cyan shadow-[0_0_10px_#4de8ff]" />
                    ) : null}
                  </button>

                  <AnimatePresence>
                    {expanded ? (
                      <motion.div
                        key={group.label}
                        id={`omni-menu-${group.label.toLowerCase()}`}
                        role="menu"
                        aria-label={group.label}
                        initial={reduced ? false : { opacity: 0, y: -6, x: "-50%" }}
                        animate={{ opacity: 1, y: 0, x: "-50%" }}
                        exit={reduced ? undefined : { opacity: 0, y: -6, x: "-50%" }}
                        transition={{ duration: 0.16 }}
                        className="absolute top-full left-1/2 z-50 mt-1.5 w-60 border border-violet/40 bg-black/95 p-1.5 shadow-[0_18px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl"
                      >
                        <ul>
                          {group.items.map((item) => {
                            const active = isActive(pathname, item.href);
                            return (
                              <li key={item.href}>
                                <Link
                                  href={item.href}
                                  role="menuitem"
                                  onClick={close}
                                  aria-current={active ? "page" : undefined}
                                  className={cn(
                                    "block border-l-2 px-3 py-2 font-display text-[0.62rem] tracking-[0.14em] uppercase transition-colors",
                                    active
                                      ? "border-cyan bg-cyan/10 text-cyan"
                                      : "border-transparent text-muted hover:border-violet hover:bg-violet/10 hover:text-ink",
                                  )}
                                >
                                  {item.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <OmniverseSearch />
          <VoidExitButton variant="nav" />
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="omniverse-mobile-nav"
            aria-label={mobileOpen ? "Close Omniverse navigation" : "Open Omniverse navigation"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex size-10 items-center justify-center border border-line text-ink transition-colors hover:border-violet hover:text-violet lg:hidden"
          >
            {mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile panel: collapsible groups, vertically scrollable. */}
      {mobileOpen ? (
        <nav
          id="omniverse-mobile-nav"
          aria-label="Omniverse navigation (mobile)"
          className="max-h-[calc(100svh-3.5rem)] overflow-y-auto border-t border-violet/25 bg-black/95 px-[var(--gutter)] py-4 lg:hidden"
        >
          {GROUPS.map((group) => {
            const expanded = mobileGroup === group.label;
            const groupActive = group.items.some((item) => isActive(pathname, item.href));
            return (
              <div key={group.label} className="border-b border-line/70 last:border-b-0">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`omni-mobile-${group.label.toLowerCase()}`}
                  onClick={() => setMobileGroup(expanded ? null : group.label)}
                  className={cn(
                    "flex w-full items-center justify-between py-3.5 font-display text-[0.68rem] tracking-[0.22em] uppercase transition-colors",
                    groupActive || expanded ? "text-cyan" : "text-ink",
                  )}
                >
                  {group.label}
                  <ChevronDown
                    aria-hidden="true"
                    className={cn("size-4 transition-transform duration-200", expanded && "rotate-180")}
                  />
                </button>
                {expanded ? (
                  <ul id={`omni-mobile-${group.label.toLowerCase()}`} className="pb-3">
                    {group.items.map((item) => {
                      const active = isActive(pathname, item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={close}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "block border-l-2 px-3 py-2.5 font-display text-sm tracking-[0.1em] uppercase transition-colors",
                              active
                                ? "border-cyan bg-cyan/10 text-cyan"
                                : "border-transparent text-muted hover:text-ink",
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </nav>
      ) : null}
    </div>
  );
}




