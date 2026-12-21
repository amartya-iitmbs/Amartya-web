import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import * as content from '@/lib/content';
import { ImpactSection } from './ImpactSection';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('animates live totals received before the section enters view', () => {
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  let enterView!: () => void;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
      enterView = () => callback([{ isIntersecting: true }]);
    }
    observe() {}
    disconnect() {}
  });
  const members = { id: 'members', label: 'Active members', numericValue: 120, suffix: '+' };
  const stats = vi.spyOn(content, 'useStats').mockReturnValue([members]);
  const { rerender, container } = render(<ImpactSection />);
  stats.mockReturnValue([{ ...members, numericValue: 240 }]);
  rerender(<ImpactSection />);

  const count = container.querySelector('[data-count]')!;
  expect(count).toHaveTextContent('240');
  enterView();
  vi.advanceTimersByTime(200);
  expect(Number(count.textContent)).toBeGreaterThan(0);
  expect(Number(count.textContent)).toBeLessThan(240);
  expect(screen.getByText('240+')).toHaveClass('sr-only');
  vi.advanceTimersByTime(800);
  expect(count).toHaveTextContent('240');
});
