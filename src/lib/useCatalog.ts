import { useEffect, useState } from 'react';
import { eventsData, type AmartyaEvent } from '@/content/events';
import { sessionsData, type Session } from '@/content/sessions';
import { listEvents, listSessions, toAmartyaEvent, toSession } from '@/lib/adminData';

interface Catalog {
  events: AmartyaEvent[];
  sessions: Session[];
}

/**
 * What members see in the dashboard: the curated events in src/content plus
 * whatever the owners created in the admin screens. If the backend is
 * unreachable the curated content still renders.
 */
export function useCatalog(): Catalog {
  const [catalog, setCatalog] = useState<Catalog>({
    events: eventsData,
    sessions: sessionsData,
  });

  useEffect(() => {
    let active = true;

    // Events and sessions are fetched independently: on the public site an
    // anonymous visitor may be allowed to read one but not the other, and a
    // blocked read should never drop what did load.
    Promise.allSettled([listEvents(), listSessions()]).then(
      ([eventsResult, sessionsResult]) => {
        if (!active) return;
        const events = eventsResult.status === 'fulfilled' ? eventsResult.value : [];
        const sessions = sessionsResult.status === 'fulfilled' ? sessionsResult.value : [];

        const curated = new Set(eventsData.map((e) => e.slug));
        const slugById = new Map(events.map((e) => [e.id, e.slug]));
        setCatalog({
          events: [
            ...eventsData,
            ...events.filter((e) => !curated.has(e.slug)).map(toAmartyaEvent),
          ],
          sessions: [...sessionsData, ...sessions.map((s) => toSession(s, slugById))],
        });
      }
    );

    return () => {
      active = false;
    };
  }, []);

  return catalog;
}
