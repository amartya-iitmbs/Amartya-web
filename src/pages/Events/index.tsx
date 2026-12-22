import { useId, useState } from 'react';
import { Link } from 'react-router';
import { CircleText, MaskLines, TextCta } from '@/components/fx/primitives';
import { Select } from '@/components/ui/Select';
import { SearchField } from '@/components/ui/SearchField';
import { EventImageFrame, FeaturedEvent, FormatGlyph, StatusMark } from '@/components/sections/EventsSection';
import { EventActions } from '@/components/sections/EventActions';
import { SEO } from '@/lib/seo';
import { kindLabels, modeLabels, type AmartyaEvent } from '@/content/events';
import { getEventStatus, formatDateRange } from '@/lib/dates';
import { useCatalog } from '@/lib/useCatalog';

const pad = (n: number) => String(n).padStart(2, '0');

function EventEntry({ event }: { event: AmartyaEvent }) {
  const path = '/events/' + event.slug;
  return (
    <article className="grid grid-cols-1 items-center gap-6 border-b border-line py-[clamp(28px,4vw,72px)] md:grid-cols-12 md:gap-9">
      {event.banner ? (
        <div className="md:col-span-6">
          <EventImageFrame
            banner={event.banner}
            href={path}
            sizes="(min-width: 768px) 50vw, 100vw"
          />
        </div>
      ) : (
        <div className="flex items-center gap-5 text-green md:col-span-3 md:justify-center">
          <FormatGlyph kind={event.kind} className="w-16 md:w-[clamp(84px,10vw,146px)]" />
        </div>
      )}
      <div className={`min-w-0 ${event.banner ? 'md:col-span-6' : 'md:col-span-9'}`}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-graphite">
          <StatusMark status={getEventStatus(event)} />
          <span>{kindLabels[event.kind]}</span>
          {event.startDate && <span>{formatDateRange(event.startDate, event.endDate)}</span>}
          {event.mode && <span>{modeLabels[event.mode]}</span>}
          {event.featured && <span className="font-medium text-green">Featured</span>}
        </div>
        <h2 className="t-display mt-4 max-w-[24ch] text-[clamp(32px,3.7vw,64px)] text-ink [overflow-wrap:anywhere]">
          <Link to={path} className="hover:text-green">{event.title}</Link>
        </h2>
        <p className="t-body mt-5 max-w-[62ch] text-graphite">{event.summary}</p>
        <EventActions event={event} />
      </div>
    </article>
  );
}

export default function EventsPage() {
  const { events } = useCatalog();
  const [timeframe, setTimeframe] = useState('all');
  const [kind, setKind] = useState('all');
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState('featured');
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState(false);
  const filterId = useId();

  const kinds = [...new Set(events.map((e) => e.kind))];
  const years = [...new Set(events.flatMap((e) => e.startDate ? [e.startDate.slice(0, 4)] : []))]
    .sort().reverse();
  const past = events.filter((e) => getEventStatus(e) === 'past');
  const upcoming = events.filter((e) => getEventStatus(e) !== 'past');
  const byTimeframe = timeframe === 'upcoming' ? upcoming : timeframe === 'past' ? past : events;
  const term = query.trim().toLowerCase();
  const results = byTimeframe.filter((e) =>
    (!featured || e.featured) &&
    (kind === 'all' || e.kind === kind) &&
    (year === 'all' || (year === 'undated' ? !e.startDate : e.startDate?.startsWith(year))) &&
    (e.title.toLowerCase().includes(term) || e.speakers?.some((s) => s.name.toLowerCase().includes(term)))
  ).sort((a, b) => {
    // Undated historical recordings always come after dated events.
    if (!a.startDate || !b.startDate) return Number(!!b.startDate) - Number(!!a.startDate);
    const dateOrder = (a.startDate + (a.startTime ?? '')).localeCompare(b.startDate + (b.startTime ?? ''));
    return sort === 'oldest' ? dateOrder : -dateOrder;
  });

  // The archive opens with one editorial feature. Searching,
  // filtering and changing the order always operate on the complete list.
  const spotlight = sort === 'featured'
    ? results.find((event) => event.featured && event.banner)
    : undefined;

  const stats = [
    { label: 'Upcoming', value: upcoming.length },
    { label: 'Past', value: past.length },
    { label: 'Formats', value: kinds.length },
  ];

  function reset() {
    setQuery('');
    setTimeframe('all');
    setYear('all');
    setKind('all');
    setFeatured(false);
    setSort('featured');
  }

  return (
    <>
      <SEO
        title="Events | Amartya Finance Society"
        description="Find upcoming Amartya events, watch guest sessions and revisit the Winter Finance Bootcamp curriculum and case studies."
        canonicalPath="/events"
      />

      <header className="grid items-end gap-y-8 px-[var(--gutter)] pb-[clamp(36px,5vw,80px)] pt-[clamp(112px,10vw,160px)] md:grid-cols-12 md:gap-x-5">
        <div className="md:col-span-7 lg:col-span-6">
          <MaskLines
            as="h1"
            lines={['Events']}
            className="t-display text-[clamp(88px,16vw,260px)] text-ink"
          />
        </div>
        <div aria-hidden="true" className="relative hidden self-center justify-self-center text-ink/70 lg:col-span-2 lg:block">
          <CircleText text="LEARN · APPLY · DISCUSS · MARKETS · " size={130} />
          <FormatGlyph kind="bootcamp" className="absolute inset-0 m-auto h-12 w-12 text-green" />
        </div>
        <div className="md:col-span-5 lg:col-span-4">
          <p className="t-body max-w-[34rem] text-graphite">
            Find your next session or revisit a guest talk, a case study or a full bootcamp.
          </p>
          <dl className="mt-5 grid grid-cols-3 border-t border-line">
            {stats.map((s, i) => (
              <div key={s.label} className={`pt-3 ${i > 0 ? 'border-l border-line pl-3' : ''}`}>
                <dt className="t-label text-mute">{s.label}</dt>
                <dd className="t-display mt-1 text-[clamp(28px,3vw,44px)] tabular-nums text-ink">
                  {pad(s.value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section aria-label="Event listing" className="px-[var(--gutter)] pb-[clamp(56px,7vw,100px)]">
        <div role="group" aria-label="Filter events">
          <div className="grid grid-cols-2 items-end gap-x-5 gap-y-4 sm:grid-cols-4 lg:grid-cols-6 lg:gap-x-8">
            <SearchField
              label="Search events"
              placeholder="Event or speaker"
              value={query}
              onChange={setQuery}
              className="col-span-2 sm:col-span-4 lg:col-span-2"
            />
            <Select id={filterId + '-when'} label="When" value={timeframe} onChange={setTimeframe}
              options={[
                { value: 'all', label: 'All', meta: pad(events.length) },
                { value: 'upcoming', label: 'Upcoming', meta: pad(upcoming.length) },
                { value: 'past', label: 'Past', meta: pad(past.length) },
              ]}
            />
            <Select id={filterId + '-year'} label="Year" value={year} onChange={setYear}
              options={[
                { value: 'all', label: 'All years' },
                ...years.map((value) => ({ value, label: value })),
                ...(events.some((e) => !e.startDate) ? [{ value: 'undated', label: 'Undated' }] : []),
              ]}
            />
            <Select id={filterId + '-kind'} label="Kind" value={kind} onChange={setKind}
              options={[
                { value: 'all', label: 'All kinds' },
                ...kinds.map((value) => ({ value, label: kindLabels[value] })),
              ]}
            />
            <Select id={filterId + '-sort'} label="Sort" value={sort} onChange={setSort}
              options={[
                { value: 'featured', label: 'Featured first' },
                { value: 'newest', label: 'Newest first' },
                { value: 'oldest', label: 'Oldest first' },
              ]}
            />
          </div>
          <div className="flex min-h-16 flex-wrap items-center gap-x-5 gap-y-2 border-b border-line py-2 text-sm">
            <p role="status" className="mr-auto text-graphite">
              {results.length} {results.length === 1 ? 'event' : 'events'} shown
            </p>
            {events.some((e) => e.featured) && (
              <label className="flex min-h-11 cursor-pointer items-center gap-2">
                <input type="checkbox" className="size-4 accent-green" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
                Featured only
              </label>
            )}
            {(query || featured || year !== 'all' || timeframe !== 'all' || kind !== 'all' || sort !== 'featured') && (
              <button type="button" className="min-h-11 cursor-pointer text-green underline underline-offset-4" onClick={reset}>
                Clear filters
              </button>
            )}
          </div>
        </div>

        {spotlight && <FeaturedEvent event={spotlight} />}
        {results.map((event) => event !== spotlight && <EventEntry key={event.slug} event={event} />)}
        {!results.length && (
          <div className="py-14">
            {timeframe === 'upcoming' && !upcoming.length ? (
              <>
                <h2 className="t-display text-[clamp(32px,4vw,56px)]">No upcoming events scheduled.</h2>
                <div className="mt-7 flex flex-wrap items-center gap-6 text-green">
                  <TextCta to="/#join">Join the society</TextCta>
                  {!!past.length && (
                    <button type="button" className="link-under cursor-pointer text-sm" onClick={() => { reset(); setTimeframe('past'); }}>
                      See past events ({past.length})
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="t-display text-[clamp(32px,4vw,56px)]">Nothing matches those filters.</h2>
                <p className="t-body mt-5 text-graphite">Try a different name or broaden your search.</p>
              </>
            )}
          </div>
        )}
      </section>
    </>
  );
}
