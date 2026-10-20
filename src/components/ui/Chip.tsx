import type { ReactNode } from 'react';

export interface ChipProps {
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
  /** Small trailing count, e.g. the number of matches. */
  count?: number;
}

/** Pill filter control. Neutral by design — the orange accent stays on actions. */
export function Chip({ active = false, onClick, children, count }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[14px] font-medium transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
        active
          ? 'border-ink-900 bg-ink-900 text-white'
          : 'border-hairline bg-paper text-muted hover:border-teal-500/50 hover:text-default'
      }`}
    >
      {children}
      {typeof count === 'number' && (
        <span
          className={`text-[12px] tabular-nums ${
            active ? 'text-white/70' : 'text-subtle-ink'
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
    <div className="flex items-center gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {label && (
        <span className="shrink-0 pr-1 text-[14px] text-subtle-ink">{label}</span>
      )}
      {children}
    </div>
  );
}
