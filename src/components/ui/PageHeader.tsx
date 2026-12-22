import type { ReactNode } from 'react';
import { MaskLines } from '@/components/fx/primitives';

export interface PageHeaderProps {
  title: string;
  intro: string;
  /** Optional row below the intro (pills, counts, a single action). */
  children?: ReactNode;
}

/**
 * Light editorial masthead. Transparent background so the global brush
 * reveal shows through. Left static (no positioning / stacking context) so
 * pulled-up toolbars (`-mt-8`) below it remain directly clickable.
 * Top padding clears the fixed header.
 */
export function PageHeader({ title, intro, children }: PageHeaderProps) {
  return (
    <section className="px-[var(--gutter)] pt-[clamp(112px,11vw,164px)] pb-[clamp(48px,6vw,84px)]">
      <div>
        <MaskLines
          as="h1"
          lines={[title]}
          className="t-display text-[clamp(52px,9.5vw,176px)] text-ink"
        />
        <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
          <p data-reveal className="t-body max-w-[34rem] text-graphite md:col-span-7">
            {intro}
          </p>
          {children && <div className="md:col-span-5 md:justify-self-end">{children}</div>}
        </div>
        <div data-reveal="rule" className="mt-[clamp(40px,5vw,72px)] h-px w-full bg-line" />
      </div>
    </section>
  );
}
