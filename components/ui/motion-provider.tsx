"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Global motion policy. `reducedMotion="user"` disables transform animations
 * for visitors who prefer reduced motion while keeping short opacity fades.
 * Renders no DOM, so it cannot affect hydration.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
