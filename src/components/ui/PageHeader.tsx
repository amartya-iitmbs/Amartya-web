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
 *
 * Deliberately NOT position:relative. A positioned masthead paints above the
 * static page content that follows and is pulled up under it (`-mt-*`), so the
 * header's padding box swallowed clicks on the top of the filter controls
 * beneath it. Left static, the later content paints on top and stays clickable.
 */
export function PageHeader({ title, intro, children }: PageHeaderProps) {
  return (
    <section
      className="w-screen ml-[calc(50%-50vw)]"
      style={{ background: 'var(--bg-sky)' }}
    >
      <Container>
        {/* No scroll-reveal here: the masthead is above the fold and is the page's
            identity, so it must paint immediately rather than fade in after the
            body (which made the title appear last on navigation). */}
        <div className="mx-auto max-w-[42rem] pt-16 pb-20 sm:pt-20 sm:pb-24 text-center">
          <h1
            className="font-display font-normal text-default leading-[1.03] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-[34rem] text-[16px] sm:text-[18px] leading-[1.55] text-muted">
            {intro}
          </p>
          {children && <div className="mt-7">{children}</div>}
        </div>
      </Container>
    </section>
  );
}
