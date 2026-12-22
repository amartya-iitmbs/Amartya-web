import type { ReactNode } from 'react';

export interface ChipProps {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  /** Small trailing count, e.g. the number of matches. */
  count?: number;
}

/** Hairline filter toggle. Ink when active; green is kept for hover/focus. */
export function Chip({ active = false, onClick, children, count }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-[13px] font-medium tracking-[-0.005em] transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green ${
        active
          ? 'border-ink bg-ink text-paper'
          : 'border-line bg-transparent text-graphite hover:border-green hover:text-green'
      }`}
    >
      {children}
      {typeof count === 'number' && (
        <span
          className={`font-mono text-[11px] tabular-nums ${
            active ? 'text-paper/70' : 'text-mute'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

/** Horizontal, scrollable row of chips with an optional leading label. */
export function ChipRow({
  label,
  children,
}: {
  label?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {label && <span className="t-label shrink-0 pr-2 text-mute">{label}</span>}
      {children}
    </div>
  );
}
