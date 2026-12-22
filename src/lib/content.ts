/**
 * Live site content from Supabase (events, resources, site_settings).
 *
 * Each hook returns the bundled content immediately, then merges in the
 * database version once it loads — so pages never wait on the network and
 * still work if Supabase is unreachable or not configured. Reads use the
 * public (publishable) key; row-level security allows select only. All
 * writes go through /api/admin on the server.
 */
import { useMemo, useSyncExternalStore } from 'react';
import { eventsData, recordedEvents, type AmartyaEvent, type EventKind } from '@/content/events';
import type { Resource, ResourceKind, ResourceLevel } from '@/content/resources';
import { featuredResources } from '@/content/featuredResources';
import { statsData, type StatItem } from '@/content/stats';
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
  /** Null for past sessions whose date was never confirmed. */
  start_date: string | null;
  end_date: string | null;
  start_time?: string | null;
  end_time?: string | null;
  mode: 'online' | 'offline' | 'hybrid' | null;
  venue?: string | null;
  speakers?: { name: string; role?: string }[] | null;
  highlights?: string | null;
  banner_src: string | null;
  banner_alt: string | null;
  banner_width: number | null;
  banner_height: number | null;
  links: { label: string; url: string }[];
  registration_url: string | null;
  featured: boolean;
  /** Kept in the database but not shown on the website. */
  hidden?: boolean;
  /** Admin only: also written into the site's code, so it can be hidden but not deleted. */
  bundled?: boolean;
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
  hidden?: boolean;
  bundled?: boolean;
}

export interface SettingRow {
  key: string;
  value: string;
}

export type Contacts = { -readonly [K in keyof typeof siteConfig.contacts]: string };

/* ─── Mapping ──────────────────────────────────────────────────────── */

/** Rows gain these columns with 0005_sync_content.sql; older rows leave them undefined. */
const optional = <T,>(v: T | null | undefined) => v ?? undefined;

export function eventFromRow(r: EventRow): AmartyaEvent {
  const details = {
    id: r.id ?? r.slug,
    slug: r.slug,
    title: r.title,
    kind: r.kind,
    summary: r.summary,
    mode: optional(r.mode),
    banner: r.banner_src
      ? { src: r.banner_src, alt: r.banner_alt ?? r.title, width: r.banner_width ?? 1200, height: r.banner_height ?? 675 }
      : undefined,
    links: Array.isArray(r.links) ? r.links : [],
    featured: r.featured,
    ...('venue' in r && { venue: optional(r.venue) }),
    ...('highlights' in r && { highlights: optional(r.highlights) }),
    ...('speakers' in r && { speakers: r.speakers?.length ? r.speakers : undefined }),
  };
  if (!r.start_date) return { ...details, archived: true };
  return {
    ...details,
    startDate: r.start_date,
    endDate: optional(r.end_date),
    registrationUrl: optional(r.registration_url),
    ...('start_time' in r && { startTime: optional(r.start_time) }),
    ...('end_time' in r && { endTime: optional(r.end_time) }),
  };
}

/** The database shape of an event written in src/content/events.ts. */
function rowFromEvent(e: AmartyaEvent): EventRow {
  return {
    slug: e.slug,
    title: e.title,
    kind: e.kind,
    summary: e.summary,
    start_date: e.startDate ?? null,
    end_date: e.endDate ?? null,
    start_time: e.startTime ?? null,
    end_time: e.endTime ?? null,
    mode: e.mode ?? null,
    venue: e.venue ?? null,
    speakers: e.speakers ?? [],
    highlights: e.highlights ?? null,
    banner_src: e.banner?.src ?? null,
    banner_alt: e.banner?.alt ?? null,
    banner_width: e.banner?.width ?? null,
    banner_height: e.banner?.height ?? null,
    links: e.links,
    registration_url: e.registrationUrl ?? null,
    featured: Boolean(e.featured),
    hidden: false,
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

function rowFromResource(r: Resource, index: number): ResourceRow {
  return {
    id: r.id,
    title: r.title,
    provider: r.provider,
    kind: r.kind,
    level: r.level,
    url: r.url,
    description: r.description,
    topics: r.topics,
    image_src: r.image?.src ?? null,
    image_alt: r.image?.alt ?? null,
    featured: Boolean(r.featured),
    sort_order: index,
    hidden: false,
  };
}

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

/** The first bootcamp row was seeded with the wrong year and never edited. */
const isOldSeed = (r: EventRow) => r.slug === 'winter-finance-bootcamp-2026' && Boolean(r.start_date?.startsWith('2025-'));

export function mergeEvents(rows: EventRow[]) {
  const merged = new Map(bundledEvents.map((event) => [event.slug, event]));
  for (const row of rows) {
    if (row.hidden) {
      merged.delete(row.slug);
      continue;
    }
    if (isOldSeed(row)) continue;
    const stored = eventFromRow(row);
    const local = merged.get(stored.slug);
    if (!local) {
      merged.set(stored.slug, stored);
      continue;
    }
    // The database decides everything it has a column for. The files add what
    // it doesn't hold: schedules, galleries, quotes and collaborators.
    const complete = 'hidden' in row;
    const { schedule, gallery, testimonials, collaborators } = local;
    merged.set(stored.slug, {
      ...(complete ? { schedule, gallery, testimonials, collaborators } : local),
      ...stored,
      id: local.id,
      banner: stored.banner
        ? { ...stored.banner, source: stored.banner.src === local.banner?.src ? local.banner.source : undefined }
        : complete ? undefined : local.banner,
      links: complete
        ? stored.links
        : [...stored.links, ...local.links.filter((link) => !stored.links.some((s) => s.url === link.url))],
    } as AmartyaEvent);
  }
  return [...merged.values()];
}

export function mergeResources(rows: ResourceRow[], bundled: Resource[]): Resource[] {
  if (!rows.length) return bundled;
  // Hidden rows still claim their IDs, so bundled copies stay hidden.
  const ids = new Set(rows.map((row) => row.id));
  return [...rows.filter((row) => !row.hidden).map(resourceFromRow), ...bundled.filter((item) => !ids.has(item.id))];
}

const eventsStore = createStore<AmartyaEvent[]>(bundledEvents, async () => {
  const rows = await select<EventRow>('events', 'select=*&order=start_date.desc');
  return mergeEvents(rows);
});

type ResourceSnapshot = { rows: ResourceRow[]; fallback?: Resource[] };

// A partial sync can hide a featured pick without providing a replacement.
// Only then does the homepage need the rest of the bundled library.
export async function resourceSnapshot(rows: ResourceRow[]): Promise<ResourceSnapshot> {
  if (rows.some(row => row.hidden) && mergeResources(rows, featuredResources).length < 3) {
    try {
      const { resourcesData } = await import('@/content/resources');
      return { rows, fallback: resourcesData };
    } catch {
      // Keep the visibility decisions even if the extra chunk is unavailable.
    }
  }
  return { rows };
}

const resourcesStore = createStore<ResourceSnapshot>({ rows: [] }, async () => {
  const rows = await select<ResourceRow>('resources', 'select=*&order=sort_order.asc,title.asc');
  return resourceSnapshot(rows);
});

type Settings = { contacts: Contacts; stats: StatItem[] };

const settingsStore = createStore<Settings>({ contacts: { ...siteConfig.contacts }, stats: statsData.items }, async () => {
  const rows = await select<SettingRow>('site_settings', 'select=key,value');
  return { contacts: contactsFromRows(rows), stats: statsFromRows(rows) };
});

export function useEvents(): AmartyaEvent[] {
  return useSyncExternalStore(eventsStore.subscribe, eventsStore.get, eventsStore.get);
}

export function useResources(bundled: Resource[]): Resource[] {
  const snapshot = useSyncExternalStore(resourcesStore.subscribe, resourcesStore.get, resourcesStore.get);
  return useMemo(() => mergeResources(snapshot.rows, snapshot.fallback ?? bundled), [snapshot, bundled]);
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

/* ─── Admin console ────────────────────────────────────────────────── */

const newestFirst = (a: EventRow, b: EventRow) => (b.start_date ?? '').localeCompare(a.start_date ?? '');

/**
 * Every event the website shows, whether it is stored in the database yet or
 * only written in the code. Saving one that has no `id` adds it to the database.
 */
export function adminEventRows(rows: EventRow[]): EventRow[] {
  const stored = new Map(rows.map((row) => [row.slug, row]));
  const site = bundledEvents.map((event) => {
    const row = stored.get(event.slug);
    stored.delete(event.slug);
    const local = { ...rowFromEvent(event), bundled: true };
    if (!row) return local;
    return isOldSeed(row) ? { ...local, id: row.id } : { ...local, ...row };
  });
  return [...site, ...stored.values()].sort(newestFirst);
}

export function adminResourceRows(rows: ResourceRow[], bundled: Resource[]): ResourceRow[] {
  const local = new Map(bundled.map((item, i) => [item.id, rowFromResource(item, i)]));
  const ids = new Set(rows.map((row) => row.id));
  return [
    ...rows.map((row) => ({ ...row, bundled: local.has(row.id) })),
    ...[...local.values()].filter((row) => !ids.has(row.id)).map((row) => ({ ...row, bundled: true })),
  ];
}

export async function loadRows(table: 'events'): Promise<EventRow[]>;
export async function loadRows(table: 'resources'): Promise<ResourceRow[]>;
export async function loadRows(table: 'site_settings'): Promise<SettingRow[]>;
export async function loadRows(table: 'events' | 'resources' | 'site_settings') {
  if (!URL_BASE || !PUBLIC_KEY) throw new Error('Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY).');
  if (table === 'events') return adminEventRows(await select<EventRow>('events', 'select=*&order=start_date.desc'));
  if (table === 'resources') {
    const [rows, { resourcesData }] = await Promise.all([
      select<ResourceRow>('resources', 'select=*&order=sort_order.asc,title.asc'),
      import('@/content/resources'),
    ]);
    return adminResourceRows(rows, resourcesData);
  }
  return select<SettingRow>('site_settings', 'select=*&order=key.asc');
}

/** False until supabase/migrations/0005_sync_content.sql has been run. */
export async function databaseIsCurrent(): Promise<boolean> {
  if (!URL_BASE || !PUBLIC_KEY) return false;
  const res = await fetch(`${URL_BASE}/rest/v1/events?select=hidden&limit=1`, { headers: { apikey: PUBLIC_KEY } });
  return res.ok;
}

/** Re-read everything (used by the admin console after a save). */
export function refreshContent() {
  return Promise.all([eventsStore.refresh(), resourcesStore.refresh(), settingsStore.refresh()]);
}
