"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

function isModifiedEvent(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function isInternalNavigation(anchor: HTMLAnchorElement, currentUrl: URL): boolean {
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  const href = anchor.getAttribute("href");
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;

  try {
    const nextUrl = new URL(anchor.href, currentUrl.href);
    if (nextUrl.origin !== currentUrl.origin) return false;
    // Same-document hash/navigation changes shouldn't trigger the bar.
    if (
      nextUrl.pathname === currentUrl.pathname &&
      nextUrl.search === currentUrl.search &&
      nextUrl.hash !== currentUrl.hash
    ) {
      return false;
    }
    if (nextUrl.pathname === currentUrl.pathname && nextUrl.search === currentUrl.search) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * A thin, sci-fi flavored route progress bar that gives immediate feedback
 * when a user clicks an internal link. It completes when the pathname changes.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const [completing, setCompleting] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const completeRef = useRef<number | null>(null);
  const lastPathRef = useRef(pathname);

  const clearTimers = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    if (completeRef.current) window.clearTimeout(completeRef.current);
    timeoutRef.current = null;
    completeRef.current = null;
  };

  const finish = () => {
    clearTimers();
    setCompleting(true);
    setActive(false);
    completeRef.current = window.setTimeout(() => {
      setCompleting(false);
    }, 320);
  };

  useEffect(() => {
    if (lastPathRef.current !== pathname) {
      lastPathRef.current = pathname;
      // Finish the bar when the route actually changes.
      finish();
    }
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (isModifiedEvent(event)) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.dataset.noRouteProgress === "true") return;
      if (!isInternalNavigation(anchor, new URL(window.location.href))) return;

      clearTimers();
      setCompleting(false);
      setActive(true);

      // Safety: never leave the bar stuck if navigation is cancelled/client-only.
      timeoutRef.current = window.setTimeout(() => {
        finish();
      }, 10000);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-[80] h-[2px] overflow-hidden transition-opacity duration-200",
        active || completing ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        className={cn(
          "h-full w-full origin-left bg-gradient-to-r from-cyan/0 via-cyan to-rose/70 shadow-[0_0_16px_rgba(77,232,255,0.75)]",
          active && "animate-route-progress",
          !active && completing && "translate-x-0 scale-x-100 transition-[transform,opacity] duration-300 ease-out",
          !active && !completing && "-translate-x-full scale-x-50",
        )}
      />
      {/* Soft glow bloom under the bar */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-10 bg-[radial-gradient(ellipse_at_top,rgba(77,232,255,0.18),transparent_70%)] transition-opacity duration-300",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
