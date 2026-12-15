import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-[var(--gutter)] py-32 text-center">
      <Compass aria-hidden="true" className="size-8 text-cyan/70" />
      <p className="eyebrow mt-6">404 · record not registered</p>
      <h1 className="headline mt-4 text-3xl text-ink sm:text-4xl">This reality is not in the index.</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The identifier you requested does not match any catalogued universe, galaxy, civilization,
        anomaly, mission, document or transmission. It may have been un-filed.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="border border-cyan px-6 py-3 font-display text-[0.64rem] tracking-[0.2em] uppercase text-cyan transition-colors hover:bg-cyan hover:text-void"
        >
          Return to gateway
        </Link>
        <Link
          href="/universes"
          className="px-6 py-3 font-display text-[0.64rem] tracking-[0.2em] uppercase text-muted transition-colors hover:text-ink"
        >
          Browse universes
        </Link>
      </div>
    </div>
  );
}
