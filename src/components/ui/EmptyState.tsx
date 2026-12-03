import type { ReactNode } from 'react';
import { FinanceMark, type FinanceMarkKind } from '@/components/ui/FinanceMark';

export interface EmptyStateProps {
  mark?: FinanceMarkKind;
  title: string;
  body: string;
  children?: ReactNode;
}

/** Editorial "blank page in the ledger": hairline disc + display title. */
export function EmptyState({
  mark = 'sparkline',
  title,
  body,
  children,
}: EmptyStateProps) {
  return (
    <div
      className="mx-auto max-w-[40rem] border-y border-line px-2 py-[clamp(56px,8vw,96px)] text-center"
      data-reveal
    >
      <span className="disc mx-auto mb-8 flex h-24 w-24 items-center justify-center">
        <FinanceMark kind={mark} className="h-12 w-12" />
      </span>
      <h2 className="t-display text-[clamp(28px,3.2vw,48px)] text-ink">{title}</h2>
      <p className="t-body mx-auto mt-4 max-w-[34rem] text-graphite">{body}</p>
      {children && (
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}
