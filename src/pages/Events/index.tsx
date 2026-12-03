import { useId, useMemo, useState, type ReactNode } from 'react';
import { CircleText, MaskLines, TextCta } from '@/components/fx/primitives';
import { Select } from '@/components/ui/Select';
import {
  EventImageFrame,
  FormatGlyph,
  StatusMark,
} from '@/components/sections/EventsSection';
import { SEO } from '@/lib/seo';
import type { AmartyaEvent, EventKind, EventStatus } from '@/content/events';
import { getEventStatus, formatDateRange } from '@/lib/dates';
import { useCatalog } from '@/lib/useCatalog';
import { useContacts } from '@/lib/content';

type Timeframe = 'all' | 'upcoming' | 'past';
type ComputedEvent = AmartyaEvent & { status: EventStatus };

const KIND_FILTERS: { id: EventKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All kinds' },
  { id: 'bootcamp', label: 'Bootcamp' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'competition', label: 'Competition' },
  { id: 'speaker-session', label: 'Speaker session' },
  { id: 'case-study', label: 'Case study' },
];

const KIND_LABEL = Object.fromEntries(KIND_FILTERS.map((k) => [k.id, k.label])) as Record<
  EventKind | 'all',
  string
>;

const MODE_LABEL: Record<AmartyaEvent['mode'], string> = {
  online: 'Online',
  offline: 'In person',
  hybrid: 'Hybrid',
};

const pad = (n: number) => String(n).padStart(2, '0');

/* ─── One event as an editorial feature row ─────────────────────────── */

function EventEntry({ event, index }: { event: ComputedEvent; index: number }) {
  const flip = index % 2 === 1;
  const primaryHref = event.registrationUrl ?? event.links[0]?.url;

  return (
    <article className="grid grid-cols-1 gap-8 border-t border-line py-[clamp(40px,6vw,96px)] md:grid-cols-12 md:gap-x-10">
      <div className="md:col-span-1">
        <span className="text-[13px] text-mute">{KIND_LABEL[event.kind]}</span>
      </div>

      <div className={`md:col-span-6 ${flip ? 'md:order-last' : ''}`}>
        {event.banner ? (
          <EventImageFrame
            banner={event.banner}
            href={primaryHref}
            className="aspect-[16/9]"
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        ) : (
          <div
            data-image-reveal
            className="tex-ledger flex aspect-[16/9] items-center justify-center rounded-[2px] border border-line text-green"
          >
            <FormatGlyph kind={event.kind} className="w-[32%]" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-col md:col-span-5" data-reveal-group>
        <div data-reveal>
          <StatusMark status={event.status} />
        </div>

        <h2 data-reveal className="t-display mt-6 text-[clamp(36px,4.4vw,72px)] text-ink">
          {event.title}
        </h2>

        <dl data-reveal className="mt-8 grid grid-cols-2 border-t border-line">
          <div className="pr-4 pt-4">
            <dt className="t-label text-mute">Dates</dt>
            <dd className="mt-2 text-[14px] leading-snug text-ink">
              {formatDateRange(event.startDate, event.endDate)}
            </dd>
          </div>
          <div className="border-l border-line pl-4 pt-4">
            <dt className="t-label text-mute">Mode</dt>
            <dd className="mt-2 text-[14px] leading-snug text-ink">{MODE_LABEL[event.mode]}</dd>
          </div>
        </dl>

        <p data-reveal className="t-body mt-8 max-w-[34rem] text-graphite">
          {event.summary}
        </p>

        {(event.registrationUrl || event.links.length > 0) && (
          <div data-reveal className="mt-auto flex flex-wrap items-center gap-x-8 gap-y-5 pt-10">
            {event.registrationUrl && (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-ink px-7 text-[13px] font-medium tracking-[0.02em] text-white transition-colors duration-500 hover:bg-green"
              >
                <span className="roll">
                  <span>Register</span>
                  <span aria-hidden="true">Register</span>
                </span>
                <span className="sr-only"> for {event.title} (opens in new tab)</span>
              </a>
            )}
            {event.links.map((link) => (
              <TextCta key={link.url} to={link.url} external>
                {link.label}
                <span className="sr-only"> (opens in new tab)</span>
              </TextCta>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

/* ─── Empty state ───────────────────────────────────────────────────── */

function EmptyBlock({
  kind,
  title,
  body,
  children,
}: {
  kind: EventKind;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-8 border-t border-line py-[clamp(56px,8vw,120px)] md:grid-cols-12 md:gap-x-10">
      <div className="md:col-span-3">
        <div className="relative mx-auto w-32 text-green md:mx-0 md:w-40">
          <div className="disc aspect-square" />
          <FormatGlyph kind={kind} className="absolute inset-0 m-auto h-[58%] w-[58%]" />
        </div>
      </div>
      <div className="md:col-span-7">
        <h2 className="t-display text-[clamp(28px,3.2vw,48px)] text-ink">{title}</h2>
        <p className="t-body mt-4 max-w-[34rem] text-graphite">{body}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">{children}</div>
      </div>
    </div>
  );
}

const quietButton =
  'link-under inline-flex cursor-pointer items-center gap-2 text-[14px] font-medium tracking-[-0.01em] text-graphite hover:text-ink';

/* ─── Page ──────────────────────────────────────────────────────────── */

export default function EventsPage() {
  const contacts = useContacts();
  const [timeframe, setTimeframe] = useState<Timeframe>('all');
  const [kind, setKind] = useState<EventKind | 'all'>('all');
  const filterId = useId();
  const { events: eventsData } = useCatalog();

  const computed = useMemo<ComputedEvent[]>(
    () => eventsData.map((e) => ({ ...e, status: getEventStatus(e) })),
    [eventsData]
  );

  const upcomingList = computed.filter((e) => e.status === 'upcoming' || e.status === 'live');
  const pastList = computed.filter((e) => e.status === 'past');

  const timeframeOptions: { value: Timeframe; label: string; meta: string }[] = [
    { value: 'all', label: 'All', meta: pad(computed.length) },
    { value: 'upcoming', label: 'Upcoming', meta: pad(upcomingList.length) },
    { value: 'past', label: 'Past', meta: pad(pastList.length) },
  ];

  const byTimeframe =
    timeframe === 'upcoming' ? upcomingList : timeframe === 'past' ? pastList : computed;

  const kindOptions = KIND_FILTERS.map((k) => ({
    value: k.id,
    label: k.label,
    meta: pad(
      k.id === 'all' ? byTimeframe.length : byTimeframe.filter((e) => e.kind === k.id).length
    ),
  }));

  const events = byTimeframe.filter((e) => kind === 'all' || e.kind === kind);

  const stats = [
    { label: 'Upcoming', value: upcomingList.length },
    { label: 'Past', value: pastList.length },
    { label: 'Formats', value: KIND_FILTERS.length - 1 },
  ];

  return (
    <>
      <SEO
        title="Events | Amartya Finance Society"
        description="Upcoming and previous events by Amartya Finance Society, the official finance society of IITM BS."
        canonicalPath="/events"
      />

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <header className="relative overflow-hidden px-[var(--gutter)] pb-[clamp(56px,8vw,112px)] pt-[clamp(120px,14vw,184px)]">
        <div className="grid grid-cols-1 items-end gap-y-12 md:grid-cols-12 md:gap-x-10">
          <div className="md:col-span-8">
            <div className="relative inline-block">
              <MaskLines
                as="h1"
                lines={['Events']}
                className="t-display text-[clamp(84px,19vw,300px)] leading-[0.82] text-ink"
              />
            </div>
          </div>

          <div className="md:col-span-4" data-reveal-group>
            <p data-reveal className="t-body max-w-[34rem] text-graphite">
              Workshops, bootcamps, competitions and speaker sessions — built to bridge academic
              study and real markets.
            </p>
            <dl data-reveal className="mt-8 grid grid-cols-3 border-t border-line">
              {stats.map((s, i) => (
                <div key={s.label} className={`pt-4 ${i > 0 ? 'border-l border-line pl-4' : ''}`}>
                  <dt className="t-label text-mute">{s.label}</dt>
                  <dd className="t-display mt-2 text-[clamp(28px,3vw,44px)] tabular-nums text-ink">
                    {pad(s.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Decorative rotating seal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[var(--gutter)] top-[clamp(150px,16vw,210px)] hidden text-ink/70 lg:block"
        >
          <div className="relative">
            <CircleText text="LEARN · APPLY · DISCUSS · MARKETS · " size={148} />
            <FormatGlyph kind="bootcamp" className="absolute inset-0 m-auto h-14 w-14 text-green" />
          </div>
        </div>
      </header>

      {/* ── Listing ──────────────────────────────────────────────── */}
      <section aria-label="Event listing" className="px-[var(--gutter)] pb-[clamp(96px,14vw,200px)]">
        <div
          role="group"
          aria-label="Filter events"
          className="flex items-end justify-between gap-6 border-b border-line pb-5"
        >
          <div className="grid w-full max-w-[560px] grid-cols-2 gap-x-[clamp(16px,3vw,40px)]">
            <Select
              id={`${filterId}-when`}
              label="When"
              value={timeframe}
              options={timeframeOptions}
              onChange={(v) => setTimeframe(v as Timeframe)}
            />
            <Select
              id={`${filterId}-kind`}
              label="Kind"
              value={kind}
              options={kindOptions}
              onChange={(v) => setKind(v as EventKind | 'all')}
            />
          </div>
          <p aria-hidden="true" className="t-label hidden shrink-0 pb-3.5 text-mute sm:block">
            <span className="tabular-nums text-green">{pad(events.length)}</span>{' '}
            {events.length === 1 ? 'event' : 'events'}
          </p>
        </div>

        <p className="sr-only" aria-live="polite">
          {events.length} {events.length === 1 ? 'event' : 'events'} shown
        </p>

        <div className="mt-[clamp(24px,4vw,56px)]">
          {events.length > 0 ? (
            <div className="border-b border-line">
              {events.map((event, i) => (
                <EventEntry key={event.slug} event={event} index={i} />
              ))}
            </div>
          ) : timeframe === 'upcoming' && kind === 'all' ? (
            <EmptyBlock
              kind="workshop"
              title="The next season is being planned."
              body="Market sessions, valuation workshops and guest lectures are in the works. Join the society and you'll hear first."
            >
              <TextCta to={contacts.whatsappCommunityUrl} external className="text-green">
                Join the community<span className="sr-only"> (opens in new tab)</span>
              </TextCta>
              {pastList.length > 0 && (
                <button type="button" className={quietButton} onClick={() => setTimeframe('past')}>
                  See past events ({pastList.length})
                </button>
              )}
            </EmptyBlock>
          ) : (
            <EmptyBlock
              kind="case-study"
              title="Nothing matches those filters."
              body="Try a different kind, or widen the timeframe to see everything we've run."
            >
              <button
                type="button"
                className={quietButton}
                onClick={() => {
                  setTimeframe('all');
                  setKind('all');
                }}
              >
                Clear filters
              </button>
            </EmptyBlock>
          )}
        </div>
      </section>
    </>
  );
}
