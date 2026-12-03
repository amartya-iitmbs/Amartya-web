import type { Table } from './model';

/**
 * Thin client for /api/admin. The browser only ever holds the HttpOnly
 * session cookie; the key and the Supabase secret stay on the server.
 */
export async function adminRequest(method: 'GET' | 'POST' | 'DELETE', body?: unknown) {
  const res = await fetch('/api/admin', {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json().catch(() => ({}))) as {
    authenticated?: boolean;
    error?: string;
    rows?: unknown[];
  };
  return { ok: res.ok, status: res.status, ...data };
}

export type MutationResult =
  | { ok: true; row?: Record<string, unknown> }
  | { ok: false; expired: boolean; error: string };

export type MutationBody =
  | { action: 'save'; table: Table; row: unknown }
  | { action: 'delete'; table: Table; id: string };

/** Save/delete, as wired up by the console (which also reloads and refreshes the site). */
export type Run = (body: MutationBody) => Promise<MutationResult>;

export type Load<T> =
  | { status: 'loading' }
  | { status: 'ready'; rows: T[] }
  | { status: 'error'; message: string };

export async function mutate(body: MutationBody): Promise<MutationResult> {
  try {
    const r = await adminRequest('POST', body);
    if (r.status === 401) {
      return { ok: false, expired: true, error: r.error ?? 'Your admin session has ended. Unlock again.' };
    }
    if (!r.ok) {
      return { ok: false, expired: false, error: r.error ?? `The server could not complete this (error ${r.status}).` };
    }
    return { ok: true, row: (r.rows?.[0] as Record<string, unknown> | undefined) ?? undefined };
  } catch {
    return { ok: false, expired: false, error: 'Could not reach the server. Check your connection and try again.' };
  }
}
