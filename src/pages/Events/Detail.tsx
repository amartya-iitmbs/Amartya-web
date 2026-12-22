import { Link, useParams } from 'react-router';
import { TextCta } from '@/components/fx/primitives';
import { EventActions } from '@/components/sections/EventActions';
import { EventLine, StatusMark } from '@/components/sections/EventsSection';
import { siteConfig } from '@/config/site';
import { kindLabels, posterSrc, modeLabels, type AmartyaEvent } from '@/content/events';
import { formatFullDateRange, getEventStatus } from '@/lib/dates';
import { SEO } from '@/lib/seo';
import { useCatalog } from '@/lib/useCatalog';
import NotFoundPage from '@/pages/NotFound';

function metadata(event: AmartyaEvent, path: string, image?: string) {
  if (!event.startDate) return;
  const attendance = {
    online: 'OnlineEventAttendanceMode',
    offline: 'OfflineEventAttendanceMode',
    hybrid: 'MixedEventAttendanceMode',
  };
  const timed = (date: string, time?: string) => time ? date + 'T' + time + ':00+05:30' : date;
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.summary,
    url: siteConfig.url + path,
    image,
    startDate: timed(event.startDate, event.startTime),
    endDate: event.endDate || event.endTime ? timed(event.endDate ?? event.startDate, event.endTime) : undefined,
    organizer: { '@type': 'Organization', name: siteConfig.name, url: siteConfig.url },
    eventAttendanceMode: event.mode && 'https://schema.org/' + attendance[event.mode],
    location: event.venue && {
      '@type': event.mode === 'online' ? 'VirtualLocation' : 'Place',
      name: event.venue,
    },
    performer: event.speakers?.map(({ name }) => ({ '@type': 'Person', name })),
  };
}

const heading = 't-display text-[clamp(32px,4vw,64px)] text-ink';
const divider = 'mt-[clamp(44px,6vw,92px)] border-t border-line pt-8';

export default function EventDetail() {
  const { slug } = useParams();
  const { events, state } = useCatalog();
  const event = events.find((e) => e.slug === slug);
  if (state !== 'ready') return (
    <p role="status" className="t-body px-[var(--gutter)] py-40 text-graphite">
      {state === 'loading' ? 'Loading event…' : 'This event is temporarily unavailable. Please try again.'}
    </p>
  );
  if (!event) return <NotFoundPage />;

  const path = '/events/' + event.slug;
  const image = event.banner && new URL(event.banner.src, siteConfig.url).href;
  const related = events.filter((e) => e.slug !== event.slug)
    .sort((a, b) => Number(b.kind === event.kind) - Number(a.kind === event.kind)
      || (b.startDate ?? '').localeCompare(a.startDate ?? ''))
    .slice(0, 2);
  return (
    <article className="px-[var(--gutter)] pb-[clamp(56px,8vw,116px)] pt-[clamp(104px,9vw,144px)]">
      <SEO
        title={event.title + ' | ' + siteConfig.name}
        description={event.summary}
        canonicalPath={path}
        ogImage={image}
        jsonLd={metadata(event, path, image)}
      />
      <Link to="/events" className="link-under text-sm text-green">← All events</Link>
      <header className="mt-8 grid items-center gap-9 md:grid-cols-12">
        <div className={event.banner ? 'md:col-span-6' : 'md:col-span-10'}>
          <h1 className="t-display max-w-[21ch] text-[clamp(38px,5.6vw,92px)] text-ink [overflow-wrap:anywhere]">
            {event.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-graphite">
            <StatusMark status={getEventStatus(event)} />
            <span>{kindLabels[event.kind]}</span>
            {event.startDate && <span>{formatFullDateRange(event.startDate, event.endDate)}</span>}
            {event.startTime && <span>{event.startTime}{event.endTime ? '–' + event.endTime : ''} IST</span>}
            {event.mode && <span>{modeLabels[event.mode]}</span>}
            {event.venue && <span>{event.venue}</span>}
          </div>
          <p className="t-body mt-5 max-w-[62ch] text-graphite">{event.summary}</p>
          <EventActions event={event} detail />
        </div>
        {event.banner && (
          <a
            className="md:col-span-6"
            href={event.banner.source ?? event.banner.src}
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src={posterSrc(event.banner.src)}
              width={event.banner.width}
              height={event.banner.height}
              alt={event.banner.alt}
              className="mx-auto max-h-[70svh] object-contain"
              fetchPriority="high"
            />
            <span className="sr-only"> Open source in new tab</span>
          </a>
        )}
      </header>

      {!!event.speakers?.length && (
        <section className={divider + ' grid gap-5 md:grid-cols-3'}>
          <h2 className={heading}>{event.speakers.length > 1 ? 'Speakers' : 'Speaker'}</h2>
          <div className="space-y-5 md:col-span-2">
            {event.speakers.map(({ name, role }) => (
              <p key={name} className="t-body">
                <span className="font-display text-2xl font-light text-green">{name}</span>
                {role && <span className="block text-graphite">{role}</span>}
              </p>
            ))}
          </div>
        </section>
      )}
      {!!event.collaborators?.length && (
        <p className="t-body mt-6 text-graphite">In collaboration with {event.collaborators.join(', ')}.</p>
      )}
      {event.highlights && <p className="mt-12 max-w-[50ch] font-display text-[clamp(22px,2.5vw,40px)] font-light leading-tight text-green">{event.highlights}</p>}

      {!!event.schedule?.length && (
        <section className={divider}>
          <h2 className={heading}>{event.kind === 'bootcamp' ? 'Weekly curriculum' : 'Session schedule'}</h2>
          <ol className="mt-8">
            {event.schedule.map((session) => (
              <li key={session.title} className="grid gap-4 border-t border-line py-8 md:grid-cols-12 md:gap-8">
                <span className="text-sm text-green md:col-span-4">{session.when}</span>
                <div className="md:col-span-8">
                  <h3 className="t-display text-[clamp(27px,3vw,44px)]">{session.title}</h3>
                  <p className="t-body mt-4 max-w-[62ch] text-graphite">{session.description}</p>
                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-5 text-green">
                    {session.links.map((link) => (
                      <TextCta key={link.url} to={link.url} external>
                        {link.label} <span className="sr-only"> for {session.title} (opens in new tab)</span>
                      </TextCta>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {!!event.gallery?.length && (
        <section className={divider}>
          <h2 className={heading}>Gallery</h2>
          <div className="mt-8 grid items-center gap-6 sm:grid-cols-2">
            {event.gallery.map(({ source, src, alt, width, height }) => (
              <a key={src} href={source} target="_blank" rel="noopener noreferrer">
                <img src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
                <span className="sr-only">View original (opens in new tab)</span>
              </a>
            ))}
          </div>
        </section>
      )}

      {!!event.testimonials?.length && (
        <section className={divider}>
          <h2 className={heading}>Student feedback</h2>
          {event.testimonials.map(({ source, quote, credit }) => (
            <figure key={quote} className="mt-6 max-w-[68ch]">
              <blockquote cite={source} className="font-display text-2xl">{quote}</blockquote>
              <figcaption className="mt-4 text-green"><TextCta to={source} external>{credit}</TextCta></figcaption>
            </figure>
          ))}
        </section>
      )}

      {!!related.length && (
        <nav aria-label="Related events" className={divider}>
          <h2 className={heading}>More events</h2>
          <div className="mt-4">
            {related.map((item) => <EventLine key={item.slug} event={item} />)}
          </div>
        </nav>
      )}
    </article>
  );
}
