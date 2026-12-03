import type { ReactNode } from 'react';
import { MaskLines } from '@/components/fx/primitives';

export interface PageHeaderProps {
  title: string;
  intro: string;
  /** Optional row below the intro (pills, counts, a single action). */
  children?: ReactNode;
  /** Optional mono meta label shown above the title. */
  eyebrow?: string;
}

/**
 * Light editorial masthead. Transparent background so the global brush
 * reveal shows through. Left static (no positioning / stacking context) so
 * pulled-up toolbars (`-mt-8`) below it remain directly clickable.
 * Top padding clears the fixed header.
 */
export function PageHeader({ title, intro, children, eyebrow }: PageHeaderProps) {
  return (
    <section className="px-[var(--gutter)] pt-[clamp(120px,14vw,184px)] pb-[clamp(56px,7vw,96px)]">
      <div className="mx-auto max-w-[1200px]">
        <p data-reveal="fade" className="t-label flex items-center gap-3 text-mute">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-green" />
          <span>{eyebrow ?? 'Amartya Finance Society'}</span>
          <span aria-hidden="true" className="h-px w-8 bg-current opacity-50" />
          <span>IITM BS</span>
        </p>
        <MaskLines
          as="h1"
          lines={[title]}
          className="t-display mt-6 text-[clamp(48px,9vw,148px)] text-ink"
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
