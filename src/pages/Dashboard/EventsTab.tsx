import { useState } from 'react';
import { CalendarDays, Globe, ArrowUpRight } from 'lucide-react';
import { DashboardShell } from './DashboardShell';
import { Panel, PanelEmpty } from './Panel';
import { Button } from '@/components/ui/Button';
import { Chip, ChipRow } from '@/components/ui/Chip';
import { StatusBadge, KindBadge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import { eventsData, type EventKind } from '@/content/events';
import { getEventStatus, formatDateRange } from '@/lib/dates';
import { sessionsData, getSessionStatus } from '@/content/sessions';

const KINDS: { id: EventKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'bootcamp', label: 'Bootcamps' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'competition', label: 'Competitions' },
  { id: 'speaker-session', label: 'Speaker sessions' },
  { id: 'case-study', label: 'Case studies' },
];

export default function EventsTab() {
  const [kind, setKind] = useState<EventKind | 'all'>('all');

  const events = eventsData
    .map((e) => ({ ...e, status: getEventStatus(e) }))
    .filter((e) => kind === 'all' || e.kind === kind);

  const bootcamps = eventsData.filter((e) => e.kind === 'bootcamp');

  return (
    <>
      <SEO
        title="Events & bootcamps | Amartya"
        description="Society events and bootcamp activity."
        noindex
      />

      <DashboardShell
        title="Events & bootcamps"
        intro="What the society is running, and how each bootcamp is progressing."
      >
        <div className="flex flex-col gap-6">
          <ChipRow>
            {KINDS.map((k) => (
              <Chip key={k.id} active={kind === k.id} onClick={() => setKind(k.id)}>
                {k.label}
              </Chip>
            ))}
          </ChipRow>

          {/* Bootcamp activity */}
          <Panel title="Bootcamp activity">
            {bootcamps.length > 0 ? (
              <ul className="flex flex-col gap-4" role="list">
                {bootcamps.map((b) => {
                  const status = getEventStatus(b);
                  const linked = sessionsData.filter((s) => s.eventSlug === b.slug);
                  const done = linked.filter(
                    (s) => getSessionStatus(s) === 'past'
                  ).length;
                  const pct =
                    linked.length > 0
                      ? Math.round((done / linked.length) * 100)
                      : null;

                  return (
                    <li
                      key={b.slug}
                      className="rounded-xl border border-hairline p-5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={status} />
                        <KindBadge kind={b.kind} />
                      </div>
                      <h3 className="mt-3 text-[16px] font-semibold text-default">
                        {b.title}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
                        <CalendarDays
                          className="h-3.5 w-3.5 text-teal-700"
                          aria-hidden="true"
                        />
                        {formatDateRange(b.startDate, b.endDate)}
                      </p>

                      {/* Progress is only shown when real sessions exist */}
                      {pct !== null ? (
                        <div className="mt-4">
                          <div className="flex items-baseline justify-between text-[13px]">
                            <span className="text-muted">
                              {done} of {linked.length} sessions done
                            </span>
                            <span className="font-semibold text-default tabular-nums">
                              {pct}%
                            </span>
                          </div>
                          <div
                            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-mist"
                            role="progressbar"
                            aria-valuenow={pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`${b.title} progress`}
                          >
                            <div
                              className="h-full rounded-full bg-teal-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="mt-4 rounded-lg bg-mist px-4 py-3 text-[13px] text-muted">
                          Session-by-session tracking turns on once this
                          bootcamp&rsquo;s schedule is loaded.
                        </p>
                      )}

                      <div className="mt-5 flex flex-wrap gap-3">
                        {b.links.map((l) => (
                          <Button
                            key={l.url}
                            href={l.url}
                            variant="secondary"
                            size="sm"
                          >
                            {l.label}
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <PanelEmpty
                mark="candles"
                title="No bootcamp running"
                body="When the next cohort opens, its progress and sessions appear here."
              />
            )}
          </Panel>

          {/* All events */}
          <Panel title="All events">
            {events.length > 0 ? (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2" role="list">
                {events.map((e) => (
                  <li
                    key={e.slug}
                    className="flex flex-col overflow-hidden rounded-xl border border-hairline"
                  >
                    {e.banner && (
                      <div className="aspect-[16/9] overflow-hidden bg-mist">
                        <img
                          src={e.banner.src}
                          alt={e.banner.alt}
                          width={e.banner.width}
                          height={e.banner.height}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={e.status} />
                        <KindBadge kind={e.kind} />
                      </div>
                      <h3 className="mt-3 text-[15.5px] font-semibold text-default">
                        {e.title}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
                        <CalendarDays
                          className="h-3.5 w-3.5 text-teal-700"
                          aria-hidden="true"
                        />
                        {formatDateRange(e.startDate, e.endDate)}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[13px] capitalize text-muted">
                        <Globe
                          className="h-3.5 w-3.5 text-teal-700"
                          aria-hidden="true"
                        />
                        {e.mode}
                      </p>
                      <p className="mt-3 text-[14px] leading-relaxed text-muted">
                        {e.summary}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <PanelEmpty
                mark="curve"
                title="Nothing matches that filter"
                body="Try another kind, or switch back to All."
              >
                <Button variant="secondary" size="sm" onClick={() => setKind('all')}>
                  Show all
                </Button>
              </PanelEmpty>
            )}
          </Panel>

          <Panel title="Run something yourself?">
            <p className="text-[14.5px] leading-relaxed text-muted">
              Members propose workshops and case sessions all the time. Tell the
              core team what you want to run.
            </p>
            <div className="mt-5">
              <Button
                href={`mailto:${siteConfig.contacts.email}?subject=Session%20proposal`}
                variant="secondary"
                size="sm"
              >
                Propose a session
              </Button>
            </div>
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}
