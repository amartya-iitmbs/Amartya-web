import type { AmartyaEvent } from '@/content/events';
import { useEvents } from '@/lib/content';

interface Catalog {
  events: AmartyaEvent[];
}

/** Public catalog: events are live from the database (bundled data as fallback). */
export function useCatalog(): Catalog {
  return { events: useEvents() };
}
