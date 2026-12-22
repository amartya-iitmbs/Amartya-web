import { describe, it, expect } from 'vitest';
import { getEventStatus, formatDateRange, registrationOpen, calendarLink } from './dates';
import type { AmartyaEvent } from '@/content/events';

describe('dates utility', () => {
  const sampleEvent: AmartyaEvent = {
    id: 'wfb-26',
    slug: 'winter-finance-bootcamp-2026',
    title: 'Winter Finance Bootcamp',
    kind: 'bootcamp',
    summary: 'A comprehensive introduction to finance for IITM BS students.',
    startDate: '2026-01-02',
    endDate: '2026-02-05',
    mode: 'online',
    links: [],
  };

  it('computes status as past for dates prior to current date', () => {
    // Current date is 2026-10-16
    const now = new Date(2026, 9, 16);
    expect(getEventStatus(sampleEvent, now)).toBe('past');
  });

  it('computes status as live when current date is within range', () => {
    const now = new Date(2026, 0, 15);
    expect(getEventStatus(sampleEvent, now)).toBe('live');
  });

  it('computes status as upcoming when current date is before start', () => {
    const now = new Date(2025, 11, 20);
    expect(getEventStatus(sampleEvent, now)).toBe('upcoming');
  });

  it('formats multi-month date ranges cleanly', () => {
    expect(formatDateRange('2026-01-02', '2026-02-05')).toBe('2 Jan – 5 Feb 2026');
  });

  it('formats single day events cleanly', () => {
    expect(formatDateRange('2026-03-15')).toBe('15 Mar 2026');
  });

  it('uses the India calendar day on either side of midnight', () => {
    expect(getEventStatus(sampleEvent, new Date('2026-01-01T18:29:59Z'))).toBe('upcoming');
    expect(getEventStatus(sampleEvent, new Date('2026-01-01T18:30:00Z'))).toBe('live');
    expect(getEventStatus(sampleEvent, new Date('2026-02-05T18:30:00Z'))).toBe('past');
  });

  it('observes registration deadlines and timed schedules in India', () => {
    const session: AmartyaEvent = {
      ...sampleEvent,
      startDate: '2026-01-02', endDate: undefined, startTime: '16:00', endTime: '17:00',
      registrationUrl: 'https://example.com/', registrationCloses: '2026-01-02T15:00:00+05:30',
    };
    const now = new Date('2026-01-02T10:00:00Z');
    expect(getEventStatus(session, now)).toBe('upcoming');
    expect(registrationOpen(session, now)).toBe(false);
    const url = new URL(calendarLink(session, 'https://example.com/', now)!);
    expect(url.searchParams.get('dates')).toBe('20260102T160000/20260102T170000');
    expect(url.searchParams.get('ctz')).toBe('Asia/Kolkata');
    expect(calendarLink({ ...session, endTime: undefined }, '', now)).toBeUndefined();
    expect(getEventStatus(session, new Date('2026-01-02T11:31:00Z'))).toBe('past');
  });
});
