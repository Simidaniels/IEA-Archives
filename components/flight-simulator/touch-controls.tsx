"use client";

import type { PointerEvent } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import type { InputState } from "@/lib/flight-simulator/game-types";
import { cn } from "@/lib/utils";

/**
 * On-screen directional pad for touch devices. Rendered only for coarse
 * pointers (touchscreens/tablets/phones); fine-pointer desktops use the
 * keyboard instead. Buttons use pointer capture, hold-to-steer semantics,
 * and `touch-action: none` so steering never scrolls the page.
 */
export function TouchControls({ inputRef }: { inputRef: { current: InputState } }) {
  const press = (...keys: Array<keyof InputState>) => (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* capture is a progressive enhancement; pointerup still fires on the button */
    }
    keys.forEach((key) => {
      inputRef.current[key] = true;
    });
  };

  const release = (...keys: Array<keyof InputState>) => (event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    keys.forEach((key) => {
      inputRef.current[key] = false;
    });
  };

  const buttonClass =
    "flex size-16 items-center justify-center rounded-full border border-cyan/50 bg-void/70 text-cyan backdrop-blur-md transition-colors active:border-cyan active:bg-cyan/25 sm:size-[4.5rem]";

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden justify-between px-4 [@media(pointer:coarse)]:flex"
      style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      aria-label="Touch flight controls"
    >
      {/* lateral steering, lower left */}
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="Steer left"
          className={buttonClass}
          onPointerDown={press("left","yawLeft")}
          onPointerUp={release("left","yawLeft")}
          onPointerCancel={release("left","yawLeft")}
          onPointerLeave={release("left","yawLeft")}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ChevronLeft aria-hidden="true" className="size-8" />
        </button>
        <button
          type="button"
          aria-label="Steer right"
          className={buttonClass}
          onPointerDown={press("right","yawRight")}
          onPointerUp={release("right","yawRight")}
          onPointerCancel={release("right","yawRight")}
          onPointerLeave={release("right","yawRight")}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ChevronRight aria-hidden="true" className="size-8" />
        </button>
      </div>

      {/* vertical steering, lower right */}
      <div className={cn("pointer-events-auto flex items-center gap-3")}>
        <button
          type="button"
          aria-label="Climb"
          className={buttonClass}
          onPointerDown={press("up","pitchUp")}
          onPointerUp={release("up","pitchUp")}
          onPointerCancel={release("up","pitchUp")}
          onPointerLeave={release("up","pitchUp")}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ChevronUp aria-hidden="true" className="size-8" />
        </button>
        <button
          type="button"
          aria-label="Descend"
          className={buttonClass}
          onPointerDown={press("down","pitchDown")}
          onPointerUp={release("down","pitchDown")}
          onPointerCancel={release("down","pitchDown")}
          onPointerLeave={release("down","pitchDown")}
          onContextMenu={(e) => e.preventDefault()}
        >
          <ChevronDown aria-hidden="true" className="size-8" />
        </button>
      </div>
    </div>
  );
}
