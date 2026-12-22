/**
 * Live site content from Supabase (events, resources, site_settings).
 *
 * Each hook returns the bundled content immediately, then merges in the
 * database version once it loads — so pages never wait on the network and
 * still work if Supabase is unreachable or not configured. Reads use the
 * public (publishable) key; row-level security allows select only. All
 * writes go through /api/admin on the server.
 */
import { useSyncExternalStore } from 'react';
import { eventsData, recordedEvents, type AmartyaEvent, type EventKind } from '@/content/events';
import { resourcesData, type Resource, type ResourceKind, type ResourceLevel } from '@/content/resources';
import { siteConfig } from '@/config/site';

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
const PUBLIC_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const LIVE = Boolean(URL_BASE && PUBLIC_KEY) && import.meta.env.MODE !== 'test';

/* ─── Database row shapes (also used by the admin console) ─────────── */

export interface EventRow {
  id?: string;
  slug: string;
  title: string;
  kind: EventKind;
  summary: string;
  start_date: string;
  end_date: string | null;
  mode: 'online' | 'offline' | 'hybrid';
  banner_src: string | null;
  banner_alt: string | null;
  banner_width: number | null;
  banner_height: number | null;
  links: { label: string; url: string }[];
  registration_url: string | null;
  featured: boolean;
}

export interface ResourceRow {
  id: string;
  title: string;
  provider: string;
  kind: ResourceKind;
  level: ResourceLevel;
  url: string;
  description: string;
  topics: string[];
  image_src: string | null;
  image_alt: string | null;
  featured: boolean;
  sort_order: number;
}

export interface SettingRow {
  key: string;
  value: string;
}

export type Contacts = { -readonly [K in keyof typeof siteConfig.contacts]: string };

/* ─── Mapping ──────────────────────────────────────────────────────── */

export function eventFromRow(r: EventRow): AmartyaEvent {
  return {
    id: r.id ?? r.slug,
    slug: r.slug,
    title: r.title,
    kind: r.kind,
    summary: r.summary,
    startDate: r.start_date,
    endDate: r.end_date ?? undefined,
    mode: r.mode,
    banner: r.banner_src
      ? { src: r.banner_src, alt: r.banner_alt ?? r.title, width: r.banner_width ?? 1200, height: r.banner_height ?? 675 }
      : undefined,
    links: Array.isArray(r.links) ? r.links : [],
    registrationUrl: r.registration_url ?? undefined,
    featured: r.featured,
  };
}

export function resourceFromRow(r: ResourceRow): Resource {
  return {
    id: r.id,
    title: r.title,
    provider: r.provider,
    kind: r.kind,
    level: r.level,
    url: r.url,
    description: r.description,
    topics: r.topics ?? [],
    free: true,
    image: r.image_src ? { src: r.image_src, alt: r.image_alt ?? `${r.title} cover` } : undefined,
    featured: r.featured,
  };
}

const SETTING_TO_CONTACT: Record<string, keyof Contacts> = {
  contact_email: 'email',
  society_email: 'societyEmail',
  instagram_url: 'instagramUrl',
  instagram_handle: 'instagramHandle',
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

/* ─── Tiny cached stores ───────────────────────────────────────────── */

async function select<T>(table: string, query: string): Promise<T[]> {
  const res = await fetch(`${URL_BASE}/rest/v1/${table}?${query}`, {
    headers: { apikey: PUBLIC_KEY as string, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`${table}: ${res.status}`);
  return (await res.json()) as T[];
}

function createStore<T>(initial: T, load: () => Promise<T>) {
  let value = initial;
  let started = false;
  const listeners = new Set<() => void>();
  const refresh = async () => {
    if (!LIVE) return;
    try {
      const next = await load();
      value = next;
      listeners.forEach((l) => l());
    } catch {
      /* keep bundled content */
    }
  };
  return {
    subscribe(l: () => void) {
      listeners.add(l);
      if (!started) {
        started = true;
        void refresh();
      }
      return () => listeners.delete(l);
    },
    get: () => value,
    refresh,
  };
}

// The public archive includes editorial detail beyond the admin table's
// columns. Keep it even when an older seed is still live on Supabase.
export const bundledEvents = [...eventsData, ...recordedEvents];

export function mergeEvents(rows: EventRow[]) {
  const merged = new Map(bundledEvents.map((event) => [event.slug, event]));
  for (const row of rows) {
    const stored = eventFromRow(row);
    const local = merged.get(stored.slug);
    if (!local) {
      merged.set(stored.slug, stored);
      continue;
    }
    if (!local.startDate || !stored.startDate) continue;
    // Ignore the original mistimed seed, without writing to the database.
    if (local.slug === 'winter-finance-bootcamp-2026' && stored.startDate.startsWith('2025-')) continue;
    merged.set(stored.slug, {
      ...local,
      ...stored,
      id: local.id ?? stored.id,
      banner: stored.banner ?? local.banner,
      links: [...stored.links, ...local.links.filter((link) => !stored.links.some((s) => s.url === link.url))],
    });
  }
  return [...merged.values()];
}

const eventsStore = createStore<AmartyaEvent[]>(bundledEvents, async () => {
  const rows = await select<EventRow>('events', 'select=*&order=start_date.desc');
  return mergeEvents(rows);
});

const resourcesStore = createStore<Resource[]>(resourcesData, async () => {
  const rows = await select<ResourceRow>('resources', 'select=*&order=sort_order.asc,title.asc');
  const live = rows.map(resourceFromRow);
  const ids = new Set(live.map((item) => item.id));
  return [...live, ...resourcesData.filter((item) => !ids.has(item.id))];
});

const contactsStore = createStore<Contacts>({ ...siteConfig.contacts }, async () =>
  contactsFromRows(await select<SettingRow>('site_settings', 'select=key,value&key=in.(' + Object.keys(SETTING_TO_CONTACT).join(',') + ')'))
);

export function useEvents(): AmartyaEvent[] {
  return useSyncExternalStore(eventsStore.subscribe, eventsStore.get, eventsStore.get);
}

export function useResources(): Resource[] {
  return useSyncExternalStore(resourcesStore.subscribe, resourcesStore.get, resourcesStore.get);
}

export function useContacts(): Contacts {
  return useSyncExternalStore(contactsStore.subscribe, contactsStore.get, contactsStore.get);
}

/** True when the public site can read from Supabase. */
export const contentIsLive = LIVE;

/** Raw rows for the admin console (database shape, newest first where it matters). */
export async function loadRows(table: 'events'): Promise<EventRow[]>;
export async function loadRows(table: 'resources'): Promise<ResourceRow[]>;
export async function loadRows(table: 'site_settings'): Promise<SettingRow[]>;
export async function loadRows(table: 'events' | 'resources' | 'site_settings') {
  if (!URL_BASE || !PUBLIC_KEY) throw new Error('Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY).');
  const order = { events: 'start_date.desc', resources: 'sort_order.asc,title.asc', site_settings: 'key.asc' }[table];
  return select(table, `select=*&order=${order}`);
}

/** Re-read everything (used by the admin console after a save). */
export function refreshContent() {
  return Promise.all([eventsStore.refresh(), resourcesStore.refresh(), contactsStore.refresh()]);
}
