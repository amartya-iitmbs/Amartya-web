/**
 * Admin console: option lists, form drafts and client-side validation.
 * Rules mirror cleanEvent / cleanResource / cleanSetting in api/admin.ts so
 * the admin sees mistakes inline before the server ever rejects them.
 */
import type { EventKind } from '@/content/events';
import type { ResourceKind, ResourceLevel } from '@/content/resources';
import type { EventRow, ResourceRow } from '@/lib/content';

export type Table = 'events' | 'resources' | 'site_settings';
export type Errors = Record<string, string>;

/* ─── Options ──────────────────────────────────────────────────────── */

export const EVENT_KINDS: { value: EventKind; label: string }[] = [
  { value: 'bootcamp', label: 'Bootcamp' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'competition', label: 'Competition' },
  { value: 'speaker-session', label: 'Speaker session' },
  { value: 'case-study', label: 'Case study' },
];

export const EVENT_MODES: { value: EventRow['mode']; label: string }[] = [
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'hybrid', label: 'Hybrid' },
];

export const RESOURCE_KINDS: { value: ResourceKind; label: string }[] = [
  { value: 'playlist', label: 'Playlist' },
  { value: 'course', label: 'Course' },
  { value: 'book', label: 'Book' },
  { value: 'reading', label: 'Reading' },
  { value: 'tool', label: 'Tool' },
];

export const RESOURCE_LEVELS: { value: ResourceLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const labelOf = <T extends string>(list: { value: T; label: string }[], v: T) =>
  list.find((o) => o.value === v)?.label ?? v;

export const SETTINGS: {
  key: string;
  label: string;
  hint: string;
  type: 'email' | 'url' | 'text';
}[] = [
  { key: 'contact_email', label: 'Contact email', hint: 'Shown on the contact and join sections.', type: 'email' },
  { key: 'society_email', label: 'Society email', hint: 'The official society inbox.', type: 'email' },
  { key: 'instagram_url', label: 'Instagram link', hint: 'Full profile link, starting with https://', type: 'url' },
  { key: 'instagram_handle', label: 'Instagram handle', hint: 'For example @amartya.iitmbs', type: 'text' },
  { key: 'whatsapp_url', label: 'WhatsApp community link', hint: 'Invite link, starting with https://', type: 'url' },
  {
    key: 'bootcamp_schedule_url',
    label: 'Bootcamp schedule link',
    hint: 'Page with the current bootcamp schedule.',
    type: 'url',
  },
];

export const LIMITS = {
  title: 200,
  slug: 120,
  summary: 1000,
  url: 1000,
  alt: 300,
  linkLabel: 80,
  links: 10,
  provider: 120,
  description: 600,
  topics: 8,
  topic: 40,
  setting: 500,
} as const;

/* ─── Helpers ──────────────────────────────────────────────────────── */

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "Winter Finance Bootcamp 2026!" → "winter-finance-bootcamp-2026" */
export function slugify(s: string, max: number = LIMITS.slug): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max)
    .replace(/-+$/g, '');
}

function isHttps(v: string): boolean {
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
}

/** Optional/required link check. Site-relative paths ("/assets/…") pass when allowed. */
function checkUrl(errors: Errors, key: string, v: string, label: string, { required = false, relative = true } = {}) {
  const t = v.trim();
  if (!t) {
    if (required) errors[key] = `${label} is required.`;
    return;
  }
  if (t.length > LIMITS.url) errors[key] = `${label} is too long (max ${LIMITS.url}).`;
  else if (!(relative && t.startsWith('/')) && !isHttps(t))
    errors[key] = relative
      ? `${label} must start with https:// (or / for an image on this site).`
      : `${label} must start with https://`;
}

function checkText(errors: Errors, key: string, v: string, label: string, max: number, required = false) {
  const t = v.trim();
  if (!t && required) errors[key] = `${label} is required.`;
  else if (t.length > max) errors[key] = `${label} is too long (max ${max}).`;
}

function checkInt(errors: Errors, key: string, v: string, label: string) {
  const t = v.trim();
  if (!t) return;
  const n = Number(t);
  if (!Number.isInteger(n) || n < 0 || n > 100000) errors[key] = `${label} must be a whole number.`;
}

function validDate(v: string): boolean {
  if (!DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

const orNull = (v: string) => v.trim() || null;
const intOrNull = (v: string) => (v.trim() ? Number(v.trim()) : null);

/* ─── Events ───────────────────────────────────────────────────────── */

export interface LinkDraft {
  key: number;
  label: string;
  url: string;
}

export interface EventDraft {
  id?: string;
  title: string;
  slug: string;
  kind: EventKind;
  mode: EventRow['mode'];
  start_date: string;
  end_date: string;
  summary: string;
  banner_src: string;
  banner_alt: string;
  banner_width: string;
  banner_height: string;
  registration_url: string;
  links: LinkDraft[];
  featured: boolean;
}

let linkKey = 0;
export const newLink = (label = '', url = ''): LinkDraft => ({ key: ++linkKey, label, url });

export function eventDraft(row?: EventRow): EventDraft {
  return {
    id: row?.id,
    title: row?.title ?? '',
    slug: row?.slug ?? '',
    kind: row?.kind ?? 'workshop',
    mode: row?.mode ?? 'online',
    start_date: row?.start_date ?? '',
    end_date: row?.end_date ?? '',
    summary: row?.summary ?? '',
    banner_src: row?.banner_src ?? '',
    banner_alt: row?.banner_alt ?? '',
    banner_width: row?.banner_width != null ? String(row.banner_width) : '',
    banner_height: row?.banner_height != null ? String(row.banner_height) : '',
    registration_url: row?.registration_url ?? '',
    links: (Array.isArray(row?.links) ? row.links : []).map((l) => newLink(l.label, l.url)),
    featured: row?.featured ?? false,
  };
}

/** Links with both fields blank are treated as removed. */
const filledLinks = (d: EventDraft) => d.links.filter((l) => l.label.trim() || l.url.trim());

export function validateEvent(d: EventDraft, others: EventRow[]): Errors {
  const e: Errors = {};
  checkText(e, 'title', d.title, 'Title', LIMITS.title, true);

  const slug = d.slug.trim();
  if (!slug) e.slug = 'Slug is required.';
  else if (slug.length > LIMITS.slug) e.slug = `Slug is too long (max ${LIMITS.slug}).`;
  else if (!SLUG.test(slug)) e.slug = 'Use lowercase letters, numbers and single hyphens.';
  else if (others.some((o) => o.slug === slug && o.id !== d.id)) e.slug = 'Another event already uses this slug.';

  if (!EVENT_KINDS.some((k) => k.value === d.kind)) e.kind = 'Choose a kind.';
  if (!EVENT_MODES.some((m) => m.value === d.mode)) e.mode = 'Choose a mode.';

  if (!d.start_date) e.start_date = 'Start date is required.';
  else if (!validDate(d.start_date)) e.start_date = 'Enter a valid date.';
  if (d.end_date) {
    if (!validDate(d.end_date)) e.end_date = 'Enter a valid date.';
    else if (validDate(d.start_date) && d.end_date < d.start_date) e.end_date = 'End date can’t be before the start date.';
  }

  checkText(e, 'summary', d.summary, 'Summary', LIMITS.summary);
  checkUrl(e, 'banner_src', d.banner_src, 'Banner image');
  checkText(e, 'banner_alt', d.banner_alt, 'Alt text', LIMITS.alt);
  checkInt(e, 'banner_width', d.banner_width, 'Width');
  checkInt(e, 'banner_height', d.banner_height, 'Height');
  checkUrl(e, 'registration_url', d.registration_url, 'Registration link', { relative: false });

  const links = filledLinks(d);
  if (links.length > LIMITS.links) e.links = `At most ${LIMITS.links} links.`;
  links.forEach((l) => {
    checkText(e, `link-${l.key}-label`, l.label, 'Label', LIMITS.linkLabel, true);
    checkUrl(e, `link-${l.key}-url`, l.url, 'Link', { required: true });
  });
  return e;
}

/** The exact payload cleanEvent() expects. */
export function eventRowFromDraft(d: EventDraft): Omit<EventRow, 'id'> & { id?: string } {
  const row: Omit<EventRow, 'id'> & { id?: string } = {
    slug: d.slug.trim(),
    title: d.title.trim(),
    kind: d.kind,
    summary: d.summary.trim(),
    start_date: d.start_date,
    end_date: d.end_date || null,
    mode: d.mode,
    banner_src: orNull(d.banner_src),
    banner_alt: orNull(d.banner_alt),
    banner_width: intOrNull(d.banner_width),
    banner_height: intOrNull(d.banner_height),
    links: filledLinks(d).map((l) => ({ label: l.label.trim(), url: l.url.trim() })),
    registration_url: orNull(d.registration_url),
    featured: d.featured,
  };
  if (d.id) row.id = d.id;
  return row;
}

/* ─── Resources ────────────────────────────────────────────────────── */

export interface ResourceDraft {
  isNew: boolean;
  id: string;
  title: string;
  provider: string;
  kind: ResourceKind;
  level: ResourceLevel;
  url: string;
  description: string;
  topics: string;
  image_src: string;
  image_alt: string;
  featured: boolean;
  sort_order: string;
}

export function resourceDraft(row?: ResourceRow): ResourceDraft {
  return {
    isNew: !row,
    id: row?.id ?? '',
    title: row?.title ?? '',
    provider: row?.provider ?? '',
    kind: row?.kind ?? 'playlist',
    level: row?.level ?? 'beginner',
    url: row?.url ?? '',
    description: row?.description ?? '',
    topics: (row?.topics ?? []).join(', '),
    image_src: row?.image_src ?? '',
    image_alt: row?.image_alt ?? '',
    featured: row?.featured ?? false,
    sort_order: String(row?.sort_order ?? 0),
  };
}

export const splitTopics = (s: string) =>
  s
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

export function validateResource(d: ResourceDraft, others: ResourceRow[]): Errors {
  const e: Errors = {};
  checkText(e, 'title', d.title, 'Title', LIMITS.title, true);

  const id = d.id.trim();
  if (!id) e.id = 'Id is required.';
  else if (id.length > LIMITS.slug) e.id = `Id is too long (max ${LIMITS.slug}).`;
  else if (!SLUG.test(id)) e.id = 'Use lowercase letters, numbers and single hyphens.';
  else if (d.isNew && others.some((o) => o.id === id)) e.id = 'Another resource already uses this id.';

  checkText(e, 'provider', d.provider, 'Provider', LIMITS.provider, true);
  if (!RESOURCE_KINDS.some((k) => k.value === d.kind)) e.kind = 'Choose a type.';
  if (!RESOURCE_LEVELS.some((l) => l.value === d.level)) e.level = 'Choose a level.';
  checkUrl(e, 'url', d.url, 'Link', { required: true, relative: false });
  checkText(e, 'description', d.description, 'Description', LIMITS.description);

  const topics = splitTopics(d.topics);
  if (topics.length > LIMITS.topics) e.topics = `At most ${LIMITS.topics} topics.`;
  else if (topics.some((t) => t.length > LIMITS.topic)) e.topics = `Each topic must be ${LIMITS.topic} characters or fewer.`;

  checkUrl(e, 'image_src', d.image_src, 'Poster image');
  checkText(e, 'image_alt', d.image_alt, 'Alt text', LIMITS.alt);
  checkInt(e, 'sort_order', d.sort_order, 'Order');
  return e;
}

/** The exact payload cleanResource() expects. */
export function resourceRowFromDraft(d: ResourceDraft): ResourceRow {
  return {
    id: d.id.trim(),
    title: d.title.trim(),
    provider: d.provider.trim(),
    kind: d.kind,
    level: d.level,
    url: d.url.trim(),
    description: d.description.trim(),
    topics: splitTopics(d.topics),
    image_src: orNull(d.image_src),
    image_alt: orNull(d.image_alt),
    featured: d.featured,
    sort_order: intOrNull(d.sort_order) ?? 0,
  };
}

/* ─── Settings ─────────────────────────────────────────────────────── */

export function validateSetting(key: string, value: string): string | undefined {
  const spec = SETTINGS.find((s) => s.key === key);
  const t = value.trim();
  if (!t) return 'A value is required.';
  if (t.length > LIMITS.setting) return `Too long (max ${LIMITS.setting}).`;
  if (spec?.type === 'url' && !t.startsWith('/') && !isHttps(t)) return 'Must start with https://';
  if (spec?.type === 'email' && !EMAIL.test(t)) return 'Enter a valid email address.';
  return undefined;
}

/** Image src the preview can try to load. */
export const previewable = (src: string) => {
  const t = src.trim();
  return t.startsWith('/') || isHttps(t) ? t : '';
};

export function formatDates(start: string, end: string | null): string {
  const fmt = (v: string) => {
    if (!validDate(v)) return v;
    return new Date(`${v}T00:00:00Z`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  };
  return end && end !== start ? `${fmt(start)} – ${fmt(end)}` : fmt(start);
}
