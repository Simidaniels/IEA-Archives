export default function Loading() {
  return (
    <div className="mx-auto max-w-[1440px] px-[var(--gutter)] pt-16 pb-24" role="status" aria-live="polite">
      <span className="sr-only">Decrypting archive record…</span>
      <div className="h-2 w-40 animate-pulse-soft bg-cyan/20" />
      <div className="mt-6 h-14 w-2/3 animate-pulse-soft bg-ink/10" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="border border-line">
            <div className="aspect-[4/3] animate-pulse-soft bg-panel/60" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-2/3 animate-pulse-soft bg-ink/10" />
              <div className="h-3 w-full animate-pulse-soft bg-ink/5" />
              <div className="h-3 w-5/6 animate-pulse-soft bg-ink/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
