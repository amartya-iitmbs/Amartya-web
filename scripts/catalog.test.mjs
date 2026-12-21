// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleAdmin } from '../api/admin.ts';
import { catalogHandler, readCatalog } from '../api/catalog.ts';
import { adminEventRows, adminResourceRows } from '../src/lib/editorRows.ts';

const site = { VITE_SUPABASE_URL: 'https://example.test', VITE_SUPABASE_PUBLISHABLE_KEY: 'public-test' };
const server = { ADMIN_KEY: 'editor-test-fixture', SUPABASE_URL: site.VITE_SUPABASE_URL, SUPABASE_SECRET_KEY: 'server-test' };
const bootcamp = adminEventRows([]).find(row => row.slug === 'winter-finance-bootcamp-2026');
const resources = adminResourceRows([]);
const revision = '2026-12-18T09:10:00.123456+00:00';
const id = '74643e48-d562-4468-86e5-ec5d0f200b21';

function database(rows) {
  const request = vi.fn(async () => Response.json(rows));
  vi.stubGlobal('fetch', request);
  return request;
}

afterEach(() => vi.unstubAllGlobals());

describe('public catalog', () => {
  it('adds schedules only to published entries and never fills in missing records', async () => {
    const request = database([bootcamp, { ...bootcamp, slug: 'hidden-event', hidden: true }]);
    const items = await readCatalog('events', site);
    expect(items).toHaveLength(1);
    expect(items[0].schedule).toHaveLength(6);
    expect(items[0]).not.toHaveProperty('bundled');
    expect(request).toHaveBeenCalledWith(expect.stringContaining('hidden=eq.false'),
      expect.objectContaining({ headers: expect.objectContaining({ apikey: site.VITE_SUPABASE_PUBLISHABLE_KEY }) }));
    database([{ ...bootcamp, hidden: true }]);
    expect(await readCatalog('events', site)).toEqual([]);
    database([]);
    expect(await readCatalog('events', site)).toEqual([]);
  });

  it('only fills the three homepage slots from visible resources', async () => {
    const [hidden, ...visible] = resources.slice(0, 5);
    database([{ ...hidden, hidden: true, featured: true }, ...visible]);
    const picks = await readCatalog('featured', site);
    expect(picks).toHaveLength(3);
    expect(picks.map(item => item.id)).not.toContain(hidden.id);
    expect((await readCatalog('resources', site)).map(item => item.id)).toEqual(visible.map(item => item.id));
    database([]);
    expect(await readCatalog('featured', site)).toEqual([]);
  });

  it('fails closed on invalid data and rejects unknown collections before any read', async () => {
    const request = database({ error: 'unavailable' });
    const res = { setHeader: vi.fn(), end: vi.fn() };
    await catalogHandler({ method: 'GET', url: '/api/catalog?collection=users' }, res, site);
    expect(res.statusCode).toBe(400);
    expect(request).not.toHaveBeenCalled();
    await catalogHandler({ method: 'GET', url: '/api/catalog?collection=events' }, res, site);
    expect(res.statusCode).toBe(503);
    expect(res.setHeader).toHaveBeenCalledWith('Cache-Control', 'private, no-store');
    expect(res.end).toHaveBeenLastCalledWith(JSON.stringify({ error: 'Catalog unavailable' }));
  });
});

const post = (body, cookieHeader = '') =>
  handleAdmin({ method: 'POST', host: 'localhost', ip: '127.0.0.1', body, cookieHeader }, server);
async function session() {
  const login = await post({ key: server.ADMIN_KEY });
  return login.setCookie.split(';')[0];
}

describe('editor catalog', () => {
  it('requires a session for hidden records and retains the original identifier', async () => {
    const request = database([{ ...bootcamp, id, hidden: true }]);
    const body = { action: 'list', table: 'events' };
    expect((await post(body)).status).toBe(401);
    const cookie = await session();
    expect((await post({ ...body, table: 'constructor' }, cookie)).status).toBe(400);
    expect(request).not.toHaveBeenCalled();
    const result = await post(body, cookie);
    expect(result.status).toBe(200);
    expect(result.body.rows.filter(row => row.slug === bootcamp.slug)).toMatchObject([{ id, hidden: true, bundled: true }]);
    expect(request.mock.calls[0][1].headers.apikey).toBe(server.SUPABASE_SECRET_KEY);
  });

  it('prevents renaming or deleting a file-backed entry even with a stale editor', async () => {
    const cookie = await session();
    const request = database([{ slug: bootcamp.slug }]);
    expect((await post({ action: 'delete', table: 'events', id }, cookie)).status).toBe(409);
    expect((await post({ action: 'save', table: 'events', row: { ...bootcamp, id, slug: 'changed' } }, cookie)).status).toBe(409);
    expect((await post({ action: 'delete', table: 'resources', id: resources[0].id }, cookie)).status).toBe(409);
    expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'GET']);
  });

  it('prevents an older tab from republishing a hidden resource or overwriting a later edit', async () => {
    const cookie = await session();
    const request = database([]);
    const save = { action: 'save', table: 'resources', row: resources[0] };
    expect((await post(save, cookie)).status).toBe(409);
    expect(request).not.toHaveBeenCalled();
    expect((await post({ ...save, expectedUpdatedAt: revision }, cookie)).status).toBe(409);
    const [url, options] = request.mock.calls[0];
    expect(options.method).toBe('PATCH');
    expect(new URL(url).searchParams.get('updated_at')).toBe('eq.' + revision);
    request.mockResolvedValueOnce(Response.json([resources[0]]));
    expect((await post({ ...save, expectedUpdatedAt: revision }, cookie)).status).toBe(200);
  });

  it('never merges a new resource into an existing ID, even if a list was incomplete', async () => {
    const cookie = await session();
    const request = database([]);
    request.mockResolvedValueOnce(Response.json({ code: '23505' }, { status: 409 }));
    const save = { action: 'save', table: 'resources', row: resources[0], expectedUpdatedAt: null };
    expect((await post(save, cookie)).status).toBe(409);
    const [url, options] = request.mock.calls[0];
    expect(options.method).toBe('POST');
    expect(url).toMatch(/resources$/);
    expect(options.headers.Prefer).not.toContain('merge-duplicates');
  });

  it('does not delete a record changed since the editor loaded it', async () => {
    const cookie = await session();
    const request = database([]);
    const remove = { action: 'delete', table: 'resources', id: 'db-only-course', expectedUpdatedAt: revision };
    expect((await post(remove, cookie)).status).toBe(409);
    expect(new URL(request.mock.calls[0][0]).searchParams.get('updated_at')).toBe('eq.' + revision);
    expect(request.mock.calls[0][1].method).toBe('DELETE');
  });

  it('permits hiding a bundled event, but a failed preflight read cannot delete it', async () => {
    const cookie = await session();
    const request = database([{ slug: bootcamp.slug }]);
    const result = await post({ action: 'save', table: 'events', expectedUpdatedAt: revision, row: { ...bootcamp, id, hidden: true } }, cookie);
    expect(result.status).toBe(200);
    expect(JSON.parse(request.mock.calls[1][1].body)).toMatchObject({ hidden: true });
    expect(new URL(request.mock.calls[1][0]).searchParams.get('updated_at')).toBe('eq.' + revision);
    request.mockRejectedValueOnce(new Error('offline'));
    expect((await post({ action: 'delete', table: 'events', id }, cookie)).status).toBe(502);
    expect(request.mock.calls.map(([, options]) => options.method)).toEqual(['GET', 'PATCH', 'GET']);
  });
});
