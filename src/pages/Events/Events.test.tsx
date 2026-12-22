import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { eventsData, recordedEvents, type AmartyaEvent } from '@/content/events';
import * as content from '@/lib/content';
import EventsPage from './index';
import EventDetail from './Detail';


const catalog = [...eventsData, ...recordedEvents];
const bootcamp = 'Winter Finance Bootcamp';
const bullRun = 'Bull Run: The Virtual Trading Challenge';
const whenSelect = () => screen.getByRole('combobox', { name: 'When' });
const kindSelect = () => screen.getByRole('combobox', { name: 'Kind' });

function show(path = '/events') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:slug" element={<EventDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

function choose(combobox: HTMLElement, option: RegExp) {
  fireEvent.click(combobox);
  fireEvent.click(screen.getByRole('option', { name: option }));
}

describe('EventsPage', () => {
  it('renders page heading and subtitle', () => {
    show();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Events');
    expect(screen.getByText(/Find your next session/i)).toBeInTheDocument();
  });

  it('shows all events by default with distinct identifiers, counts and corrected dates', () => {
    show();
    expect(whenSelect()).toHaveTextContent(/^All$/);
    expect(kindSelect()).toHaveTextContent(/^All kinds$/);
    expect(screen.getByText(bootcamp)).toBeInTheDocument();
    expect(screen.getByText('Jan–Feb')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(catalog.length);
    expect(screen.getByRole('status')).toHaveTextContent(catalog.length + ' events shown');
    expect(new Set(catalog.map((e) => e.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map((e) => e.slug)).size).toBe(catalog.length);
    expect(catalog.every((e) => e.id)).toBe(true);
  });

  it('pins the Bull Run challenge once and allows strict chronological sorting', () => {
    show();
    const entries = () => screen.getAllByRole('article');
    expect(entries()[0]).toHaveTextContent(bullRun);
    // Entries stay short: a date, a title, the format and an icon
    expect(entries()[0]).not.toHaveTextContent(/qualifying quiz/);
    expect(entries()[1]).not.toHaveTextContent(/order book/);
    // An event with an image shows it; every other event shows an icon instead
    for (const entry of entries()) {
      const poster = entry.textContent.includes(bootcamp);
      expect(Boolean(entry.querySelector('img'))).toBe(poster);
      if (poster) expect(entry.querySelector('img')).toHaveAttribute('src', '/assets/images/wfb_hero-section.webp');
      expect(Boolean(entry.querySelector('svg.lucide:not(.lucide-arrow-right)'))).toBe(!poster);
    }
    expect(entries().filter((entry) => entry.textContent.includes(bullRun))).toHaveLength(1);
    choose(screen.getByRole('combobox', { name: 'Sort' }), /^Newest/);
    expect(entries()[0]).toHaveTextContent('16 Dec 2026');
    expect(entries().filter((entry) => entry.textContent.includes(bullRun))).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(entries()[0]).toHaveTextContent(bullRun);
  });

  it('lists timeframe options and only kinds represented in the archive', () => {
    show();
    fireEvent.click(whenSelect());
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(
      expect.arrayContaining([expect.stringMatching(/^All/), expect.stringMatching(/^Upcoming/), expect.stringMatching(/^Past/)])
    );
    fireEvent.keyDown(whenSelect(), { key: 'Escape' });
    fireEvent.click(kindSelect());
    expect(screen.getByRole('option', { name: 'Speaker session' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Bootcamp' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(new Set(catalog.map((e) => e.kind)).size + 1);
  });

  it('shows the Winter Finance Bootcamp when the Past filter is selected', () => {
    show();
    choose(whenSelect(), /^Past/);
    expect(whenSelect()).toHaveTextContent(/^Past$/);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByText(bootcamp)).toBeInTheDocument();
    expect(screen.getByText('Jan–Feb')).toBeInTheDocument();
  });

  it('combines year, kind and search filters and can clear all criteria', () => {
    show();
    choose(whenSelect(), /^Past/);
    expect(screen.getByText(bootcamp)).toBeInTheDocument();
    choose(kindSelect(), /^Speaker session/);
    expect(kindSelect()).toHaveTextContent(/^Speaker session$/);
    expect(screen.queryByText(bootcamp)).not.toBeInTheDocument();
    choose(screen.getByRole('combobox', { name: 'Year' }), /^2024/);
    expect(screen.getByText('Q&A with Karthik Rangappa')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'winter' } });
    expect(screen.getByText('Nothing matches those filters.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(whenSelect()).toHaveTextContent(/^All$/);
    expect(kindSelect()).toHaveTextContent(/^All kinds$/);
    expect(screen.getByText(bootcamp)).toBeInTheDocument();
  });

  it('sorts chronologically and leaves undated sessions last, with a separate featured filter', () => {
    show();
    choose(screen.getByRole('combobox', { name: 'Sort' }), /^Oldest/);
    const entries = screen.getAllByRole('article');
    expect(entries[0]).toHaveTextContent('3 Nov 2023');
    expect(entries.at(-1)).toHaveTextContent('Speaker session');
    fireEvent.click(screen.getByRole('checkbox', { name: /Featured/ }));
    expect(screen.getAllByRole('article')).toHaveLength(catalog.filter((e) => e.featured).length);
    expect(screen.getByText(bullRun)).toBeInTheDocument();
  });

  it('opens the detail page and exposes curriculum, resources and a working return link', () => {
    show();
    fireEvent.click(screen.getByRole('link', { name: bootcamp }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(bootcamp);
    expect(screen.getByText('2 January 2026 – 5 February 2026')).toBeInTheDocument();
    expect(screen.getByText('Weekly curriculum')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Lessons and videos/ })).toHaveLength(5);
    expect(screen.getByRole('link', { name: /Project brief/ })).toHaveAttribute('href', expect.stringContaining('capstone_project.pdf'));
    expect(screen.queryByText('Gallery')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /All events/ }));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });

  it('links to the official poster and shows verified collaboration and speaker details', () => {
    show('/events/karthik-rangappa-qa');
    expect(screen.getByText('6 December 2024')).toBeInTheDocument();
    expect(screen.getByText('16:00 IST')).toBeInTheDocument();
    expect(screen.getByText('Karthik Rangappa')).toBeInTheDocument();
    expect(screen.getByText(/In collaboration with Zerodha Varsity/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View on Instagram/ })).toHaveAttribute('href', expect.stringContaining('DDLyGwdvRnP'));
  });

  it('keeps the Bull Run trading round and results under one Saavan 2026 competition', () => {
    show();
    choose(kindSelect(), /^Competition/);
    choose(screen.getByRole('combobox', { name: 'Year' }), /^2026/);
    fireEvent.click(screen.getByRole('link', { name: /^Bull Run: The Virtual Trading Challenge$/ }));
    expect(screen.getByText('22 September 2026 – 27 September 2026')).toBeInTheDocument();
    expect(screen.getByText('Unstop and MetaTrader 5')).toBeInTheDocument();
    expect(screen.getByText('24–26 Sep')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View official timetable/ }))
      .toHaveAttribute('href', 'https://www.youtube.com/watch?v=Oi4lapFIoSU&t=787s');
    expect(screen.queryByRole('link', { name: /Register/ })).not.toBeInTheDocument();
  });

  it.each([
    ['introduction-to-algorithmic-trading-2026', '16 December 2026', 'Vanshaj Jagatramka', 'Dg-z3u2Rzvd'],
    ['pocket-money-to-portfolio-2026', '30 October 2026', 'Sreekanth Aluru', 'DfFFs95vVJ5'],
    ['amartya-society-orientation-2026', '10 October 2026', 'Amartya Society Orientation 2026', 'DeO4SicD2yn'],
  ])('links the society-confirmed event %s to its announcement', (slug, date, name, post) => {
    show('/events/' + slug);
    expect(screen.getByText(date)).toBeInTheDocument();
    expect(screen.getByText(name)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View on Instagram/ })).toHaveAttribute('href', expect.stringContaining(post));
    expect(screen.queryByRole('link', { name: /Register/ })).not.toBeInTheDocument();
  });

  it('updates the displayed calendar, registration and event status as deadlines pass', () => {
    const event: AmartyaEvent = {
      id: 'test', title: 'Test event', kind: 'workshop', slug: 'test', summary: 'Test', links: [],
      startDate: '2099-03-09', registrationUrl: 'https://example.com/register',
      registrationCloses: '2099-03-08T23:59:00+05:30',
    };
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2099-03-08T23:58:00+05:30'));
    const fixture = vi.spyOn(content, 'useEvents').mockReturnValue([event]);
    try {
      show('/events/test');
      expect(screen.getByRole('link', { name: /Register/ })).toHaveAttribute('href', event.registrationUrl);
      expect(screen.getByRole('link', { name: /Add to calendar/ })).toHaveAttribute('href', expect.stringContaining('20990309%2F20990310'));
      act(() => vi.advanceTimersByTime(60_000));
      expect(screen.queryByRole('link', { name: /Register/ })).not.toBeInTheDocument();
      expect(screen.getByText('Registration closed')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(60_000));
      expect(screen.queryByRole('link', { name: /Add to calendar/ })).not.toBeInTheDocument();
      expect(screen.getByText('Live')).toBeInTheDocument();
      act(() => vi.advanceTimersByTime(86_400_000));
      expect(screen.getByText('Past')).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /Register/ })).not.toBeInTheDocument();
    } finally {
      fixture.mockRestore();
      vi.useRealTimers();
    }
  });

  it('links approved gallery images to their original source when supplied', () => {
    const fixture = vi.spyOn(content, 'useEvents').mockReturnValue([{
      ...eventsData[0],
      gallery: [{ ...eventsData[0].banner!, source: 'https://example.com/credit' }],
    }]);
    try {
      show('/events/winter-finance-bootcamp-2026');
      const link = screen.getByRole('link', { name: /View original/ });
      expect(link).toHaveAttribute('href', 'https://example.com/credit');
      expect(link.querySelector('img')).toHaveAttribute('loading', 'lazy');
    } finally {
      fixture.mockRestore();
    }
  });

  it('returns a not-found view for unknown slugs', () => {
    show('/events/unknown');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/isn’t on the ledger/);
  });
});
