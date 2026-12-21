// Catalog reconciliation is shared by the server and the migration tests.
// Keep file-based records out of the live browser build.
import { eventsData, recordedEvents, type AmartyaEvent, type EventKind } from '../content/events.ts';
import type { Resource, ResourceKind, ResourceLevel } from '../content/resources.ts';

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
  /** Last saved revision, used for conditional editor writes only. */
  updated_at?: string;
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
  /** Last saved revision, used for conditional editor writes only. */
  updated_at?: string;
  bundled?: boolean;
}

/** Rows gain these columns with 0006_sync_content.sql; older rows leave them undefined. */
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

// The public archive includes editorial detail beyond the admin table's
// columns. Keep it even when an older seed is still live on Supabase.
export const bundledEvents = [...eventsData, ...recordedEvents];

/** Only the legacy seed predates the editor's visibility field. Never discard a saved edit by year. */
export const isOldSeed = (r: EventRow) =>
  !('hidden' in r) && r.slug === 'winter-finance-bootcamp-2026' && r.title === 'Winter Finance Bootcamp'
  && r.start_date === '2025-01-02' && r.end_date === '2025-02-05';

export function mergeEvents(rows: EventRow[], bundled = bundledEvents) {
  const merged = new Map(bundled.map((event) => [event.slug, event]));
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
    // The registration deadline lives in the file and belongs to this signup URL.
    const cutoff = stored.startDate && stored.registrationUrl && stored.registrationUrl === local.registrationUrl
      ? local.registrationCloses : undefined;
    merged.set(stored.slug, {
      ...(complete ? { schedule, gallery, testimonials, collaborators } : local),
      ...stored,
      id: local.id,
      registrationCloses: cutoff,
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
