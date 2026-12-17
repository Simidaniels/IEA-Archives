"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type NavLinkProps = ComponentProps<typeof Link> & {
  children: ReactNode;
  className?: string;
  activeClassName?: string;
  inactiveClassName?: string;
  active?: boolean;
  /** Shows a small inline pending indicator when navigation is in flight. */
  showPendingIndicator?: boolean;
};

/**
 * Navigation link that surfaces an immediate loading state via `useLinkStatus`,
 * so clicking a destination never feels inert while the route loads.
 */
export function NavLink({
  children,
  className,
  activeClassName,
  inactiveClassName,
  active = false,
  showPendingIndicator = true,
  ...props
}: NavLinkProps) {
  return (
    <Link
      {...props}
      aria-busy={undefined /* set by inner indicator via data attr on parent */}
      className={cn(className, active ? activeClassName : inactiveClassName)}
      data-nav-active={active ? "true" : undefined}
    >
      {children}
      {showPendingIndicator ? <NavPendingSignal /> : null}
    </Link>
  );
}

/**
 * Renders the pending feedback for the nearest parent `Link`.
 * Must be a descendant of a Next.js `<Link>`.
 */
export function NavPendingSignal() {
  const { pending } = useLinkStatus();

  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-2 -bottom-px h-px origin-left transition-all duration-300",
          pending
            ? "scale-x-100 bg-cyan opacity-100 shadow-[0_0_10px_#4de8ff,0_0_24px_rgba(77,232,255,0.45)]"
            : "scale-x-0 bg-cyan/0 opacity-0",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute right-1 top-1/2 size-1 -translate-y-1/2 rounded-full bg-cyan transition-opacity duration-200",
          pending ? "animate-pulse opacity-100 shadow-[0_0_8px_#4de8ff]" : "opacity-0",
        )}
      />
      {pending ? <span className="sr-only">Loading</span> : null}
    </>
  );
}

/**
 * Inline pending label treatment for mobile / list links where an absolute
 * underline doesn't fit the layout as well. Use inside a <Link>.
 */
export function NavPendingInline() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "ml-auto inline-flex items-center gap-1 font-display text-[0.5rem] tracking-[0.18em] uppercase text-cyan transition-opacity duration-200",
        pending ? "opacity-100" : "opacity-0",
      )}
    >
      <span className="inline-block size-1 animate-pulse rounded-full bg-cyan shadow-[0_0_8px_#4de8ff]" />
      Linking
    </span>
  );
}
