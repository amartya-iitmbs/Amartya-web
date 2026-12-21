/**
 * /api/admin — server-side check for the super-admin key.
 *
 *   GET    → { authenticated }            (reads the session cookie)
 *   POST   → { key } sets a session cookie when the key matches ADMIN_KEY
 *   DELETE → clears the session cookie
 *
 *   POST   → { action: 'list', table } reads editor rows including hidden entries
 *   POST   → { action: 'save' | 'delete', table, row | id } edits site content
 *            in Supabase (events, resources, site_settings); needs a session
 *   POST   → { action: 'upload', data } stores an event image (base64) in the
 *            public event-images bucket and returns its link; needs a session
 *
 * The key lives only in the server environment (ADMIN_KEY — never a VITE_
 * variable), is compared in constant time, and wrong guesses are rate-limited.
 * The session is an HMAC-signed, HttpOnly, SameSite=Strict cookie valid 8 hours.
 *
 * Runs as a Vercel Node function in production; vite.config.ts mounts the same
 * handler for local development.
 */
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { adminEventRows, adminResourceRows } from '../src/lib/editorRows.ts';
import { bundledEvents, type EventRow, type ResourceRow } from '../src/lib/catalog.ts';
import { resourcesData } from '../src/content/resources.ts';

export interface AdminEnv {
  ADMIN_KEY?: string;
  ADMIN_SESSION_SECRET?: string;
  /** Supabase project URL (falls back to VITE_SUPABASE_URL). */
  SUPABASE_URL?: string;
  /** Server-only secret key (sb_secret_… or legacy service_role). Never VITE_. */
  SUPABASE_SECRET_KEY?: string;
}

interface AdminRequest {
  method: string;
  cookieHeader: string;
  host: string;
  ip: string;
  body: unknown;
}

interface AdminResult {
  status: number;
  setCookie?: string;
  body: Record<string, unknown>;
}

const COOKIE = 'amartya_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const MAX_ATTEMPTS = 5;
const LOCK_MS = 15 * 60 * 1000;

// Per-instance memory: enough to slow guessing; resets when the function cold-starts.
const attempts = new Map<string, { count: number; until: number }>();

const digest = (v: string) => createHash('sha256').update(v).digest();
const sameString = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

function sessionSecret(env: AdminEnv): string {
  return env.ADMIN_SESSION_SECRET || createHash('sha256').update(`amartya-session:${env.ADMIN_KEY}`).digest('hex');
}

function signSession(env: AdminEnv): string {
  const body = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS })).toString('base64url');
  const mac = createHmac('sha256', sessionSecret(env)).update(body).digest('base64url');
  return `${body}.${mac}`;
}

function validSession(token: string | undefined, env: AdminEnv): boolean {
  if (!token) return false;
  const [body, mac] = token.split('.');
  if (!body || !mac) return false;
  const expected = createHmac('sha256', sessionSecret(env)).update(body).digest('base64url');
  if (!sameString(mac, expected)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as { exp?: unknown };
    return typeof exp === 'number' && exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

function readCookie(header: string, name: string): string | undefined {
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return undefined;
}

function cookie(value: string, maxAge: number, host: string): string {
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
  return `${COOKIE}=${value}; Path=/api/admin; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${local ? '' : '; Secure'}`;
}

/* ─── Site content (Supabase) ───────────────────────────────────────── */

type Table = 'events' | 'resources' | 'site_settings';
type Row = Record<string, unknown>;

class InputError extends Error {}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const UUID = /^[0-9a-f-]{36}$/i;

function str(v: unknown, field: string, { required = false, max = 2000 } = {}): string | null {
  if (v === undefined || v === null || v === '') {
    if (required) throw new InputError(`${field} is required.`);
    return null;
  }
  if (typeof v !== 'string') throw new InputError(`${field} must be text.`);
  const t = v.trim();
  if (required && !t) throw new InputError(`${field} is required.`);
  if (t.length > max) throw new InputError(`${field} is too long (max ${max}).`);
  return t || null;
}
function oneOf<T extends string>(v: unknown, field: string, allowed: readonly T[]): T {
  if (typeof v !== 'string' || !allowed.includes(v as T)) throw new InputError(`${field} must be one of: ${allowed.join(', ')}.`);
  return v as T;
}
function url(v: unknown, field: string, required = false): string | null {
  const u = str(v, field, { required, max: 1000 });
  if (u === null) return null;
  if (u.startsWith('/')) return u; // site-relative asset
  try {
    const parsed = new URL(u);
    if (parsed.protocol !== 'https:') throw new Error();
  } catch {
    throw new InputError(`${field} must be an https:// link.`);
  }
  return u;
}
function int(v: unknown, field: string): number | null {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0 || n > 100000) throw new InputError(`${field} must be a whole number.`);
  return n;
}

function time(v: unknown, field: string): string | null {
  const t = str(v, field);
  if (t && !TIME.test(t)) throw new InputError(`${field} must be HH:MM.`);
  return t;
}

function cleanEvent(r: Row): Row {
  // Only past sessions whose date was never confirmed go without one
  const start = str(r.start_date, 'Start date');
  if (start && !DATE.test(start)) throw new InputError('Start date must be YYYY-MM-DD.');
  const end = str(r.end_date, 'End date');
  if (end && !start) throw new InputError('Add a start date before the end date.');
  if (end && (!DATE.test(end) || end < start!)) throw new InputError('End date must be YYYY-MM-DD and not before the start.');
  const startTime = time(r.start_time, 'Start time');
  const endTime = time(r.end_time, 'End time');
  if ((startTime || endTime) && !start) throw new InputError('Add a start date before the time.');
  if (endTime && !startTime) throw new InputError('Add a start time before the end time.');
  if (startTime && endTime && (!end || end === start) && endTime <= startTime) throw new InputError('End time must be after the start time.');
  const speakers = Array.isArray(r.speakers) ? r.speakers : [];
  if (speakers.length > 12) throw new InputError('At most 12 speakers.');
  const slug = str(r.slug, 'Slug', { required: true, max: 120 });
  if (!SLUG.test(slug!)) throw new InputError('Slug may use lowercase letters, numbers and single hyphens.');
  const links = Array.isArray(r.links) ? r.links : [];
  if (links.length > 10) throw new InputError('At most 10 links.');
  const row: Row = {
    slug,
    title: str(r.title, 'Title', { required: true, max: 200 }),
    kind: oneOf(r.kind, 'Kind', ['bootcamp', 'workshop', 'competition', 'speaker-session', 'case-study', 'orientation'] as const),
    summary: str(r.summary, 'Summary', { max: 1000 }) ?? '',
    start_date: start,
    end_date: end,
    start_time: startTime,
    end_time: endTime,
    mode: r.mode ? oneOf(r.mode, 'Mode', ['online', 'offline', 'hybrid'] as const) : null,
    venue: str(r.venue, 'Venue', { max: 200 }),
    speakers: speakers.map((s, i) => {
      const name = str((s as Row)?.name, `Speaker ${i + 1} name`, { required: true, max: 120 });
      const role = str((s as Row)?.role, `Speaker ${i + 1} role`, { max: 200 });
      return role ? { name, role } : { name };
    }),
    highlights: str(r.highlights, 'Highlights', { max: 1000 }),
    banner_src: url(r.banner_src, 'Banner image'),
    banner_alt: str(r.banner_alt, 'Banner description', { max: 300 }),
    banner_width: int(r.banner_width, 'Banner width'),
    banner_height: int(r.banner_height, 'Banner height'),
    links: links.map((l, i) => ({
      label: str((l as Row)?.label, `Link ${i + 1} label`, { required: true, max: 80 }),
      url: url((l as Row)?.url, `Link ${i + 1} URL`, true),
    })),
    registration_url: url(r.registration_url, 'Registration link'),
    featured: Boolean(r.featured),
    hidden: Boolean(r.hidden),
  };
  if (r.id !== undefined && r.id !== null && r.id !== '') {
    if (typeof r.id !== 'string' || !UUID.test(r.id)) throw new InputError('Invalid event id.');
    row.id = r.id;
  }
  return row;
}

function cleanResource(r: Row): Row {
  const id = str(r.id, 'Id', { required: true, max: 120 });
  if (!SLUG.test(id!)) throw new InputError('Id may use lowercase letters, numbers and single hyphens.');
  const topics = Array.isArray(r.topics) ? r.topics : [];
  if (topics.length > 8) throw new InputError('At most 8 topics.');
  return {
    id,
    title: str(r.title, 'Title', { required: true, max: 200 }),
    provider: str(r.provider, 'Provider', { required: true, max: 120 }),
    kind: oneOf(r.kind, 'Type', ['playlist', 'course', 'book', 'reading', 'tool'] as const),
    level: oneOf(r.level, 'Level', ['beginner', 'intermediate', 'advanced'] as const),
    url: url(r.url, 'Link', true),
    description: str(r.description, 'Description', { max: 600 }) ?? '',
    topics: topics.map((t, i) => str(t, `Topic ${i + 1}`, { required: true, max: 40 })),
    image_src: url(r.image_src, 'Poster image'),
    image_alt: str(r.image_alt, 'Poster description', { max: 300 }),
    featured: Boolean(r.featured),
    sort_order: int(r.sort_order, 'Order') ?? 0,
    hidden: Boolean(r.hidden),
  };
}

const SETTING_KEYS = [
  'contact_email', 'society_email', 'instagram_url', 'instagram_handle', 'linkedin_url', 'bootcamp_schedule_url',
  'stat_members', 'stat_cohorts', 'stat_case_studies', 'stat_projects'] as const;

function cleanSetting(r: Row): Row {
  const key = oneOf(r.key, 'Setting', SETTING_KEYS);
  let value = str(r.value, 'Value', { required: true, max: 500 })!;
  if (key.endsWith('_url')) value = url(value, 'Value', true)!;
  if (key.endsWith('_email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new InputError('Enter a valid email address.');
  if (key.startsWith('stat_') && !/^\d{1,7}\D{0,4}$/.test(value)) throw new InputError('Enter a number, for example 260 or 260+.');
  return { key, value };
}

const TABLES: Record<Table, { pk: string; clean: (r: Row) => Row }> = {
  events: { pk: 'id', clean: cleanEvent },
  resources: { pk: 'id', clean: cleanResource },
  site_settings: { pk: 'key', clean: cleanSetting },
};

async function supabase(env: AdminEnv, method: string, pathAndQuery: string, body?: unknown): Promise<AdminResult> {
  const base = env.SUPABASE_URL?.replace(/\/+$/, '');
  const secret = env.SUPABASE_SECRET_KEY;
  if (!base || !secret) {
    return { status: 503, body: { error: 'Editing is not configured: set SUPABASE_URL and SUPABASE_SECRET_KEY on the server.' } };
  }
  const headers: Record<string, string> = {
    apikey: secret,
    'Content-Type': 'application/json',
    Prefer: pathAndQuery.startsWith('site_settings?on_conflict=')
      ? 'return=representation,resolution=merge-duplicates'
      : 'return=representation',
  };
  if (secret.startsWith('eyJ')) headers.Authorization = `Bearer ${secret}`; // legacy service_role JWT
  const res = await fetch(`${base}/rest/v1/${pathAndQuery}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
    .catch(() => null);
  if (!res) return { status: 502, body: { error: 'Could not reach the content database.' } };
  const text = await res.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const { code, message } = (data ?? {}) as { code?: string; message?: string };
    // Missing column or table: the setup SQL hasn't been run on this project yet
    if (code === 'PGRST204' || code === 'PGRST205' || code === '42703' || code === '42P01') {
      return { status: 400, body: { error: 'The database needs an update first: run supabase/migrations/0006_sync_content.sql in the Supabase SQL editor.' } };
    }
    if (code === '23505') return { status: 409, body: { error: 'Another entry already uses this slug or ID. Reload before editing.' } };
    const msg = message ?? `Database error (${res.status}).`;
    return { status: res.status >= 500 ? 502 : 400, body: { error: msg } };
  }
  return { status: 200, body: { ok: true, rows: data } };
}

const order = {
  events: 'start_date.desc',
  resources: 'sort_order.asc,title.asc',
  site_settings: 'key.asc',
} as const;

// This read uses the same session guard as writes. Public queries deliberately
// omit hidden rows, which would otherwise reappear as file-only editor entries.
async function listContent(table: Table, env: AdminEnv): Promise<AdminResult> {
  const result = await supabase(env, 'GET', table + '?select=*&order=' + order[table]);
  if (result.status !== 200) return result;
  const rows = result.body.rows;
  if (!Array.isArray(rows)) return { status: 502, body: { error: 'Invalid editor response.' } };
  if (table === 'events') result.body.rows = adminEventRows(rows as EventRow[]);
  if (table === 'resources') result.body.rows = adminResourceRows(rows as ResourceRow[]);
  return result;
}

const protectedRecord = { status: 409, body: { error: 'Keep the original identifier for a bundled entry. Hide it instead of deleting it.' } };

async function checkEventChange(env: AdminEnv, id: string, nextSlug?: string): Promise<AdminResult | undefined> {
  if (!UUID.test(id)) throw new InputError('Invalid event id.');
  const before = await supabase(env, 'GET', 'events?select=slug&id=eq.' + encodeURIComponent(id));
  if (before.status !== 200) return before;
  const slug = (before.body.rows as { slug: string }[] | undefined)?.[0]?.slug;
  if (!slug) return { status: 409, body: { error: 'Event changed. Reload before editing.' } };
  if (nextSlug !== slug && bundledEvents.some(e => e.slug === slug || e.slug === nextSlug)) return protectedRecord;
}

// A tab opened before the visibility upgrade may hold a file copy for a
// now-hidden record. Only update the exact revision the editor loaded.
async function changeRecord(
  env: AdminEnv, table: 'events' | 'resources', id: string, revision: unknown, changes?: Row
): Promise<AdminResult> {
  const stale = { status: 409, body: { error: 'This entry changed or the editor is out of date. Reload before editing.' } };
  if (typeof revision !== 'string' || !Number.isFinite(Date.parse(revision))) return stale;
  const query = table + '?id=eq.' + encodeURIComponent(id) + '&updated_at=eq.' + encodeURIComponent(revision);
  const result = await supabase(env, changes ? 'PATCH' : 'DELETE', query, changes);
  if (result.status !== 200) return result;
  return Array.isArray(result.body.rows) && result.body.rows.length === 1 ? result : stale;
}

const BUCKET = 'event-images';
const MAX_IMAGE = 3 * 1024 * 1024;

/** Trust the file's own first bytes, not the name or type the browser sends. */
function imageType(b: Buffer): { ext: string; mime: string } | null {
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { ext: 'jpg', mime: 'image/jpeg' };
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', mime: 'image/png' };
  return null;
}

async function uploadImage(data: unknown, env: AdminEnv): Promise<AdminResult> {
  const base = env.SUPABASE_URL?.replace(/\/+$/, '');
  const secret = env.SUPABASE_SECRET_KEY;
  if (!base || !secret) {
    return { status: 503, body: { error: 'Uploading is not configured: set SUPABASE_URL and SUPABASE_SECRET_KEY on the server.' } };
  }
  const file = Buffer.from(typeof data === 'string' ? data : '', 'base64');
  if (file.length > MAX_IMAGE) return { status: 400, body: { error: 'The image is too large (max 3 MB).' } };
  const type = imageType(file);
  if (!type) return { status: 400, body: { error: 'Choose a JPG, PNG or WebP image.' } };

  const name = `${randomUUID()}.${type.ext}`;
  const headers: Record<string, string> = { apikey: secret, 'Content-Type': type.mime, 'Cache-Control': 'max-age=31536000' };
  if (secret.startsWith('eyJ')) headers.Authorization = `Bearer ${secret}`;
  const res = await fetch(`${base}/storage/v1/object/${BUCKET}/${name}`, { method: 'POST', headers, body: new Uint8Array(file) });
  if (!res.ok) {
    const { message = '' } = (await res.json().catch(() => ({}))) as { message?: string };
    return {
      status: res.status >= 500 ? 502 : 400,
      body: {
        error: /bucket not found/i.test(message)
          ? 'Image storage needs setting up first: run supabase/migrations/0006_sync_content.sql in the Supabase SQL editor.'
          : message || `The image could not be stored (${res.status}).`,
      },
    };
  }
  return { status: 200, body: { ok: true, url: `${base}/storage/v1/object/public/${BUCKET}/${name}` } };
}

async function handleContent(body: Row, env: AdminEnv): Promise<AdminResult> {
  if (body.action === 'upload') return uploadImage(body.data, env);
  const table = body.table as Table;
  if (typeof table !== 'string' || !Object.hasOwn(TABLES, table)) return { status: 400, body: { error: 'Unknown table.' } };
  const { pk, clean } = TABLES[table];

  try {
    if (body.action === 'list') return listContent(table, env);
    if (body.action === 'save') {
      const row = clean((body.row ?? {}) as Row);
      if (table === 'site_settings') return supabase(env, 'POST', table + '?on_conflict=' + pk, row);
      // A missing revision from a legacy tab must never trigger an upsert.
      if (body.expectedUpdatedAt === null && (table === 'resources' || !row.id)) {
        return supabase(env, 'POST', table, row);
      }
      const { id, ...changes } = row;
      if (table === 'events') {
        const blocked = await checkEventChange(env, String(id), String(changes.slug));
        if (blocked) return blocked;
      }
      return changeRecord(env, table, String(id), body.expectedUpdatedAt, changes);
    }
    if (body.action === 'delete') {
      const id = str(body.id, 'Id', { required: true, max: 200 })!;
      if (table === 'resources' && resourcesData.some(item => item.id === id)) return protectedRecord;
      if (table === 'events') {
        const blocked = await checkEventChange(env, id);
        if (blocked) return blocked;
      }
      if (table === 'site_settings') return supabase(env, 'DELETE', table + '?' + pk + '=eq.' + encodeURIComponent(id));
      return changeRecord(env, table, id, body.expectedUpdatedAt);
    }
  } catch (e) {
    if (e instanceof InputError) return { status: 400, body: { error: e.message } };
    throw e;
  }
  return { status: 400, body: { error: 'Unknown action.' } };
}

export async function handleAdmin(req: AdminRequest, env: AdminEnv): Promise<AdminResult> {
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 16) {
    return { status: 503, body: { error: 'Admin access is not configured on the server.' } };
  }

  if (req.method === 'GET') {
    const authenticated = validSession(readCookie(req.cookieHeader, COOKIE), env);
    return { status: 200, body: { authenticated, ...(authenticated && { canSave: Boolean(env.SUPABASE_URL && env.SUPABASE_SECRET_KEY) }) } };
  }

  if (req.method === 'DELETE') {
    return { status: 200, setCookie: cookie('', 0, req.host), body: { authenticated: false } };
  }

  if (req.method === 'POST' && req.body && typeof req.body === 'object' && (req.body as Row).action && (req.body as Row).action !== 'login') {
    if (!validSession(readCookie(req.cookieHeader, COOKIE), env)) {
      return { status: 401, body: { error: 'Your admin session has ended. Unlock again.' } };
    }
    return handleContent(req.body as Row, env);
  }

  if (req.method === 'POST') {
    const now = Date.now();
    const record = attempts.get(req.ip);
    if (record && record.until > now) {
      const minutes = Math.ceil((record.until - now) / 60000);
      return { status: 429, body: { error: `Too many attempts. Try again in ${minutes} min.` } };
    }

    const key = (req.body as { key?: unknown } | null)?.key;
    if (typeof key === 'string' && key.length <= 256 && sameString(key, env.ADMIN_KEY)) {
      attempts.delete(req.ip);
      return { status: 200, setCookie: cookie(signSession(env), SESSION_SECONDS, req.host), body: { authenticated: true } };
    }

    const count = (record && record.until <= now && record.count >= MAX_ATTEMPTS ? 0 : record?.count ?? 0) + 1;
    attempts.set(req.ip, { count, until: count >= MAX_ATTEMPTS ? now + LOCK_MS : 0 });
    await new Promise((r) => setTimeout(r, 400)); // blunt timing / rapid guessing
    return { status: 401, body: { error: 'That key is not correct.' } };
  }

  return { status: 405, body: { error: 'Method not allowed.' } };
}

async function readBody(req: IncomingMessage & { body?: unknown }, limit: number): Promise<unknown> {
  if (req.body !== undefined) return req.body; // already parsed by the platform
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > limit) return null;
    chunks.push(chunk as Buffer);
  }
  if (!chunks.length) return null;
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

/** Node (req, res) adapter shared by Vercel and the Vite dev server. */
export async function nodeAdminHandler(req: IncomingMessage, res: ServerResponse, env: AdminEnv): Promise<void> {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0].trim() || req.socket.remoteAddress || 'unknown';
  // Only a signed-in admin may send something as large as an image
  const limit = validSession(readCookie(req.headers.cookie ?? '', COOKIE), env) ? 4.4 * 1024 * 1024 : 65536;
  const result = await handleAdmin(
    {
      method: req.method ?? 'GET',
      cookieHeader: req.headers.cookie ?? '',
      host: req.headers.host ?? '',
      ip,
      body: req.method === 'POST' ? await readBody(req, limit) : null,
    },
    env
  );
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (result.setCookie) res.setHeader('Set-Cookie', result.setCookie);
  res.end(JSON.stringify(result.body));
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return nodeAdminHandler(req, res, {
    ADMIN_KEY: process.env.ADMIN_KEY,
    ADMIN_SESSION_SECRET: process.env.ADMIN_SESSION_SECRET,
    SUPABASE_URL: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  });
}
