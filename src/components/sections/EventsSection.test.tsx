import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import type { AmartyaEvent } from '@/content/events';
import { EventLine } from './EventsSection';

const event: AmartyaEvent = {
  id: 'winter', slug: 'winter', title: 'Winter workshop', kind: 'workshop', summary: '', links: [],
  startDate: '2026-12-29', endDate: '2027-01-03',
};

it.each([false, true])('shows a cross-year date once and reads both dates in full (inYear=%s)', (inYear) => {
  render(<MemoryRouter><EventLine event={event} inYear={inYear} /></MemoryRouter>);
  const date = screen.getByText('2026–27').closest('p');
  expect(date).toHaveTextContent(/^29 Dec 2026 – 3 Jan 2027\s*2026–27 Dec to Jan$/);
  expect(screen.getByText('29 Dec 2026 – 3 Jan 2027')).toHaveClass('sr-only');
  expect(screen.getByText('2026–27')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText('Dec to Jan')).toHaveAttribute('aria-hidden', 'true');
});

it('omits only the visible year under a year heading', () => {
  const december = { ...event, endDate: '2026-12-31' };
  render(<MemoryRouter><EventLine event={december} inYear /></MemoryRouter>);
  expect(screen.getByText('29–31')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText('Dec')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByText('29 – 31 Dec 2026')).toHaveClass('sr-only');
});
