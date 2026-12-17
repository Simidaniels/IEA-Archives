"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import MirrorBreak from "@/components/ui/MirrorBreak";

const MirrorGateContext = createContext<{ ready: boolean }>({ ready: true });

export function useMirrorGateReady() {
  return useContext(MirrorGateContext).ready;
}

export default function MirrorGate({
  active,
  children,
}: {
  active: boolean;
  children: ReactNode;
}) {
  const [done, setDone] = useState(!active);

  return (
    <MirrorGateContext.Provider value={{ ready: done }}>
      {children}
      {active && !done ? (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            width: "100vw",
            height: "100dvh",
            zIndex: 9999,
            pointerEvents: "none",
          }}
        >
          <MirrorBreak onDone={() => setDone(true)} />
        </div>
      ) : null}
    </MirrorGateContext.Provider>
  );
}
