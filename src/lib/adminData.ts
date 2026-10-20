import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { AmartyaEvent, EventKind } from '@/content/events';
import type { Session } from '@/content/sessions';

/**
 * Data layer for the owner admin screens.
 *
 * With Supabase configured every call goes to the database, where row-level
 * security is the real gate (supabase/migrations). Without it (local
 * development) events, sessions and the activity log fall back to this
 * browser's localStorage so the screens can still be built and tried.
 */

// ─── Types ────────────────────────────────────────────────────────────────────

export type EventMode = AmartyaEvent['mode'];
export type StaffRole = 'owner' | 'editor' | 'mentor' | 'viewer';

export interface EventInput {
  title: string;
  kind: EventKind;
  summary: string;
  startDate: string;
  endDate?: string;
  mode: EventMode;
}

export interface StoredEvent extends EventInput {
  id: string;
  slug: string;
}

export interface SessionInput {
  eventId: string;
  title: string;
  summary?: string;
  /** ISO datetime with offset, e.g. 2026-03-05T19:00:00+05:30 */
  startsAt: string;
  durationMinutes: number;
  mode: EventMode;
  joinUrl?: string;
  recapUrl?: string;
  speaker?: string;
}

export interface StoredSession extends SessionInput {
  id: string;
}

export interface Member {
  id: string;
  fullName: string;
  studentId: string;
  email: string;
  level: string;
  program: string;
  joinedAt: string;
}

export interface StaffMember {
  userId: string;
  role: StaffRole;
  email: string;
  name: string;
}

export interface AuditEntry {
  id: string;
  action: string;
  entity: string;
  entityId?: string;
  at: string;
  actor: string;
  meta?: Record<string, unknown>;
}

export const MEMBER_LIMIT = 1000;
export const isRemoteBackend = Boolean(supabase);

// ─── Pure helpers ─────────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function eventSlug(title: string, startDate: string): string {
  return `${slugify(title) || 'event'}-${startDate.slice(0, 4)}`;
}

const IST_OFFSET_MINUTES = 330;

/** 'YYYY-MM-DDTHH:mm' typed in a datetime-local field, read as India time. */
export function toIstIso(local: string): string {
  const withSeconds = local.length === 16 ? `${local}:00` : local;
  return `${withSeconds}+05:30`;
}

/** Inverse of toIstIso, for filling a datetime-local field. */
export function fromIstIso(iso: string): string {
  const shifted = new Date(new Date(iso).getTime() + IST_OFFSET_MINUTES * 60_000);
  return shifted.toISOString().slice(0, 16);
}

export function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizeMode(value: string | null | undefined): EventMode {
  if (value === 'offline' || value === 'hybrid') return value;
  if (value === 'in-person') return 'offline';
  return 'online';
}

const byStartDesc = (a: StoredEvent, b: StoredEvent) => b.startDate.localeCompare(a.startDate);

export function toAmartyaEvent(e: StoredEvent): AmartyaEvent {
  return {
    slug: e.slug,
    title: e.title,
    kind: e.kind,
    summary: e.summary,
    startDate: e.startDate,
    endDate: e.endDate,
    mode: e.mode,
    links: [],
  };
}

export function toSession(s: StoredSession, slugById: Map<string, string>): Session {
  return {
    id: s.id,
    eventSlug: slugById.get(s.eventId) ?? '',
    title: s.title,
    summary: s.summary,
    startsAt: s.startsAt,
    durationMinutes: s.durationMinutes,
    mode: s.mode,
    joinUrl: s.joinUrl,
    recapUrl: s.recapUrl,
    speaker: s.speaker,
  };
}

// ─── Backends ─────────────────────────────────────────────────────────────────

interface AuditInput {
  action: string;
  entity: string;
  entityId?: string;
  meta?: Record<string, unknown>;
}

interface Backend {
  listEvents(): Promise<StoredEvent[]>;
  insertEvent(input: EventInput): Promise<StoredEvent>;
  updateEvent(id: string, input: EventInput): Promise<StoredEvent>;
  deleteEvent(id: string): Promise<void>;

  listSessions(): Promise<StoredSession[]>;
  insertSession(input: SessionInput): Promise<StoredSession>;
  updateSession(id: string, input: SessionInput): Promise<StoredSession>;
  deleteSession(id: string): Promise<void>;

  listMembers(): Promise<{ members: Member[]; truncated: boolean }>;
  listStaff(): Promise<StaffMember[]>;

  appendAudit(entry: AuditInput): Promise<void>;
  listAudit(limit: number): Promise<AuditEntry[]>;
}

const DUPLICATE_EVENT = 'An event with that title and year already exists.';

// Local (development) backend ---------------------------------------------------

const KEYS = {
  events: 'amartya.admin.events.v2',
  sessions: 'amartya.admin.sessions.v2',
  audit: 'amartya.admin.audit.v1',
} as const;

function readLocal<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, rows: T[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(rows));
  } catch {
    throw new Error('Could not save in this browser.');
  }
}

const localBackend: Backend = {
  async listEvents() {
    return readLocal<StoredEvent>(KEYS.events).sort(byStartDesc);
  },
  async insertEvent(input) {
    const rows = readLocal<StoredEvent>(KEYS.events);
    const slug = eventSlug(input.title, input.startDate);
    if (rows.some((r) => r.slug === slug)) throw new Error(DUPLICATE_EVENT);
    const row: StoredEvent = { ...input, id: crypto.randomUUID(), slug };
    writeLocal(KEYS.events, [...rows, row]);
    return row;
  },
  async updateEvent(id, input) {
    const rows = readLocal<StoredEvent>(KEYS.events);
    const i = rows.findIndex((r) => r.id === id);
    if (i === -1) throw new Error('That event no longer exists.');
    rows[i] = { ...rows[i], ...input };
    writeLocal(KEYS.events, rows);
    return rows[i];
  },
  async deleteEvent(id) {
    writeLocal(
      KEYS.events,
      readLocal<StoredEvent>(KEYS.events).filter((r) => r.id !== id)
    );
    writeLocal(
      KEYS.sessions,
      readLocal<StoredSession>(KEYS.sessions).filter((s) => s.eventId !== id)
    );
  },

  async listSessions() {
    return readLocal<StoredSession>(KEYS.sessions).sort((a, b) =>
      b.startsAt.localeCompare(a.startsAt)
    );
  },
  async insertSession(input) {
    const row: StoredSession = { ...input, id: crypto.randomUUID() };
    writeLocal(KEYS.sessions, [...readLocal<StoredSession>(KEYS.sessions), row]);
    return row;
  },
  async updateSession(id, input) {
    const rows = readLocal<StoredSession>(KEYS.sessions);
    const i = rows.findIndex((r) => r.id === id);
    if (i === -1) throw new Error('That session no longer exists.');
    rows[i] = { ...rows[i], ...input };
    writeLocal(KEYS.sessions, rows);
    return rows[i];
  },
  async deleteSession(id) {
    writeLocal(
      KEYS.sessions,
      readLocal<StoredSession>(KEYS.sessions).filter((s) => s.id !== id)
    );
  },

  async listMembers() {
    return { members: [], truncated: false };
  },
  async listStaff() {
    return [];
  },

  async appendAudit(entry) {
    const rows = readLocal<AuditEntry>(KEYS.audit);
    const row: AuditEntry = {
      id: crypto.randomUUID(),
      at: new Date().toISOString(),
      actor: 'You (local preview)',
      ...entry,
    };
    writeLocal(KEYS.audit, [row, ...rows].slice(0, 200));
  },
  async listAudit(limit) {
    return readLocal<AuditEntry>(KEYS.audit).slice(0, limit);
  },
};

// Supabase backend --------------------------------------------------------------

interface DbError {
  code?: string;
  message: string;
}

function fail(error: DbError, duplicate = 'That already exists.'): never {
  if (error.code === '23505') throw new Error(duplicate);
  if (error.code === '42501') throw new Error('You do not have permission to do that.');
  if (error.code === 'PGRST116') {
    throw new Error('That no longer exists, or you do not have permission to change it.');
  }
  throw new Error(error.message);
}

interface EventRow {
  id: string;
  slug: string;
  title: string;
  kind: string;
  summary: string | null;
  starts_on: string;
  ends_on: string | null;
  mode: string | null;
}

interface SessionRow {
  id: string;
  title: string;
  summary: string | null;
  starts_at: string;
  duration_minutes: number;
  mode: string | null;
  join_url: string | null;
  recap_url: string | null;
  speaker: string | null;
  cohort: { event_id: string } | null;
}

interface ProfileRow {
  id: string;
  full_name: string;
  student_id: string;
  email: string;
  level: string;
  program: string;
  created_at: string;
}

const mapEvent = (r: EventRow): StoredEvent => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  kind: r.kind as EventKind,
  summary: r.summary ?? '',
  startDate: r.starts_on,
  endDate: r.ends_on ?? undefined,
  mode: normalizeMode(r.mode),
});

const eventPayload = (i: EventInput) => ({
  title: i.title,
  kind: i.kind,
  summary: i.summary || null,
  starts_on: i.startDate,
  ends_on: i.endDate || null,
  mode: i.mode,
});

const mapSession = (r: SessionRow): StoredSession => ({
  id: r.id,
  eventId: r.cohort?.event_id ?? '',
  title: r.title,
  summary: r.summary ?? undefined,
  startsAt: r.starts_at,
  durationMinutes: r.duration_minutes,
  mode: normalizeMode(r.mode),
  joinUrl: r.join_url ?? undefined,
  recapUrl: r.recap_url ?? undefined,
  speaker: r.speaker ?? undefined,
});

const SESSION_COLUMNS =
  'id,title,summary,starts_at,duration_minutes,mode,join_url,recap_url,speaker,cohort:cohorts(event_id)';

function remoteBackend(client: SupabaseClient): Backend {
  /** Sessions hang off a cohort; every event gets a single "Main cohort" on demand. */
  async function cohortFor(eventId: string): Promise<string> {
    const found = await client
      .from('cohorts')
      .select('id')
      .eq('event_id', eventId)
      .order('name')
      .limit(1);
    if (found.error) fail(found.error);
    if (found.data?.[0]) return found.data[0].id as string;

    const created = await client
      .from('cohorts')
      .insert({ event_id: eventId, name: 'Main cohort', is_open: false })
      .select('id')
      .single();
    if (created.error) fail(created.error);
    return created.data?.id as string;
  }

  const sessionPayload = async (i: SessionInput) => ({
    cohort_id: await cohortFor(i.eventId),
    title: i.title,
    summary: i.summary || null,
    starts_at: i.startsAt,
    duration_minutes: i.durationMinutes,
    mode: i.mode,
    join_url: i.joinUrl || null,
    recap_url: i.recapUrl || null,
    speaker: i.speaker || null,
  });

  async function profilesById(ids: string[]) {
    const map = new Map<string, { email: string; name: string }>();
    if (ids.length === 0) return map;
    const { data, error } = await client
      .from('profiles')
      .select('id,email,full_name')
      .in('id', ids);
    if (error) fail(error);
    for (const p of (data ?? []) as { id: string; email: string; full_name: string }[]) {
      map.set(p.id, { email: p.email, name: p.full_name });
    }
    return map;
  }

  return {
    async listEvents() {
      const { data, error } = await client
        .from('events')
        .select('*')
        .order('starts_on', { ascending: false });
      if (error) fail(error);
      return ((data ?? []) as EventRow[]).map(mapEvent);
    },
    async insertEvent(input) {
      const { data, error } = await client
        .from('events')
        .insert({ ...eventPayload(input), slug: eventSlug(input.title, input.startDate) })
        .select()
        .single();
      if (error) fail(error, DUPLICATE_EVENT);
      return mapEvent(data as EventRow);
    },
    async updateEvent(id, input) {
      const { data, error } = await client
        .from('events')
        .update(eventPayload(input))
        .eq('id', id)
        .select()
        .single();
      if (error) fail(error);
      return mapEvent(data as EventRow);
    },
    async deleteEvent(id) {
      const { data, error } = await client.from('events').delete().eq('id', id).select('id');
      if (error) fail(error);
      if (!data?.length) fail({ code: 'PGRST116', message: '' });
    },

    async listSessions() {
      const { data, error } = await client
        .from('sessions')
        .select(SESSION_COLUMNS)
        .order('starts_at', { ascending: false });
      if (error) fail(error);
      return ((data ?? []) as unknown as SessionRow[]).map(mapSession);
    },
    async insertSession(input) {
      const { data, error } = await client
        .from('sessions')
        .insert(await sessionPayload(input))
        .select(SESSION_COLUMNS)
        .single();
      if (error) fail(error);
      return mapSession(data as unknown as SessionRow);
    },
    async updateSession(id, input) {
      const { data, error } = await client
        .from('sessions')
        .update(await sessionPayload(input))
        .eq('id', id)
        .select(SESSION_COLUMNS)
        .single();
      if (error) fail(error);
      return mapSession(data as unknown as SessionRow);
    },
    async deleteSession(id) {
      const { data, error } = await client.from('sessions').delete().eq('id', id).select('id');
      if (error) fail(error);
      if (!data?.length) fail({ code: 'PGRST116', message: '' });
    },

    async listMembers() {
      const { data, error } = await client
        .from('profiles')
        .select('id,full_name,student_id,email,level,program,created_at')
        .order('created_at', { ascending: false })
        .limit(MEMBER_LIMIT + 1);
      if (error) fail(error);
      const rows = (data ?? []) as ProfileRow[];
      return {
        truncated: rows.length > MEMBER_LIMIT,
        members: rows.slice(0, MEMBER_LIMIT).map((p) => ({
          id: p.id,
          fullName: p.full_name,
          studentId: p.student_id,
          email: p.email,
          level: p.level,
          program: p.program,
          joinedAt: p.created_at,
        })),
      };
    },

    async listStaff() {
      const { data, error } = await client.from('staff_roles').select('user_id,role');
      if (error) fail(error);
      const roles = (data ?? []) as { user_id: string; role: StaffRole }[];
      const people = await profilesById(roles.map((r) => r.user_id));
      return roles.map((r) => ({
        userId: r.user_id,
        role: r.role,
        email: people.get(r.user_id)?.email ?? 'Unknown account',
        name: people.get(r.user_id)?.name ?? '',
      }));
    },
    async appendAudit(entry) {
      const { data } = await client.auth.getSession();
      const actor = data.session?.user.id;
      if (!actor) return;
      await client.from('audit_log').insert({
        actor,
        action: entry.action,
        entity: entry.entity,
        entity_id: entry.entityId ?? null,
        meta: entry.meta ?? null,
      });
    },
    async listAudit(limit) {
      const { data, error } = await client
        .from('audit_log')
        .select('id,actor,action,entity,entity_id,at,meta')
        .order('at', { ascending: false })
        .limit(limit);
      if (error) fail(error);
      const rows = (data ?? []) as {
        id: number;
        actor: string | null;
        action: string;
        entity: string;
        entity_id: string | null;
        at: string;
        meta: Record<string, unknown> | null;
      }[];
      const people = await profilesById([
        ...new Set(rows.map((r) => r.actor).filter((a): a is string => Boolean(a))),
      ]);
      return rows.map((r) => ({
        id: String(r.id),
        action: r.action,
        entity: r.entity,
        entityId: r.entity_id ?? undefined,
        at: r.at,
        actor: (r.actor && people.get(r.actor)?.email) || 'Unknown',
        meta: r.meta ?? undefined,
      }));
    },
  };
}

const backend: Backend = supabase ? remoteBackend(supabase) : localBackend;

// ─── Public API ───────────────────────────────────────────────────────────────

/** Audit writes must never block or break the change they describe. */
export async function logAudit(entry: AuditInput): Promise<void> {
  try {
    await backend.appendAudit(entry);
  } catch {
    /* the change itself already succeeded */
  }
}

export const listEvents = () => backend.listEvents();
export const listSessions = () => backend.listSessions();
export const listMembers = () => backend.listMembers();
export const listStaff = () => backend.listStaff();
export const listAudit = (limit = 50) => backend.listAudit(limit);

function cleanEvent(input: EventInput): EventInput {
  return {
    ...input,
    title: input.title.trim(),
    summary: input.summary.trim(),
    endDate: input.endDate || undefined,
  };
}

function cleanSession(input: SessionInput): SessionInput {
  return {
    ...input,
    title: input.title.trim(),
    summary: input.summary?.trim() || undefined,
    speaker: input.speaker?.trim() || undefined,
    joinUrl: input.joinUrl?.trim() || undefined,
    recapUrl: input.recapUrl?.trim() || undefined,
  };
}

export async function saveEvent(input: EventInput, id?: string): Promise<StoredEvent> {
  const clean = cleanEvent(input);
  const row = id ? await backend.updateEvent(id, clean) : await backend.insertEvent(clean);
  await logAudit({
    action: id ? 'event.update' : 'event.create',
    entity: 'event',
    entityId: row.id,
    meta: { title: row.title },
  });
  return row;
}

export async function removeEvent(id: string, title?: string): Promise<void> {
  await backend.deleteEvent(id);
  await logAudit({ action: 'event.delete', entity: 'event', entityId: id, meta: { title } });
}

export async function saveSession(input: SessionInput, id?: string): Promise<StoredSession> {
  const clean = cleanSession(input);
  const row = id ? await backend.updateSession(id, clean) : await backend.insertSession(clean);
  await logAudit({
    action: id ? 'session.update' : 'session.create',
    entity: 'session',
    entityId: row.id,
    meta: { title: row.title },
  });
  return row;
}

export async function removeSession(id: string, title?: string): Promise<void> {
  await backend.deleteSession(id);
  await logAudit({ action: 'session.delete', entity: 'session', entityId: id, meta: { title } });
}

