"use client";

import { TriangleAlert } from "lucide-react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-[var(--gutter)] py-32 text-center">
      <TriangleAlert aria-hidden="true" className="size-8 text-magenta" />
      <p className="eyebrow mt-6">Signal integrity failure</p>
      <h1 className="headline mt-4 text-3xl text-ink sm:text-4xl">The record could not be decoded.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        A fault occurred while reading this archive entry. The Directorate has been notified and will
        pretend it was expected.
      </p>
      {error.digest ? (
        <p className="mt-3 font-mono text-[0.65rem] text-dim">fault reference · {error.digest}</p>
      ) : null}
      <button
        type="button"
        onClick={reset}
        className="mt-8 border border-cyan px-6 py-3 font-display text-[0.64rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void"
      >
        Retry transmission
      </button>
    </div>
  );
}
