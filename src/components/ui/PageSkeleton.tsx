/**
 * Route-level loading state: plain white page with a thin green progress
 * hairline across the top and faint ledger placeholders.
 */
export function PageSkeleton() {
  return (
    <div
      className="min-h-screen bg-white px-[var(--gutter)] pt-[clamp(120px,14vw,184px)]"
      aria-busy="true"
      aria-label="Loading page content"
      role="status"
    >
      <style>{`
        @keyframes amartya-skeleton-progress {
          0% { transform: translateX(-100%) scaleX(0.3); }
          50% { transform: translateX(0%) scaleX(0.6); }
          100% { transform: translateX(100%) scaleX(0.3); }
        }
      `}</style>
      <div className="fixed inset-x-0 top-0 z-[60] h-px overflow-hidden bg-line" aria-hidden="true">
        <div
          className="h-full w-full origin-left bg-green"
          style={{ animation: 'amartya-skeleton-progress 1.6s var(--ease-in-out-expo) infinite' }}
        />
      </div>

      <div className="mx-auto max-w-[1200px] animate-pulse" aria-hidden="true">
        <div className="h-2.5 w-40 bg-paper-3" />
        <div className="mt-8 h-[clamp(48px,8vw,120px)] w-3/4 bg-paper-2" />
        <div className="mt-8 h-3 w-full max-w-[34rem] bg-paper-2" />
        <div className="mt-3 h-3 w-2/3 max-w-[24rem] bg-paper-2" />
        <div className="mt-16 h-px w-full bg-line" />
        <div className="grid grid-cols-1 gap-6 pt-10 md:grid-cols-3">
          <div className="h-56 border border-line" />
          <div className="h-56 border border-line" />
          <div className="h-56 border border-line" />
        </div>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
