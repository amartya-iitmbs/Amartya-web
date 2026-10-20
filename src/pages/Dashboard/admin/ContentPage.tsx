import { useMemo, useState } from 'react';
import { CalendarDays, Clock, Globe, Plus, User } from 'lucide-react';
import { DashboardShell } from '../DashboardShell';
import { Panel, PanelEmpty } from '../Panel';
import { Button } from '@/components/ui/Button';
import { StatusBadge, KindBadge, Badge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { formatDateRange, getEventStatus } from '@/lib/dates';
import { formatSessionTime, getSessionStatus } from '@/content/sessions';
import {
  isRemoteBackend,
  listEvents,
  listSessions,
  removeEvent,
  removeSession,
  toAmartyaEvent,
  toSession,
  type StoredEvent,
  type StoredSession,
} from '@/lib/adminData';
import { EventForm } from './EventForm';
import { SessionForm } from './SessionForm';
import { DeleteButton, EditButton, Notice, StatTile } from './AdminUi';
import { messageOf, useLoad } from './shared';

const loadContent = () => Promise.all([listEvents(), listSessions()]);

type Message = { tone: 'ok' | 'error'; text: string };

export default function ContentPage() {
  const { data, error, reload } = useLoad(loadContent);
  const [eventEdit, setEventEdit] = useState<StoredEvent | 'new' | null>(null);
  const [sessionEdit, setSessionEdit] = useState<StoredSession | 'new' | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  const events = useMemo(() => data?.[0] ?? [], [data]);
  const sessions = useMemo(() => data?.[1] ?? [], [data]);
  const eventTitle = useMemo(() => new Map(events.map((e) => [e.id, e.title])), [events]);
  const slugById = useMemo(() => new Map(events.map((e) => [e.id, e.slug])), [events]);

  const upcoming = sessions.filter(
    (s) => getSessionStatus(toSession(s, slugById)) !== 'past'
  ).length;

  function saved(noun: string, edited: boolean) {
    setMessage({ tone: 'ok', text: `${noun} ${edited ? 'updated' : 'created'}.` });
    setEventEdit(null);
    setSessionEdit(null);
    reload();
  }

  async function remove(action: () => Promise<void>, noun: string) {
    try {
      await action();
      setMessage({ tone: 'ok', text: `${noun} deleted.` });
      reload();
    } catch (err) {
      setMessage({ tone: 'error', text: messageOf(err) });
    }
  }

  return (
    <>
      <SEO title="Manage content | Amartya" description="Owner admin." noindex />

      <DashboardShell
        title="Manage content"
        intro="Create the events and sessions members see in their dashboard."
      >
        <div className="flex flex-col gap-6">
          {!isRemoteBackend && (
            <Notice>
              Local preview: changes are saved in this browser only. Connect Supabase to
              publish them to members (docs/dashboard-backend.md).
            </Notice>
          )}
          {error && <Notice tone="error">{error}</Notice>}
          {message && <Notice tone={message.tone}>{message.text}</Notice>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTile label="Events" value={events.length} />
            <StatTile label="Sessions" value={sessions.length} />
            <StatTile label="Upcoming sessions" value={upcoming} />
          </div>

          <Panel
            title="Events"
            action={
              eventEdit ? undefined : (
                <Button size="sm" onClick={() => setEventEdit('new')}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New event
                </Button>
              )
            }
          >
            {eventEdit && (
              <EventForm
                key={eventEdit === 'new' ? 'new' : eventEdit.id}
                initial={eventEdit === 'new' ? null : eventEdit}
                onSaved={(_, edited) => saved('Event', edited)}
                onCancel={() => setEventEdit(null)}
              />
            )}

            {events.length > 0 ? (
              <ul className="flex flex-col gap-3" role="list">
                {events.map((e) => (
                  <li
                    key={e.id}
                    className="flex flex-col gap-4 rounded-xl border border-hairline p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={getEventStatus(toAmartyaEvent(e))} />
                        <KindBadge kind={e.kind} />
                      </div>
                      <h3 className="mt-2.5 text-[15.5px] font-semibold text-default">
                        {e.title}
                      </h3>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-muted">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                          {formatDateRange(e.startDate, e.endDate)}
                        </span>
                        <span className="flex items-center gap-1.5 capitalize">
                          <Globe className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                          {e.mode}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <EditButton label={e.title} onClick={() => setEventEdit(e)} />
                      <DeleteButton
                        label={e.title}
                        onConfirm={() => remove(() => removeEvent(e.id, e.title), 'Event')}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              !eventEdit && (
                <PanelEmpty
                  mark="candles"
                  title="No events yet"
                  body="Create the first event, then add its sessions below."
                />
              )
            )}
            {events.length > 0 && (
              <p className="mt-4 text-[13px] text-muted">
                Deleting an event also deletes its sessions.
              </p>
            )}
          </Panel>

          <Panel
            title="Sessions"
            action={
              sessionEdit ? undefined : (
                <Button
                  size="sm"
                  onClick={() => setSessionEdit('new')}
                  disabled={events.length === 0}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  New session
                </Button>
              )
            }
          >
            {sessionEdit && (
              <SessionForm
                key={sessionEdit === 'new' ? 'new' : sessionEdit.id}
                initial={sessionEdit === 'new' ? null : sessionEdit}
                events={events}
                onSaved={(_, edited) => saved('Session', edited)}
                onCancel={() => setSessionEdit(null)}
              />
            )}

            {sessions.length > 0 ? (
              <ul className="flex flex-col gap-3" role="list">
                {sessions.map((s) => {
                  const asSession = toSession(s, slugById);
                  const status = getSessionStatus(asSession);
                  return (
                    <li
                      key={s.id}
                      className="flex flex-col gap-4 rounded-xl border border-hairline p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={status} />
                          <Badge>{eventTitle.get(s.eventId) ?? 'Unknown event'}</Badge>
                        </div>
                        <h3 className="mt-2.5 text-[15.5px] font-semibold text-default">
                          {s.title}
                        </h3>
                        <p className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-muted">
                          <span className="flex items-center gap-1.5">
                            <CalendarDays className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                            {formatSessionTime(asSession)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                            {s.durationMinutes} min
                          </span>
                          {s.speaker && (
                            <span className="flex items-center gap-1.5">
                              <User className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                              {s.speaker}
                            </span>
                          )}
                        </p>
                        {status === 'past' && !s.recapUrl && (
                          <p className="mt-2 text-[13px] text-orange-700">
                            No recap link yet. Edit the session to add one.
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <EditButton label={s.title} onClick={() => setSessionEdit(s)} />
                        <DeleteButton
                          label={s.title}
                          onConfirm={() => remove(() => removeSession(s.id, s.title), 'Session')}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              !sessionEdit && (
                <PanelEmpty
                  mark="curve"
                  title="No sessions yet"
                  body={
                    events.length === 0
                      ? 'Create an event first. Sessions belong to an event.'
                      : 'Add the classes and calls for an event. Members see them straight away.'
                  }
                />
              )
            )}
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}
