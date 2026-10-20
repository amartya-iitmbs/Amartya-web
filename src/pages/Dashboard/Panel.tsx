import type { ReactNode } from 'react';
import { FinanceMark, type FinanceMarkKind } from '@/components/ui/FinanceMark';

export function Panel({
  title,
  action,
  children,
  className = '',
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-hairline bg-paper p-6 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] sm:p-7 ${className}`}
      data-reveal
    >
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 className="font-display text-[1.25rem] leading-snug text-default">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Empty state used inside a panel — smaller than the public-site one. */
export function PanelEmpty({
  mark = 'sparkline',
  title,
  body,
  children,
}: {
  mark?: FinanceMarkKind;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-xl bg-mist px-6 py-10 text-center">
      <span className="mx-auto mb-4 block h-11 w-11 overflow-hidden rounded-xl">
        <FinanceMark kind={mark} className="h-full w-full" />
      </span>
      <p className="font-display text-[1.125rem] text-default">{title}</p>
      <p className="mx-auto mt-2 max-w-[42ch] text-[14px] leading-relaxed text-muted">
        {body}
      </p>
      {children && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {children}
        </div>
      )}
    </div>
  );
}

/** Label / value row used for the member's own details. */
export function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-hairline py-3 last:border-0">
      <dt className="text-[14px] text-muted">{label}</dt>
      <dd className="text-[14.5px] font-medium text-default">{value}</dd>
    </div>
  );
}
