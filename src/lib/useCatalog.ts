import { eventsData, type AmartyaEvent } from '@/content/events';
import { sessionsData, type Session } from '@/content/sessions';

interface Catalog {
  events: AmartyaEvent[];
  sessions: Session[];
}

/** Public catalog derived directly from static typed content files. */
export function useCatalog(): Catalog {
  return {
    events: eventsData,
    sessions: sessionsData,
  };
}
