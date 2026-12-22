// Load the full library and editable row shapes only with the admin console.
import type { AmartyaEvent } from '@/content/events';
import { resourcesData, type Resource } from '@/content/resources';
import { bundledEvents, contentIsLive, isOldSeed, select, type EventRow, type ResourceRow, type SettingRow } from '@/lib/content';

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

export function adminResourceRows(rows: ResourceRow[]): ResourceRow[] {
  const local = new Map(resourcesData.map((item, i) => [item.id, rowFromResource(item, i)]));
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
  if (!contentIsLive) throw new Error('Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY).');
  if (table === 'events') return adminEventRows(await select<EventRow>('events', 'select=*&order=start_date.desc'));
  if (table === 'resources') return adminResourceRows(await select<ResourceRow>('resources', 'select=*&order=sort_order.asc,title.asc'));
  return select<SettingRow>('site_settings', 'select=*&order=key.asc');
}
