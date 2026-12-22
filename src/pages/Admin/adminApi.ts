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
    /** False when the server has no Supabase secret key, so nothing can be saved. */
    canSave?: boolean;
    error?: string;
    rows?: unknown[];
    url?: string;
  };
  return { ok: res.ok, status: res.status, ...data };
}

export type MutationResult =
  | { ok: true; row?: Record<string, unknown> }
  | { ok: false; expired: boolean; error: string };

export type MutationBody =
  | { action: 'save'; table: 'site_settings'; row: unknown }
  | { action: 'save'; table: Exclude<Table, 'site_settings'>; row: unknown; expectedUpdatedAt: string | null }
  | { action: 'delete'; table: Exclude<Table, 'site_settings'>; id: string; expectedUpdatedAt: string | null };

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

/** Largest side kept: sharp on a wide screen, still quick to load. */
const MAX_SIDE = 1600;

/**
 * Shrink a chosen image in the browser, store it in Supabase and return its
 * link and size. Throws an Error with a message to show.
 */
export async function uploadImage(file: File): Promise<{ url: string; width: number; height: number }> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error('This file could not be read as an image. Choose a JPG, PNG or WebP.');
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const data = canvas.toDataURL('image/webp', 0.88).split(',')[1];
  const r = await adminRequest('POST', { action: 'upload', data }).catch(() => null);
  if (!r) throw new Error('Could not reach the server. Check your connection and try again.');
  if (!r.ok || !r.url) throw new Error(r.error ?? 'The image could not be uploaded.');
  return { url: r.url, width: canvas.width, height: canvas.height };
}
