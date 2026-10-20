import { useState, useMemo } from 'react';
import { Calendar, Globe, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge, KindBadge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import type { EventKind } from '@/content/events';
import { getEventStatus, formatDateRange } from '@/lib/dates';
import { useCatalog } from '@/lib/useCatalog';

type Timeframe = 'upcoming' | 'past' | 'all';

const KIND_FILTERS: { id: EventKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All kinds' },
  { id: 'bootcamp', label: 'Bootcamp' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'competition', label: 'Competition' },
  { id: 'speaker-session', label: 'Speaker session' },
  { id: 'case-study', label: 'Case study' },
];

export default function EventsPage() {
  const [timeframe, setTimeframe] = useState<Timeframe>('upcoming');
  const [kind, setKind] = useState<EventKind | 'all'>('all');
  const { events: eventsData } = useCatalog();

  const computed = useMemo(
    () => eventsData.map((e) => ({ ...e, status: getEventStatus(e) })),
    [eventsData]
  );

  const upcomingList = computed.filter(
    (e) => e.status === 'upcoming' || e.status === 'live'
  );
  const pastList = computed.filter((e) => e.status === 'past');

  const timeframes: { id: Timeframe; label: string; count: number }[] = [
    { id: 'upcoming', label: 'Upcoming', count: upcomingList.length },
    { id: 'past', label: 'Past', count: pastList.length },
    { id: 'all', label: 'All', count: computed.length },
  ];

  const byTimeframe =
    timeframe === 'upcoming' ? upcomingList : timeframe === 'past' ? pastList : computed;

  const events = byTimeframe.filter((e) => kind === 'all' || e.kind === kind);

  return (
    <>
      <SEO
        title="Events | Amartya Finance Society"
        description="Upcoming and previous events by Amartya Finance Society, the official finance society of IITM BS."
        canonicalPath="/events"
      />

      <PageHeader
        title="Events"
        intro="Workshops, bootcamps, competitions and speaker sessions — built to bridge academic study and real markets."
      />

      <Container as="section">
        <div className="pb-24 md:pb-32 -mt-8">
          {/* Filter toolbar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-hairline bg-paper p-2 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] sm:flex-row sm:items-center sm:justify-between">
            {/* Timeframe — segmented */}
            <div
              className="grid grid-cols-3 gap-1"
              role="tablist"
              aria-label="Timeframe"
            >
              {timeframes.map((t) => {
                const active = timeframe === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTimeframe(t.id)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-[14px] font-semibold transition-colors ${
                      active
                        ? 'bg-ink-900 text-white'
                        : 'text-muted hover:bg-mist hover:text-default'
                    }`}
                  >
                    {t.label}
                    <span
                      className={`text-[12px] tabular-nums ${
                        active ? 'text-white/70' : 'text-subtle-ink'
                      }`}
                    >
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Kind — dropdown */}
            <label className="flex items-center gap-2.5 px-2 sm:pr-1">
              <span className="text-[13.5px] text-subtle-ink">Kind</span>
              <div className="relative">
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as EventKind | 'all')}
                  aria-label="Filter by kind"
                  className="w-full cursor-pointer appearance-none rounded-xl border border-hairline bg-paper py-2 pl-3.5 pr-10 text-[14px] font-medium text-default transition-colors hover:border-teal-500/40 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-focus/30 sm:w-48"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5a5e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.85rem center',
                    backgroundSize: '1rem',
                  }}
                >
                  {KIND_FILTERS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

          {/* Results */}
          <div className="mt-12" data-reveal-group>
            {events.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <Card
                    key={event.slug}
                    as="article"
                    tone="paper"
                    interactive
                    className="flex flex-col overflow-hidden"
                    data-reveal
                  >
                    {event.banner && (
                      <div className="aspect-[16/10] overflow-hidden bg-mist">
                        <img
                          src={event.banner.src}
                          alt={event.banner.alt}
                          width={event.banner.width}
                          height={event.banner.height}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={event.status} />
                        <KindBadge kind={event.kind} />
                      </div>

                      <h2 className="mt-4 font-display text-[1.375rem] leading-snug text-default">
                        {event.title}
                      </h2>

                      <div className="mt-3 flex flex-col gap-1.5 text-[13px] text-muted">
                        <span className="flex items-center gap-2">
                          <Calendar
                            className="h-3.5 w-3.5 shrink-0 text-teal-700"
                            aria-hidden="true"
                          />
                          {formatDateRange(event.startDate, event.endDate)}
                        </span>
                        <span className="flex items-center gap-2 capitalize">
                          <Globe
                            className="h-3.5 w-3.5 shrink-0 text-teal-700"
                            aria-hidden="true"
                          />
                          {event.mode === 'online' ? 'Online (100%)' : event.mode}
                        </span>
                      </div>

                      <p className="mt-4 text-[15px] leading-relaxed text-muted">
                        {event.summary}
                      </p>

                      <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                        {event.registrationUrl && (
                          <Button href={event.registrationUrl} size="sm">
                            Register
                          </Button>
                        )}
                        {event.links.map((link) => (
                          <a
                            key={link.url}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-link hover:text-teal-500"
                          >
                            {link.label}
                            <ArrowUpRight
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                            <span className="sr-only">(opens in new tab)</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : timeframe === 'upcoming' && kind === 'all' ? (
              <EmptyState
                mark="curve"
                title="The next season is being planned."
                body="Market sessions, valuation workshops and guest lectures are in the works. Join the society and you'll hear first."
              >
                <Button href={siteConfig.contacts.whatsappCommunityUrl} size="md">
                  Join the community
                </Button>
                {pastList.length > 0 && (
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setTimeframe('past')}
                  >
                    See past events ({pastList.length})
                  </Button>
                )}
              </EmptyState>
            ) : (
              <EmptyState
                mark="ledger"
                title="Nothing matches those filters."
                body="Try a different kind, or widen the timeframe to see everything we've run."
              >
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setTimeframe('all');
                    setKind('all');
                  }}
                >
                  Clear filters
                </Button>
              </EmptyState>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
