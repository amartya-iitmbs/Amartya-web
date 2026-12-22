import { CatalogLoading } from '@/components/ui/CatalogLoading';
import { createElement } from 'react';
import { ArrowRight } from 'lucide-react';
import { MaskLines } from '@/components/fx/primitives';
import { Link } from 'react-router';
import { kindLabels, posterSrc, type AmartyaEvent, type EventStatus } from '@/content/events';
import { Button } from '@/components/ui/Button';
import { eventIcon } from './eventIcon';
import { formatDate, formatDateRange, getEventStatus, registrationOpen } from '@/lib/dates';
import { useCatalog } from '@/lib/useCatalog';

/* ─────────────────────────────────────────────────────────────────────
   (04) Events & Initiatives — home teaser.
   The featured event, then the two next or most recent ones.
   ───────────────────────────────────────────────────────────────────── */

type ComputedEvent = AmartyaEvent & { status: EventStatus };

/* ─── Small exported building blocks (reused by the Events page) ──────── */

/** Status mark: green pulse for live, green ring for upcoming, dash for past. */
export function StatusMark({ status, className = '' }: { status: EventStatus; className?: string }) {
  const label = status === 'live' ? 'Live' : status === 'upcoming' ? 'Upcoming' : 'Past';
  return (
    <span className={`t-label inline-flex items-center gap-2.5 ${status === 'past' ? 'text-mute' : 'text-green'} ${className}`}>
      {status === 'live' && (
        <span aria-hidden="true" className="relative inline-flex h-2 w-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-green-bright opacity-60" />
          <span className="relative h-2 w-2 rounded-full bg-green" />
        </span>
      )}
      {status === 'upcoming' && (
        <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full border border-green" />
      )}
      {status === 'past' && <span aria-hidden="true" className="inline-block h-px w-3 bg-current" />}
      <span>{label}</span>
    </span>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────── */

/** What to show first: live, then the soonest upcoming, then the most recent. */
function byRelevance(a: ComputedEvent, b: ComputedEvent) {
  const rank = { live: 0, upcoming: 1, past: 2 };
  if (a.status !== b.status) return rank[a.status] - rank[b.status];
  const order = (a.startDate ?? '').localeCompare(b.startDate ?? '');
  return a.status === 'upcoming' ? order : -order;
}

/** A date read at a glance: "16 / Dec 2026", "22–27 / Sept 2026" or "Jan–Feb / 2026". */
function dateParts(start: string, end: string | undefined, inYear: boolean) {
  const [d1, m1, y1] = formatDate(start).split(' ');
  const [d2, m2, y2] = formatDate(end ?? start).split(' ');
  if (y1 !== y2) return [`${y1}–${y2.slice(2)}`, `${m1} to ${m2}`];
  if (m1 !== m2) return [`${m1}–${m2}`, inYear ? '' : y1];
  return [d1 === d2 ? d1 : `${d1}–${d2}`, inYear ? m1 : `${m1} ${y1}`];
}

/** Format, speaker and mode, in one quiet line under the title. */
function EventFacts({ event, className = '' }: { event: AmartyaEvent; className?: string }) {
  const status = getEventStatus(event);
  const speakers = event.speakers?.map((s) => s.name).join(', ');
  return (
    <p className={`flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-graphite ${className}`}>
      {status !== 'past' && <StatusMark status={status} />}
      <span>{kindLabels[event.kind]}{speakers && ` with ${speakers}`}</span>
    </p>
  );
}

/** The one featured event: a solid panel, with its image or a plain icon. */
export function FeaturedEvent({ event, as: Heading = 'h3' }: { event: AmartyaEvent; as?: 'h2' | 'h3' }) {
  const status = getEventStatus(event);
  const link = event.links[0];
  const facts = [
    event.startDate && formatDateRange(event.startDate, event.endDate),
    kindLabels[event.kind],
  ].filter(Boolean);
  const icon = createElement(eventIcon(event), { strokeWidth: 1, className: 'size-[44%]', 'aria-hidden': true });
  return (
    <article className="group relative grid items-center gap-x-[clamp(32px,6vw,112px)] gap-y-8 rounded-[clamp(14px,1.5vw,26px)] bg-green-deep p-[clamp(24px,4.6vw,76px)] text-white md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">
        <Heading className="t-display max-w-[16ch] text-[clamp(36px,5vw,88px)] text-balance [overflow-wrap:anywhere]">
          <Link to={'/events/' + event.slug} className="after:absolute after:inset-0 after:content-['']">
            {event.title}
          </Link>
        </Heading>
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-green-glow">
          {status !== 'past' && <span className="font-medium text-white">{status === 'live' ? 'Live now' : 'Upcoming'}</span>}
          {facts.map((fact) => <span key={String(fact)}>{fact}</span>)}
        </p>
        {/* above the panel link, so these stay clickable */}
        <div className="relative z-[1] mt-7 flex w-fit flex-wrap items-center gap-x-7 gap-y-3 text-[15px] font-medium">
          {registrationOpen(event) ? (
            <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className={panelButton}>
              Register<span className="sr-only"> for {event.title} (opens in new tab)</span>
            </a>
          ) : (
            <Link to={'/events/' + event.slug} className={panelButton}>
              View details<span className="sr-only"> for {event.title}</span>
            </Link>
          )}
          {link && (
            <a href={link.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline decoration-white/40 underline-offset-[6px] transition-colors hover:decoration-white">
              {link.label}<span className="sr-only"> (opens in new tab)</span>
            </a>
          )}
        </div>
      </div>
      {event.banner ? (
        // Posters keep their own shape, tall or wide, and are never cropped
        <img
          src={posterSrc(event.banner.src)}
          alt={event.banner.alt}
          width={event.banner.width}
          height={event.banner.height}
          loading={Heading === 'h3' ? 'lazy' : 'eager'}
          decoding="async"
          className="h-auto w-full rounded-[8px] max-md:order-first md:max-h-[440px] md:w-auto md:max-w-[36vw]"
        />
      ) : (
        <span className="hidden size-[clamp(140px,17vw,260px)] place-items-center rounded-full border border-white/25 text-green-glow md:grid">
          {icon}
        </span>
      )}
    </article>
  );
}

const panelButton =
  'inline-flex min-h-12 items-center rounded-full bg-white px-7 text-green-deep transition-colors duration-300 hover:bg-green-glow';

/**
 * One event as a dated line; the whole row opens it. It shows the event's
 * image when there is one and a plain icon when there isn't. Under a year
 * heading (`inYear`) the row leaves the year out.
 */
export function EventLine({ event, inYear = false }: { event: AmartyaEvent; inYear?: boolean }) {
  const [big, small] = event.startDate ? dateParts(event.startDate, event.endDate, inYear) : [];
  const icon = createElement(eventIcon(event), { strokeWidth: 1.25, className: 'size-[42%]', 'aria-hidden': true });
  return (
    <article className="group relative isolate grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[clamp(20px,3vw,48px)] gap-y-4 border-b border-line py-[clamp(22px,2.4vw,36px)] before:absolute before:-inset-x-[clamp(10px,1.4vw,22px)] before:inset-y-0 before:-z-10 before:rounded-[12px] before:bg-mint-2 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100 sm:grid-cols-[clamp(104px,11vw,168px)_minmax(0,1fr)_auto]">
      <p className="flex flex-wrap items-baseline gap-x-2.5 sm:block">
        {event.startDate ? (
          <>
            <span className="sr-only">{formatDateRange(event.startDate, event.endDate)}</span>
            <span aria-hidden="true" className="t-display text-[clamp(30px,3.2vw,48px)] leading-none tracking-[-0.03em] whitespace-nowrap text-green">{big}</span>{' '}
            <span aria-hidden="true" className="text-sm text-graphite sm:mt-2 sm:block">{small}</span>
          </>
        ) : (
          <span className={inYear ? 'sr-only' : 'text-sm text-mute'}>Date not recorded</span>
        )}
      </p>
      <div className="flex items-center gap-[clamp(16px,2vw,32px)] sm:col-start-3 sm:row-start-1">
        {event.banner ? (
          <img
            src={posterSrc(event.banner.src)}
            alt={event.banner.alt}
            width={event.banner.width}
            height={event.banner.height}
            loading="lazy"
            decoding="async"
            className="h-[clamp(72px,7.4vw,112px)] w-auto max-w-[42vw] rounded-[6px] object-contain sm:max-w-[20vw]"
          />
        ) : (
          <span className="grid size-[clamp(52px,4.8vw,72px)] place-items-center rounded-full border border-line text-green transition-colors duration-300 group-hover:border-green group-hover:bg-green group-hover:text-paper">
            {icon}
          </span>
        )}
        <ArrowRight
          strokeWidth={1.25}
          aria-hidden="true"
          className="size-6 shrink-0 text-mute-2 transition-[color,translate] duration-300 group-hover:translate-x-1 group-hover:text-green max-sm:hidden"
        />
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
        <h3 className="t-display text-[clamp(25px,2.6vw,42px)] leading-[1.14] tracking-[-0.03em] text-balance text-ink transition-colors duration-300 [overflow-wrap:anywhere] group-hover:text-green">
          <Link to={'/events/' + event.slug} className="after:absolute after:inset-0 after:content-['']">
            {event.title}
          </Link>
        </h3>
        <EventFacts event={event} className="mt-2" />
      </div>
    </article>
  );
}

export function EventsSection() {
  const { events, state } = useCatalog();
  const ordered = events.map((e): ComputedEvent => ({ ...e, status: getEventStatus(e) })).sort(byRelevance);
  const featured = ordered.find((event) => event.featured) ?? ordered[0];
  const more = ordered.filter((event) => event !== featured).slice(0, 2);

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative px-[var(--gutter)] py-[clamp(56px,7vw,112px)]"
    >
      <MaskLines id="events-heading" lines={['Recent events']} className="t-display text-[clamp(40px,6vw,96px)] text-ink" />
      {featured ? (
        <>
          <div className="mt-[clamp(28px,3.6vw,56px)]"><FeaturedEvent event={featured} /></div>
          <div className="mt-[clamp(12px,1.6vw,24px)]">
            {more.map((event) => <EventLine key={event.slug} event={event} />)}
          </div>
          <div className="mt-[clamp(28px,3vw,44px)]">
            <Button to="/events" size="lg">See all {events.length} events</Button>
          </div>
        </>
      ) : (
        <p className="t-body mt-6 text-graphite" role="status">
          {state === 'loading' ? <CatalogLoading name="events" /> : state === 'error' ? 'Events are temporarily unavailable.' : 'No events yet. Check back soon.'}
        </p>
      )}
    </section>
  );
}
