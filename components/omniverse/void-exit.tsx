"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * EXIT OMNIVERSE: a short reverse-breaching sequence — the environment dims,
 * contracts toward a return gateway, and reconnects to the I.E.A. Archive.
 * Deliberately shorter than the entry Void Breach (~1.4s vs ~5s), with a
 * failsafe navigation so the visitor can never be trapped inside.
 */
export function VoidExitButton({ variant = "nav" }: { variant?: "nav" | "footer" }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);
  const [stage, setStage] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const navigated = useRef(false);
  const activeRef = useRef(false);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);

  const clearTimers = () => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];
  };

  const navigate = () => {
    if (navigated.current) return;
    navigated.current = true;
    clearTimers();
    activeRef.current = false;
    setActive(false);
    router.push("/");
  };

  const initiate = () => {
    if (activeRef.current) return;
    activeRef.current = true;
    navigated.current = false;
    setStage(0);
    setActive(true);

    if (reduced) {
      timers.current.push(setTimeout(navigate, 450));
    } else {
      timers.current.push(setTimeout(() => setStage(1), 700));
      timers.current.push(setTimeout(navigate, 1350));
    }
    timers.current.push(setTimeout(navigate, (reduced ? 450 : 1350) + 1200));
  };

  return (
    <>
      <button
        type="button"
        onClick={initiate}
        disabled={active}
        aria-label="Exit Omniverse"
        className={cn(
          "inline-flex items-center gap-1.5 font-display uppercase transition-all disabled:cursor-wait disabled:opacity-60",
          variant === "nav"
            ? "border border-violet/50 px-2.5 py-1.5 text-[0.55rem] tracking-[0.18em] text-violet-200 hover:border-cyan hover:text-cyan"
            : "border border-violet/50 px-4 py-2.5 text-[0.6rem] tracking-[0.22em] text-violet-200 hover:border-cyan hover:text-cyan",
        )}
      >
        <LogOut aria-hidden="true" className="size-3.5" />
        EXIT OMNIVERSE
      </button>

      {mounted
        ? createPortal(
            <AnimatePresence initial={false}>
              {active ? (
                <motion.div
                  key="void-exit"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Exiting the Omniverse"
                  initial={reduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="fixed inset-0 z-[200] overflow-hidden bg-black"
                >
                  {/* Contracting return gateway */}
                  <div
                    aria-hidden="true"
                    className="absolute top-1/2 left-1/2 size-0"
                    style={{
                      transform: `translate(-50%, -50%) scale(${stage === 0 ? 1.5 : 0.45})`,
                      transition: "transform 900ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <div className="absolute size-[58vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet/60" />
                    <div className="absolute size-[40vmin] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-cyan/50" />
                    <div
                      className="absolute size-[16vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(77,232,255,0.5), rgba(139,92,246,0.18) 60%, transparent 75%)",
                        boxShadow: "0 0 70px rgba(77,232,255,0.4)",
                      }}
                    />
                  </div>
                  <div className="absolute inset-x-4 top-[62%] text-center">
                    <p className="font-mono text-[0.65rem] tracking-[0.3em] text-cyan/90 uppercase">
                      {stage === 0 ? "RETURN VECTOR ESTABLISHED." : "RECONNECTING TO I.E.A. ARCHIVE."}
                    </p>
                  </div>
                  <p className="sr-only" role="status">
                    Exiting the Omniverse. Reconnecting to the I.E.A. Archive.
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
