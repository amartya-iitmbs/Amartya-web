import { useEffect, useState } from 'react';
import type { EventKind } from '@/content/events';
import type { EventMode } from '@/lib/adminData';

export const EVENT_KINDS: { id: EventKind; label: string }[] = [
  { id: 'bootcamp', label: 'Bootcamp' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'competition', label: 'Competition' },
  { id: 'speaker-session', label: 'Speaker session' },
  { id: 'case-study', label: 'Case study' },
];

export const MODES: { id: EventMode; label: string }[] = [
  { id: 'online', label: 'Online' },
  { id: 'offline', label: 'In person' },
  { id: 'hybrid', label: 'Hybrid' },
];

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

interface LoadState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Runs an async loader on mount and whenever `reload` is called. `loader` must be a stable function. */
export function useLoad<T>(loader: () => Promise<T>) {
  const [state, setState] = useState<LoadState<T>>({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    loader().then(
      (data) => {
        if (active) setState({ data, loading: false, error: null });
      },
      (error: unknown) => {
        if (active) setState({ data: null, loading: false, error: messageOf(error) });
      }
    );
    return () => {
      active = false;
    };
  }, [loader, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}

const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
});

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
});

export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));
export const formatDay = (iso: string) => dateFormat.format(new Date(iso));
