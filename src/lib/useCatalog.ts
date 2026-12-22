import { useEffect, useReducer } from 'react';
import { nextCatalogChange } from '@/lib/dates';
import type { AmartyaEvent } from '@/content/events';
import { useEvents, useEventState } from '@/lib/content';

interface Catalog {
  events: AmartyaEvent[];
  state: ReturnType<typeof useEventState>;
}

/** Wake the catalog when a visible event changes status. */
export function useCatalog(): Catalog {
  const events = useEvents();
  const [revision, update] = useReducer((value: number) => value + 1, 0);
  useEffect(() => {
    const next = nextCatalogChange(events);
    if (!Number.isFinite(next)) return;
    // Browsers use signed 32-bit delays. Recheck far-future dates in stages.
    const delay = Math.min(2_147_483_647, Math.max(1, next - Date.now()));
    const timer = window.setTimeout(update, delay);
    return () => window.clearTimeout(timer);
  }, [events, revision]);
  return { events, state: useEventState() };
}
