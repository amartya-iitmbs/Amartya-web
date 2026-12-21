import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { contentIsLive, databaseIsCurrent, refreshContent } from '@/lib/content';
import type { EventRow, ResourceRow, SettingRow } from '@/lib/content';
import { adminRequest, mutate, type Load, type MutationBody, type Run } from './adminApi';
import { loadRows } from './contentRows';
import { SETTINGS, type Table } from './model';
import { Notice } from './fields';
import { EventsEditor } from './EventsEditor';
import { ResourcesEditor } from './ResourcesEditor';
import { SettingsEditor } from './SettingsEditor';

const TABS: { id: Table; label: string }[] = [
  { id: 'events', label: 'Events' },
  { id: 'resources', label: 'Resources' },
  { id: 'site_settings', label: 'Site settings' },
];

const message = (e: unknown) => (e instanceof Error ? e.message : 'Unknown error.');

/** Turn a table read into a Load state (never rejects). */
const settle = <T,>(p: Promise<T[]>): Promise<Load<T>> =>
  p.then(
    (rows) => ({ status: 'ready', rows }),
    (e: unknown) => ({ status: 'error', message: message(e) })
  );

/** Swap in the saved row (or drop the deleted one) when a fresh read isn't possible. */
function patchRows<T extends Record<string, unknown>>(rows: T[], pk: string, body: MutationBody, saved?: Record<string, unknown>): T[] {
  if (body.action === 'delete') return rows.filter((r) => String(r[pk]) !== body.id);
  if (!saved) return rows;
  // The first save gives an event from the site files its database id.
  // Retain local metadata such as the bundled flag when applying the response.
  const submitted = body.row as Record<string, unknown>;
  const updated = { ...submitted, ...saved };
  const i = rows.findIndex((r) =>
    (updated[pk] != null && r[pk] === updated[pk]) ||
    (body.table === 'events' && r.bundled && !r.id && r.slug === submitted.slug)
  );
  return i >= 0 ? rows.map((r, j) => (j === i ? { ...r, ...updated } : r)) : [updated as T, ...rows];
}

export function AdminConsole({ onLock, onExpired }: { onLock: () => void; onExpired: (message: string) => void }) {
  const [tab, setTab] = useState<Table>('events');
  const [events, setEvents] = useState<Load<EventRow>>({ status: 'loading' });
  const [resources, setResources] = useState<Load<ResourceRow>>({ status: 'loading' });
  const [settings, setSettings] = useState<Load<SettingRow>>({ status: 'loading' });
  const [setup, setSetup] = useState({ database: true, key: true });
  const tabRefs = useRef<Partial<Record<Table, HTMLButtonElement | null>>>({});

  useEffect(() => {
    let alive = true;
    void settle(loadRows('events')).then((s) => {
      if (alive) setEvents(s);
    });
    void settle(loadRows('resources')).then((s) => {
      if (alive) setResources(s);
    });
    void settle(loadRows('site_settings')).then((s) => {
      if (alive) setSettings(s);
    });
    // What still has to be set up before saving works
    void Promise.all([databaseIsCurrent().catch(() => true), adminRequest('GET').catch(() => null)]).then(
      ([database, server]) => {
        if (alive) setSetup({ database, key: server?.canSave !== false });
      }
    );
    return () => {
      alive = false;
    };
  }, []);

  const retry = (table: Table) => {
    if (table === 'events') {
      setEvents({ status: 'loading' });
      void settle(loadRows('events')).then(setEvents);
    } else if (table === 'resources') {
      setResources({ status: 'loading' });
      void settle(loadRows('resources')).then(setResources);
    } else {
      setSettings({ status: 'loading' });
      void settle(loadRows('site_settings')).then(setSettings);
    }
  };

  /** Save/delete through the server, then re-read that table and refresh the public site. */
  const run: Run = async (body) => {
    const result = await mutate(body);
    if (!result.ok) {
      if (result.expired) onExpired(result.error);
      return result;
    }
    let fresh: unknown[] | null = null;
    try {
      if (body.table === 'events') fresh = await loadRows('events');
      else if (body.table === 'resources') fresh = await loadRows('resources');
      else fresh = await loadRows('site_settings');
    } catch {
      fresh = null;
    }
    const pk = body.table === 'site_settings' ? 'key' : 'id';
    const apply = <T,>(prev: Load<T>): Load<T> => {
      if (fresh) return { status: 'ready', rows: fresh as T[] };
      if (prev.status !== 'ready') return prev;
      return { status: 'ready', rows: patchRows(prev.rows as Record<string, unknown>[], pk, body, result.row) as T[] };
    };
    if (body.table === 'events') setEvents(apply);
    else if (body.table === 'resources') setResources(apply);
    else setSettings(apply);
    void refreshContent().catch(() => undefined);
    return result;
  };

  const counts: Record<Table, number | null> = {
    events: events.status === 'ready' ? events.rows.length : null,
    resources: resources.status === 'ready' ? resources.rows.length : null,
    site_settings:
      settings.status === 'ready'
        ? settings.rows.filter((r) => SETTINGS.some((s) => s.key === r.key) && r.value).length
        : null,
  };

  const failures = [events, resources, settings].filter((s) => s.status === 'error') as { message: string }[];
  const allReady = [events, resources, settings].every((s) => s.status === 'ready');

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const id = TABS[next].id;
    setTab(id);
    tabRefs.current[id]?.focus();
  };

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b border-line pb-6">
        <div className="min-w-0">
          <h1 className="t-display text-[clamp(40px,6vw,72px)]">Admin</h1>
          <p className="mt-3 text-[15px] text-graphite">Edit what the website shows.</p>
        </div>
        <Button variant="outline" size="sm" onClick={onLock}>
          Lock
        </Button>
      </header>

      {failures.length > 0 && (
        <div className="mt-6">
          <Notice title="Site content can’t be read yet">
            <p>
              Check that <code className="font-mono text-[13px] text-ink">SUPABASE_URL</code> and{' '}
              <code className="font-mono text-[13px] text-ink">SUPABASE_SECRET_KEY</code> are set on the server.
              If the database needs updating, run{' '}
              <code className="font-mono text-[13px] text-ink [overflow-wrap:anywhere]">supabase/migrations/0006_sync_content.sql</code>{' '}
              in the Supabase SQL editor. Then reload this page.
            </p>
            <p className="mt-2 text-[13px] text-mute [overflow-wrap:anywhere]">Details: {failures[0].message}</p>
          </Notice>
        </div>
      )}
      {failures.length === 0 && (!setup.database || !setup.key) && (
        <div className="mt-6">
          <Notice title="Finish the setup to save changes">
            <ol className="list-decimal space-y-1.5 pl-5">
              {!setup.database && (
                <li>
                  In Supabase, open the SQL editor, paste{' '}
                  <code className="font-mono text-[13px] text-ink [overflow-wrap:anywhere]">supabase/migrations/0006_sync_content.sql</code>{' '}
                  and run it to update the content tables.
                </li>
              )}
              {!setup.key && (
                <li>
                  Set <code className="font-mono text-[13px] text-ink">SUPABASE_SECRET_KEY</code> on the server
                  (Supabase, Project Settings, API Keys), then restart or redeploy.
                </li>
              )}
            </ol>
          </Notice>
        </div>
      )}
      {allReady && !contentIsLive && (
        <div className="mt-6">
          <Notice title="Changes are saved, but this build shows bundled content">
            <p>The public pages update once this deployment has the Supabase read keys set.</p>
          </Notice>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Content"
        className="-mx-[var(--gutter)] mt-6 flex overflow-x-auto border-b border-line px-[var(--gutter)] [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {TABS.map((t) => {
          const selected = t.id === tab;
          const count = counts[t.id];
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              id={`admin-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`admin-panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={onTabKey}
              className={`relative -mb-px flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2 border-b-2 px-3 text-[15px] whitespace-nowrap transition-colors duration-300 first:pl-0 sm:px-5 sm:first:pl-0 ${
                selected ? 'border-ink text-ink' : 'border-transparent text-mute hover:text-ink'
              }`}
            >
              {t.label}
              <span
                className={`min-w-[1.5rem] rounded-full px-1.5 text-center text-[12px] tabular-nums ${
                  selected ? 'bg-mint text-green' : 'bg-paper-2 text-mute'
                }`}
              >
                {count ?? '–'}
              </span>
            </button>
          );
        })}
      </div>

      {TABS.map((t) => (
        <div
          key={t.id}
          id={`admin-panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`admin-tab-${t.id}`}
          hidden={t.id !== tab}
          tabIndex={0}
          className="pt-8 focus-visible:outline-offset-8"
        >
          {t.id === 'events' && <EventsEditor state={events} run={run} onRetry={() => retry('events')} />}
          {t.id === 'resources' && (
            <ResourcesEditor state={resources} run={run} onRetry={() => retry('resources')} />
          )}
          {t.id === 'site_settings' && (
            <SettingsEditor state={settings} run={run} onRetry={() => retry('site_settings')} />
          )}
        </div>
      ))}
    </div>
  );
}
