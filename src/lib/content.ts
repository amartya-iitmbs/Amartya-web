// Without database keys, use the static site. Live catalogs are served through
// the publication filter in /api/catalog. Only public settings use a direct read.
import { useSyncExternalStore } from 'react';
import { eventsData, recordedEvents, type AmartyaEvent } from '@/content/events';
import type { Resource } from '@/content/resources';
import { statsData, type StatItem } from '@/content/stats';
import { siteConfig } from '@/config/site';
export type { EventRow, ResourceRow } from './catalog';

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
const PUBLIC_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const LIVE = __LIVE_CATALOG__;

/* ─── Database row shapes (also used by the admin console) ─────────── */

export interface SettingRow {
  key: string;
  value: string;
}

export type Contacts = { -readonly [K in keyof typeof siteConfig.contacts]: string };

/* ─── Mapping ──────────────────────────────────────────────────────── */

const SETTING_TO_CONTACT: Record<string, keyof Contacts> = {
  contact_email: 'email',
  society_email: 'societyEmail',
  instagram_url: 'instagramUrl',
  instagram_handle: 'instagramHandle',
  linkedin_url: 'linkedinUrl',
  bootcamp_schedule_url: 'bootcampScheduleUrl',
};

export function contactsFromRows(rows: SettingRow[]): Contacts {
  const c: Contacts = { ...siteConfig.contacts };
  for (const { key, value } of rows) {
    const field = SETTING_TO_CONTACT[key];
    if (field && value) c[field] = value;
  }
  return c;
}

export const statKey = (id: string) => `stat_${id.replace(/-/g, '_')}`;

/** "260+" → 260 and "+", so the homepage can still count up to it. */
export function statsFromRows(rows: SettingRow[]): StatItem[] {
  return statsData.items.map((item) => {
    const parts = rows.find((r) => r.key === statKey(item.id))?.value.trim().match(/^(\d{1,7})(\D{0,4})$/);
    return parts ? { ...item, numericValue: Number(parts[1]), suffix: parts[2] || undefined } : item;
  });
}

/* ─── Tiny cached stores ───────────────────────────────────────────── */

async function select<T>(table: string, query: string): Promise<T[]> {
  const res = await fetch(`${URL_BASE}/rest/v1/${table}?${query}`, {
    headers: { apikey: PUBLIC_KEY as string, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`${table}: ${res.status}`);
  return (await res.json()) as T[];
}

function createStore<T>(initial: T, load: () => Promise<T>, failed = initial) {
  let value = initial;
  let revision = 0;
  const listeners = new Set<() => void>();
  const refresh = async () => {
    if (!LIVE || !listeners.size) return;
    const run = ++revision;
    const next = await load().catch(() => failed);
    if (run !== revision) return;
    value = next;
    listeners.forEach(l => l());
  };
  return {
    subscribe(l: () => void) {
      listeners.add(l);
      if (LIVE && listeners.size === 1) {
        void refresh();
        window.addEventListener('focus', refresh);
      }
      return () => {
        listeners.delete(l);
        if (LIVE && !listeners.size) {
          ++revision;
          value = initial;
          window.removeEventListener('focus', refresh);
        }
      };
    },
    get: () => value,
    refresh,
  };
}

// Live deployments receive only published records. Never fall back to a stale
// copy after a failed request. The file-only site has no runtime dependency.
export const bundledEvents = __LIVE_CATALOG__ ? [] : [...eventsData, ...recordedEvents];
type Listing<T> = { items: T[]; state: 'loading' | 'ready' | 'error' };

function catalogStore<T>(collection: string, initial: T[]) {
  const empty: Listing<T> = { items: [], state: 'error' };
  return createStore<Listing<T>>({ items: initial, state: LIVE ? 'loading' : 'ready' }, async () => {
    const res = await fetch('/api/catalog?collection=' + collection, { cache: 'no-store' });
    if (!res.ok) throw new Error('Catalog unavailable');
    const items = await res.json();
    if (!Array.isArray(items)) throw new Error('Invalid catalog');
    return { items, state: 'ready' };
  }, empty);
}

const eventsStore = catalogStore<AmartyaEvent>('events', bundledEvents);
const libraryStore = catalogStore<Resource>('resources', []);
const picksStore = catalogStore<Resource>('featured', []);

type Settings = { contacts: Contacts; stats: StatItem[] };

const settingsStore = createStore<Settings>({ contacts: { ...siteConfig.contacts }, stats: statsData.items }, async () => {
  const rows = await select<SettingRow>('site_settings', 'select=key,value');
  return { contacts: contactsFromRows(rows), stats: statsFromRows(rows) };
});

export function useEvents(): AmartyaEvent[] {
  return useSyncExternalStore(eventsStore.subscribe, eventsStore.get, eventsStore.get).items;
}

export function useEventState() {
  return useSyncExternalStore(eventsStore.subscribe, eventsStore.get, eventsStore.get).state;
}

export function useResources(bundled: Resource[], featured = false) {
  const store = featured ? picksStore : libraryStore;
  const snapshot = useSyncExternalStore(store.subscribe, store.get, store.get);
  return LIVE ? snapshot : { items: bundled, state: 'ready' as const };
}

export function useContacts(): Contacts {
  return useSettings().contacts;
}

export function useStats(): StatItem[] {
  return useSettings().stats;
}

function useSettings() {
  return useSyncExternalStore(settingsStore.subscribe, settingsStore.get, settingsStore.get);
}

/** True when the public site can read from Supabase. */
export const contentIsLive = LIVE;

/** Both 0005 and 0006 support editing. Sync ownership is separate from edit readiness. */
export async function databaseIsCurrent(): Promise<boolean> {
  if (!URL_BASE || !PUBLIC_KEY) return true; // No public endpoint to check in static mode.
  const res = await fetch(`${URL_BASE}/rest/v1/events?select=hidden&limit=1`, { headers: { apikey: PUBLIC_KEY } });
  return res.ok;
}

/** Re-read everything (used by the admin console after a save). */
export function refreshContent() {
  return Promise.all([eventsStore.refresh(), libraryStore.refresh(), picksStore.refresh(), settingsStore.refresh()]);
}
