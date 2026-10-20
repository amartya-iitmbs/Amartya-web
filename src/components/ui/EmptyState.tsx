import type { ReactNode } from 'react';
import { FinanceMark, type FinanceMarkKind } from '@/components/ui/FinanceMark';

export interface EmptyStateProps {
  mark?: FinanceMarkKind;
  title: string;
  body: string;
  children?: ReactNode;
}

/** Shared empty / no-results panel. An empty screen is an invitation to act. */
export function EmptyState({
  mark = 'sparkline',
  title,
  body,
  children,
}: EmptyStateProps) {
  return (
    <div
      className="mx-auto max-w-[36rem] rounded-[1.75rem] border border-hairline bg-paper/90 px-7 py-12 text-center shadow-[0_18px_50px_-24px_rgb(11_46_51_/_0.18)] sm:px-10"
      data-reveal
    >
      <span className="mx-auto mb-6 block h-14 w-14 overflow-hidden rounded-2xl">
        <FinanceMark kind={mark} className="h-full w-full" />
      </span>
      <h2 className="font-display text-[1.5rem] sm:text-[1.75rem] leading-snug text-default">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-[38ch] text-[15px] leading-relaxed text-muted">
        {body}
      </p>
      {children && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}
