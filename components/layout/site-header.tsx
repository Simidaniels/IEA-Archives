"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { homeNav, navGroups, site } from "@/lib/site";
import { GlobalSearch } from "@/components/ui/global-search";
import { cn } from "@/lib/utils";
import { AgencyMark } from "./agency-mark";
import { NavPendingInline, NavPendingSignal } from "./nav-link";
import { RouteProgress } from "./route-progress";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function groupIsActive(pathname: string, items: { href: string }[]): boolean {
  return items.some((item) => isActive(pathname, item.href));
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpenGroup, setMobileOpenGroup] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const [lastPath, setLastPath] = useState(pathname);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpenGroup(null);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointer = (event: PointerEvent) => {
      if (mobileNavRef.current && !mobileNavRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!openGroup) return;
    const onPointer = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) setOpenGroup(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenGroup(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [openGroup]);

  const activeGroup = navGroups.find((group) => group.label === openGroup);

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-void/80 backdrop-blur-xl">
      <RouteProgress />
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-[var(--gutter)] lg:h-[4.5rem]">
        <Link href="/" aria-label={`${site.name} home`} className="group flex shrink-0 items-center gap-3">
          <AgencyMark className="size-8 transition-transform duration-500 group-hover:rotate-[18deg] lg:size-9" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-sm tracking-[0.24em] text-ink">I.E.A.</span>
            <span className="mt-1 hidden font-display text-[0.5rem] tracking-[0.28em] text-dim uppercase sm:block">
              Multiverse Archive
            </span>
          </span>
        </Link>

        <nav ref={navRef} aria-label="Primary navigation" className="hidden xl:block">
          <ul className="flex items-center gap-0.5">
            <li>
              <Link
                href={homeNav.href}
                aria-current={isActive(pathname, homeNav.href) ? "page" : undefined}
                className={cn(
                  "relative flex items-center whitespace-nowrap px-3 py-2 font-display text-[0.62rem] tracking-[0.16em] uppercase transition-colors",
                  isActive(pathname, homeNav.href) ? "text-cyan" : "text-muted hover:text-ink",
                )}
              >
                <span>Home</span>
                <NavPendingSignal />
              </Link>
            </li>
            {navGroups.map((group) => {
              const active = groupIsActive(pathname, group.items);
              const expanded = openGroup === group.label;
              return (
                <li key={group.label} className="relative">
                  <button
                    type="button"
                    onClick={() => setOpenGroup(expanded ? null : group.label)}
                    aria-expanded={expanded}
                    aria-controls={`menu-${group.code}`}
                    className={cn(
                      "relative flex items-center gap-1.5 whitespace-nowrap px-2.5 py-2 font-display text-[0.62rem] tracking-[0.16em] uppercase transition-colors",
                      active || expanded ? "text-cyan" : "text-muted hover:text-ink",
                    )}
                  >
                    {group.label}
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("size-3 transition-transform duration-200", expanded && "rotate-180")}
                    />
                    {active ? (
                      <span aria-hidden="true" className="absolute inset-x-2.5 -bottom-px h-px bg-cyan shadow-[0_0_10px_#4de8ff]" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>

          <AnimatePresence>
            {activeGroup ? (
              <motion.div
                key={activeGroup.label}
                id={`menu-${activeGroup.code}`}
                initial={reduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="absolute inset-x-0 top-full border-b border-line bg-void/97 backdrop-blur-2xl"
              >
                <div className="mx-auto grid max-w-[1440px] gap-8 px-[var(--gutter)] py-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
                  <div>
                    <p className="font-display text-[0.52rem] tracking-[0.24em] uppercase text-cyan">
                      Division {activeGroup.code}
                    </p>
                    <p className="mt-2 font-display text-2xl text-ink">{activeGroup.label}</p>
                    <p className="mt-3 text-xs leading-relaxed text-muted">{activeGroup.blurb}</p>
                    <p className="mt-5 font-display text-[0.5rem] tracking-[0.2em] uppercase text-dim">
                      {activeGroup.items.length} destinations
                    </p>
                  </div>
                  <ul className="grid content-start gap-1 sm:grid-cols-2 lg:grid-cols-3">
                    {activeGroup.items.map((item) => {
                      const active = isActive(pathname, item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "group relative flex h-full flex-col gap-1 border border-transparent px-3 py-2.5 transition-colors hover:border-line hover:bg-abyss/60",
                              active && "border-line bg-abyss/60",
                            )}
                          >
                            <span className="flex items-baseline gap-2">
                              <span className="font-display text-[0.5rem] tracking-[0.16em] text-dim">
                                {item.code}
                              </span>
                              <span
                                className={cn(
                                  "font-display text-[0.72rem] tracking-[0.06em] uppercase transition-colors group-hover:text-cyan",
                                  active ? "text-cyan" : "text-ink",
                                )}
                              >
                                {item.label}
                              </span>
                            </span>
                            {item.note ? (
                              <span className="text-[0.65rem] leading-relaxed text-dim">{item.note}</span>
                            ) : null}
                            <NavPendingSignal />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </nav>

        <div className="flex items-center gap-3">
          <GlobalSearch />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close navigation" : "Open navigation"}
            className="flex size-10 items-center justify-center border border-line text-ink transition-colors hover:border-cyan hover:text-cyan xl:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>
    </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-navigation"
            ref={mobileNavRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] overflow-y-auto bg-void/97 backdrop-blur-2xl xl:hidden"
          >
            <div className="flex h-16 items-center justify-between px-[var(--gutter)]">
              <div className="flex items-center gap-2">
                <AgencyMark className="size-7" />
                <span className="font-display text-xs tracking-[0.22em] text-dim uppercase">I.E.A.</span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation"
                className="flex size-10 items-center justify-center border border-line text-ink transition-colors hover:border-cyan hover:text-cyan"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation" className="px-[var(--gutter)] pb-16 pt-4">
              <ul className="flex flex-col">
                <motion.li
                  initial={reduced ? false : { opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0, duration: 0.3 }}
                  className="border-b border-line"
                >
                  <Link
                    href={homeNav.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(pathname, homeNav.href) ? "page" : undefined}
                    className={cn(
                      "relative flex items-baseline gap-4 py-4 font-display text-xl tracking-[0.08em] uppercase transition-colors",
                      isActive(pathname, homeNav.href) ? "text-cyan" : "text-ink hover:text-cyan",
                    )}
                  >
                    <span className="text-[0.6rem] tracking-[0.2em] text-dim">{homeNav.code}</span>
                    <span>Home</span>
                    <NavPendingInline />
                  </Link>
                </motion.li>
                {navGroups.map((group, i) => (
                  <motion.li
                    key={group.label}
                    initial={reduced ? false : { opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reduced ? 0 : (i + 1) * 0.04, duration: 0.35 }}
                    className="border-b border-line"
                  >
                    <div
                      onClick={() => setMobileOpenGroup(mobileOpenGroup === group.label ? null : group.label)}
                      className="cursor-pointer flex items-baseline gap-3 pt-5 pb-2"
                    >
                      <span className="font-display text-[0.55rem] tracking-[0.2em] text-dim">{group.code}</span>
                      <span className="font-display text-[0.6rem] tracking-[0.24em] uppercase text-cyan/80">{group.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={cn("size-3 transition-transform duration-200", mobileOpenGroup === group.label && "rotate-180")}
                      />
                    </div>
                    {mobileOpenGroup === group.label && (
                      <ul className="grid grid-cols-1 gap-x-4 gap-y-1 pb-4">
                        {group.items.map((item) => {
                          const active = isActive(pathname, item.href);
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => setOpen(false)}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                  "relative flex items-baseline gap-2 py-1.5 text-sm transition-colors",
                                  active ? "text-cyan" : "text-ink hover:text-cyan",
                                )}
                              >
                                <span className="text-[0.5rem] tracking-[0.14em] text-dim">{item.code}</span>
                                <span className="truncate">{item.label}</span>
                                <NavPendingInline />
                              </Link>
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </motion.li>
                ))}
              </ul>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
)
}