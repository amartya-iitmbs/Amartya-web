import { CatalogLoading } from '@/components/ui/CatalogLoading';
import { useId, useState } from 'react';
import { MaskLines, TextCta } from '@/components/fx/primitives';
import { Select } from '@/components/ui/Select';
import { SearchField } from '@/components/ui/SearchField';
import { EventLine, FeaturedEvent } from '@/components/sections/EventsSection';
import { SEO } from '@/lib/seo';
import { kindLabels, type AmartyaEvent } from '@/content/events';
import { getEventStatus } from '@/lib/dates';
import { useCatalog } from '@/lib/useCatalog';

export default function EventsPage() {
  const { events, state } = useCatalog();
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
    ? results.find((event) => event.featured)
    : undefined;

  // Everything else runs by date, under the year it took place
  const groups: { label: string; items: AmartyaEvent[] }[] = [];
  for (const event of results) {
    if (event === spotlight) continue;
    const label = event.startDate?.slice(0, 4) ?? 'Undated';
    if (groups.at(-1)?.label !== label) groups.push({ label, items: [] });
    groups.at(-1)!.items.push(event);
  }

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
        description="Find upcoming Amartya events, watch guest sessions and revisit past workshops and case studies."
        canonicalPath="/events"
      />

      <header className="grid grid-cols-1 items-end gap-y-5 px-[var(--gutter)] pb-[clamp(32px,5vw,72px)] pt-[clamp(112px,11vw,164px)] md:grid-cols-12 md:gap-x-10">
        <div className="min-w-0 md:col-span-7 lg:col-span-8">
          <MaskLines as="h1" lines={['Events']} className="t-display text-[clamp(52px,9.5vw,176px)] text-ink" />
        </div>
        <p className="t-body max-w-[34rem] text-graphite md:col-span-5 lg:col-span-4">
          Find your next session or revisit a guest talk, a case study or a full bootcamp.
        </p>
      </header>

      <section aria-label="Event listing" className="px-[var(--gutter)] pb-[clamp(56px,7vw,100px)]">
        <div role="group" hidden={state !== 'ready'} aria-label="Filter events">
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
                { value: 'all', label: 'All', meta: String(events.length) },
                { value: 'upcoming', label: 'Upcoming', meta: String(upcoming.length) },
                { value: 'past', label: 'Past', meta: String(past.length) },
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
              {state === 'ready' && <>{results.length} {results.length === 1 ? 'event' : 'events'} shown</>}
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

        {spotlight && <div className="mt-[clamp(20px,2.4vw,36px)]"><FeaturedEvent event={spotlight} as="h2" /></div>}
        {groups.map(({ label, items }) => (
          <section
            key={label}
            aria-label={label}
            className="grid gap-x-[clamp(24px,4vw,72px)] pt-[clamp(40px,5vw,80px)] lg:grid-cols-[clamp(150px,15vw,250px)_minmax(0,1fr)]"
          >
            <h2 className="t-display self-start pt-[clamp(0px,1.6vw,26px)] text-[clamp(40px,4.6vw,76px)] text-ink lg:sticky lg:top-24">{label}</h2>
            <div>{items.map((event) => <EventLine key={event.slug} event={event} inYear />)}</div>
          </section>
        ))}
        {!results.length && (
          <div className="py-14">
            {state !== 'ready' ? (
              <p role="status">{state === 'loading' ? <CatalogLoading name="events" /> : 'Events are temporarily unavailable. Please try again.'}</p>
            ) : timeframe === 'upcoming' && !upcoming.length ? (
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
