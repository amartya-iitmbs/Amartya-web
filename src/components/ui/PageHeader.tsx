import type { ReactNode } from 'react';
import { Container } from '@/components/layout/Container';

export interface PageHeaderProps {
  title: string;
  intro: string;
  /** Optional row below the intro (pills, counts, a single action). */
  children?: ReactNode;
}

/**
 * Page masthead. Carries the same sky gradient as the home hero and fades to
 * transparent, so the page reads as one continuous surface with no divider.
 */
export function PageHeader({ title, intro, children }: PageHeaderProps) {
  return (
    <section
      className="relative w-screen ml-[calc(50%-50vw)]"
      style={{ background: 'var(--bg-sky)' }}
    >
      <Container>
        <div className="mx-auto max-w-[42rem] pt-16 pb-20 sm:pt-20 sm:pb-24 text-center">
          <h1
            className="font-display font-normal text-default leading-[1.03] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
            data-reveal
          >
            {title}
          </h1>
          <p
            className="mx-auto mt-5 max-w-[34rem] text-[16px] sm:text-[18px] leading-[1.55] text-muted"
            data-reveal
            data-reveal-delay="0.12"
          >
            {intro}
          </p>
          {children && (
            <div data-reveal data-reveal-delay="0.22" className="mt-7">
              {children}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
