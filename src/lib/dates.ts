import type { AmartyaEvent, EventStatus } from '@/content/events';

const TIMEZONE = 'Asia/Kolkata';

export function parseDate(isoDateStr: string): Date {
  return new Date(isoDateStr + 'T00:00:00+05:30');
}

function instant(date: string, time: string): number {
  return Date.parse(date + 'T' + time + '+05:30');
}

function eventWindow(event: AmartyaEvent) {
  if (!event.startDate) return;
  const endDate = event.endDate ?? event.startDate;
  return {
    start: instant(event.startDate, event.startTime ?? '00:00'),
    end: event.endTime ? instant(endDate, event.endTime) : instant(endDate, '00:00') + 86400000,
  };
}

export function getEventStatus(event: AmartyaEvent, now: Date = new Date()): EventStatus {
  const range = eventWindow(event);
  if (!range || now.getTime() >= range.end) return 'past';
  return now.getTime() < range.start ? 'upcoming' : 'live';
}

/** Only wake an open archive when a date, time or deadline changes its state. */
export function nextCatalogChange(events: AmartyaEvent[], now = Date.now()) {
  let next = Infinity;
  for (const event of events) {
    const range = eventWindow(event);
    if (!range) continue;
    const cutoff = event.registrationCloses && Date.parse(event.registrationCloses);
    if (cutoff && cutoff > now) next = Math.min(next, cutoff);
    if (range.start > now) next = Math.min(next, range.start);
    if (range.end > now) next = Math.min(next, range.end);
  }
  return next;
}

export function registrationOpen(event: AmartyaEvent, now: Date = new Date()): boolean {
  return !!event.registrationUrl && getEventStatus(event, now) !== 'past'
    && (!event.registrationCloses || Date.parse(event.registrationCloses) > now.getTime());
}

/** Google Calendar's end date is exclusive for all-day events. */
export function calendarLink(event: AmartyaEvent, pageUrl: string, now: Date = new Date()) {
  if (!event.startDate || getEventStatus(event, now) !== 'upcoming') return;
  const end = event.endDate ?? event.startDate;
  let dates: string;
  if (event.startTime && event.endTime) {
    dates = event.startDate + 'T' + event.startTime + '00/' + end + 'T' + event.endTime + '00';
  } else if (!event.startTime && !event.endTime) {
    const exclusive = new Date(Date.parse(end) + 86400000).toISOString().slice(0, 10);
    dates = event.startDate + '/' + exclusive;
  } else {
    return; // A start time without an end time is not enough for a timed event.
  }
  const query = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: dates.replace(/[-:]/g, ''),
    ctz: TIMEZONE,
    details: pageUrl,
    location: event.venue ?? '',
  });
  return 'https://calendar.google.com/calendar/render?' + query.toString();
}

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  timeZone: TIMEZONE,
});

const dayFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  timeZone: TIMEZONE,
});

const yearFormatter = new Intl.DateTimeFormat('en-IN', {
  year: 'numeric',
  timeZone: TIMEZONE,
});

export function formatDate(isoDateStr: string): string {
  const date = parseDate(isoDateStr);
  const day = dayFormatter.format(date);
  const month = monthFormatter.format(date);
  const year = yearFormatter.format(date);
  return `${day} ${month} ${year}`;
}

export function formatDateRange(startDateStr: string, endDateStr?: string): string {
  if (!endDateStr || startDateStr === endDateStr) {
    return formatDate(startDateStr);
  }

  const start = parseDate(startDateStr);
  const end = parseDate(endDateStr);

  const startDay = dayFormatter.format(start);
  const startMonth = monthFormatter.format(start);
  const startYear = yearFormatter.format(start);

  const endDay = dayFormatter.format(end);
  const endMonth = monthFormatter.format(end);
  const endYear = yearFormatter.format(end);

  if (startYear === endYear) {
    if (startMonth === endMonth) {
      return `${startDay} – ${endDay} ${startMonth} ${startYear}`;
    }
    return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${startYear}`;
  }

  return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`;
}

const fullDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: TIMEZONE,
});

export function formatFullDateRange(start: string, end?: string) {
  const first = fullDate.format(parseDate(start));
  return end && start !== end ? first + ' – ' + fullDate.format(parseDate(end)) : first;
}
