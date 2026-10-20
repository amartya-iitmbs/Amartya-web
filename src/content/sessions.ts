/**
 * Sessions are the individual meetings inside an event (a bootcamp week, a
 * workshop, a speaker call). They are intentionally empty until the dashboard
 * backend supplies real ones — nothing here is invented.
 */
export type SessionStatus = 'upcoming' | 'live' | 'past';

export interface Session {
  id: string;
  /** Slug of the event in src/content/events.ts this session belongs to. */
  eventSlug: string;
  title: string;
  summary?: string;
  /** ISO datetime, e.g. '2026-01-05T19:00:00+05:30' */
  startsAt: string;
  durationMinutes: number;
  mode: 'online' | 'offline' | 'hybrid';
  /** Join link, only present while the session is upcoming or live. */
  joinUrl?: string;
  /** Recording or notes, present once it has happened. */
  recapUrl?: string;
  speaker?: string;
}

export const sessionsData: Session[] = [];

/** Status is always derived from the clock, never stored. */
export function getSessionStatus(session: Session, now = new Date()): SessionStatus {
  const start = new Date(session.startsAt).getTime();
  const end = start + session.durationMinutes * 60_000;
  const t = now.getTime();
  if (t < start) return 'upcoming';
  if (t <= end) return 'live';
  return 'past';
}

export function formatSessionTime(session: Session): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }).format(new Date(session.startsAt));
}
