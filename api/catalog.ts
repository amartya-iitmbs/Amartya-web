import type { IncomingMessage, ServerResponse } from 'node:http';
import { bundledEvents, mergeEvents, mergeResources, type EventRow, type ResourceRow } from '../src/lib/catalog.ts';
import { pickFeatured } from '../src/lib/pickFeatured.ts';

// Use the publishable key and row-level policies even on the server. A row
// omitted by the database must never be filled in from the editorial files.
interface CatalogEnv {
  VITE_SUPABASE_URL?: string;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}

export async function readCatalog(collection: string, env: CatalogEnv) {
  const url = env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Live catalog unavailable');
  const events = collection === 'events';
  const query = events ? 'events?order=start_date.desc' : 'resources?order=sort_order.asc,title.asc';
  const response = await fetch(url + '/rest/v1/' + query + '&hidden=eq.false', {
    headers: { apikey: key, Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('Could not read published records');
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid catalog response');
  if (events) {
    const rows = (data as EventRow[]).filter(row => row.hidden === false);
    const visible = new Set(rows.map(row => row.slug));
    return mergeEvents(rows, bundledEvents.filter(event => visible.has(event.slug)));
  }
  const resources = mergeResources((data as ResourceRow[]).filter(row => row.hidden === false), []);
  return collection === 'featured' ? pickFeatured(resources) : resources;
}

export async function catalogHandler(req: IncomingMessage, res: ServerResponse, env: CatalogEnv) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const collection = new URL(req.url ?? '/', 'http://localhost').searchParams.get('collection');
  if (req.method !== 'GET' || !collection || !['events', 'resources', 'featured'].includes(collection)) {
    res.statusCode = req.method === 'GET' ? 400 : 405;
    return res.end('{}');
  }
  try {
    res.end(JSON.stringify(await readCatalog(collection, env)));
  } catch {
    res.statusCode = 503;
    res.end(JSON.stringify({ error: 'Catalog unavailable' }));
  }
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return catalogHandler(req, res, {
    VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
    VITE_SUPABASE_PUBLISHABLE_KEY: process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  });
}
