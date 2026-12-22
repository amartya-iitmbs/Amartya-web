import { useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { MaskLines, TextCta } from '@/components/fx/primitives';
import { Link } from 'react-router';
import { modeLabels, kindLabels, type AmartyaEvent, type EventBanner, type EventKind, type EventStatus } from '@/content/events';
import { EventActions } from './EventActions';
import { formatDateRange, getEventStatus } from '@/lib/dates';
import { useCatalog } from '@/lib/useCatalog';

/* ─────────────────────────────────────────────────────────────────────
   (04) Events & Initiatives — home teaser.
   A featured edition with a curtain image reveal + cursor "View" disc,
   followed by an editorial index of the formats Amartya runs.
   ───────────────────────────────────────────────────────────────────── */

type ComputedEvent = AmartyaEvent & { status: EventStatus };

const FORMATS: { kind: EventKind; title: string; meta: string; body: string }[] = [
  {
    kind: 'bootcamp',
    title: 'Bootcamps',
    meta: 'Multi-week',
    body: 'Work through a topic with peers over several weeks and put it into practice with a case study.',
  },
  {
    kind: 'speaker-session',
    title: 'Speaker sessions',
    meta: 'In conversation',
    body: 'Ask finance professionals how they got started and what they look for when making decisions.',
  },
  {
    kind: 'competition',
    title: 'Competitions',
    meta: 'Teams',
    body: 'Work in a team to make a case, check the numbers and defend your conclusions.',
  },
];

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

/**
 * Event banner with a curtain reveal, slow hover zoom and a cursor-following
 * "View" disc. When `href` is given the frame links to the event page
 * (the overlay is a mouse affordance only; keep a real text link nearby).
 */
export function EventImageFrame({
  banner,
  href,
  className = '',
  sizes,
  eager = false,
}: {
  banner: EventBanner;
  href?: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLSpanElement>(null);

  const place = (e: ReactPointerEvent<HTMLDivElement>, instant: boolean) => {
    const frame = frameRef.current;
    const disc = discRef.current;
    if (!frame || !disc) return;
    const rect = frame.getBoundingClientRect();
    disc.style.transition = instant ? 'none' : '';
    disc.style.left = `${e.clientX - rect.left}px`;
    disc.style.top = `${e.clientY - rect.top}px`;
  };

  return (
    <div
      ref={frameRef}
      data-image-reveal={eager ? undefined : true}
      onPointerEnter={(e) => place(e, true)}
      onPointerMove={(e) => place(e, false)}
      style={{ aspectRatio: banner.width / banner.height }}
      className={`group/frame relative overflow-hidden rounded-[2px] bg-paper-2 ${href ? '[@media(pointer:fine)]:cursor-none' : ''} ${className}`}
    >
      <img
        src={banner.src}
        alt={banner.alt}
        width={banner.width}
        height={banner.height}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-contain motion-safe:transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover/frame:scale-[1.02]"
      />
      {/* Hairline inset frame for an engraved, printed feel */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-3 border border-white/40" />
      {href && (
        <>
          <Link
            to={href}
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-0"
          />
          <span
            ref={discRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 hidden h-24 w-24 -translate-x-1/2 -translate-y-1/2 scale-0 items-center justify-center rounded-full bg-ink text-paper transition-[left,top,scale] duration-[600ms,600ms,500ms] ease-[var(--ease-editorial)] group-hover/frame:scale-100 [@media(pointer:fine)]:flex"
          >
            <span className="t-label">View →</span>
          </span>
        </>
      )}
    </div>
  );
}

/** Engraved hairline glyphs, one per event format. Decorative only. */
export function FormatGlyph({ kind, className = '' }: { kind: EventKind; className?: string }) {
  const common = {
    viewBox: '0 0 120 120',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className,
  };

  if (kind === 'bootcamp') {
    // Punch-marked karshapana: irregular silver flan, sun symbol, taurine marks.
    return (
      <svg {...common}>
        <path d="M24 30c-2-10 6-14 14-13l44-2c14 0 20 6 21 18l1 46c0 14-6 20-18 21l-48 2c-12 0-17-6-17-16Z" />
        <path d="M30 34c-1-7 4-10 10-10l40-1c10 0 14 4 15 13l1 42c0 10-4 14-13 15l-43 1c-8 0-12-4-12-12Z" opacity="0.45" />
        <circle cx="60" cy="60" r="9" />
        <circle cx="60" cy="60" r="3" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          const r1 = 13;
          const r2 = i % 2 ? 18 : 22;
          return (
            <line
              key={i}
              x1={60 + Math.cos(a) * r1}
              y1={60 + Math.sin(a) * r1}
              x2={60 + Math.cos(a) * r2}
              y2={60 + Math.sin(a) * r2}
            />
          );
        })}
        {[
          [38, 38],
          [82, 38],
          [38, 82],
          [82, 82],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="3.2" />
            <path d={`M${x - 5} ${y - 6}a5 5 0 0 0 10 0`} />
          </g>
        ))}
      </svg>
    );
  }

  if (kind === 'workshop') {
    // Candlestick chart on a ruled ledger.
    const candles = [
      { x: 26, hi: 40, lo: 92, o: 78, c: 56, up: true },
      { x: 44, hi: 34, lo: 76, o: 52, c: 64, up: false },
      { x: 62, hi: 46, lo: 88, o: 72, c: 54, up: true },
      { x: 80, hi: 22, lo: 66, o: 56, c: 32, up: true },
      { x: 98, hi: 28, lo: 62, o: 34, c: 48, up: false },
    ];
    return (
      <svg {...common}>
        {[30, 50, 70, 90].map((y) => (
          <line key={y} x1="12" y1={y} x2="110" y2={y} opacity="0.25" />
        ))}
        <line x1="12" y1="104" x2="110" y2="104" />
        <line x1="12" y1="14" x2="12" y2="104" />
        {candles.map((k) => (
          <g key={k.x}>
            <line x1={k.x} y1={k.hi} x2={k.x} y2={k.lo} />
            <rect
              x={k.x - 5}
              y={Math.min(k.o, k.c)}
              width="10"
              height={Math.abs(k.o - k.c)}
              fill={k.up ? 'currentColor' : 'none'}
              fillOpacity={k.up ? 0.14 : 0}
            />
          </g>
        ))}
        <path d="M18 82 Q40 62 58 66 T96 30" strokeDasharray="2 3" />
      </svg>
    );
  }

  if (kind === 'speaker-session') {
    // Mauryan pillar capital: abacus with wheel, lotus bell, fluted shaft.
    return (
      <svg {...common}>
        <path d="M48 18c0-6 24-6 24 0v6H48Z" />
        <rect x="40" y="24" width="40" height="9" />
        <circle cx="60" cy="28.5" r="3" />
        <line x1="60" y1="25.5" x2="60" y2="31.5" opacity="0.6" />
        <line x1="57" y1="28.5" x2="63" y2="28.5" opacity="0.6" />
        <path d="M42 33c0 12 8 16 18 16s18-4 18-16" />
        {[46, 52, 60, 68, 74].map((x) => (
          <path key={x} d={`M${x} 34c0 6 ${60 - x > 0 ? 2 : -2} 10 ${(60 - x) * 0.4} 13`} opacity="0.5" />
        ))}
        <rect x="50" y="49" width="20" height="4" />
        <path d="M52 53v45M68 53v45" />
        <path d="M56 55v41M60 55v41M64 55v41" opacity="0.35" />
        <rect x="44" y="98" width="32" height="6" />
        <line x1="30" y1="108" x2="90" y2="108" />
      </svg>
    );
  }

  if (kind === 'case-study') {
    // Open account book with ruled entries, under a magnifier.
    return (
      <svg {...common}>
        <path d="M14 30c14-6 30-6 46 2v66c-16-8-32-8-46-2Z" />
        <path d="M106 30c-14-6-30-6-46 2v66c16-8 32-8 46-2Z" />
        {[44, 52, 60, 68, 76].map((y) => (
          <g key={y} opacity="0.45">
            <line x1="22" y1={y} x2="52" y2={y + 2} />
            <line x1="68" y1={y + 2} x2="90" y2={y} />
          </g>
        ))}
        <circle cx="84" cy="62" r="16" fill="var(--color-paper)" />
        <circle cx="84" cy="62" r="12" opacity="0.4" />
        <path d="M76 66l5-6 4 3 6-9" />
        <line x1="95.5" y1="73.5" x2="108" y2="86" strokeWidth="2.2" />
      </svg>
    );
  }

  // competition — 24-spoke chakra inside an engraved ring with ticks.
  return (
    <svg {...common}>
      <circle cx="60" cy="60" r="46" />
      <circle cx="60" cy="60" r="40" opacity="0.5" />
      <circle cx="60" cy="60" r="7" />
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return (
          <line
            key={`s${i}`}
            x1={60 + Math.cos(a) * 7}
            y1={60 + Math.sin(a) * 7}
            x2={60 + Math.cos(a) * 40}
            y2={60 + Math.sin(a) * 40}
            opacity="0.8"
          />
        );
      })}
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        const r2 = i % 4 === 0 ? 52 : 49;
        return (
          <line
            key={`t${i}`}
            x1={60 + Math.cos(a) * 46}
            y1={60 + Math.sin(a) * 46}
            x2={60 + Math.cos(a) * r2}
            y2={60 + Math.sin(a) * r2}
          />
        );
      })}
    </svg>
  );
}

/* ─── Section ─────────────────────────────────────────────────────────── */

function pickTimelyEvent(events: ComputedEvent[]): ComputedEvent | undefined {
  const live = events.find((e) => e.status === 'live');
  if (live) return live;
  const upcoming = events
    .filter((e) => e.status === 'upcoming')
    .sort((a, b) => (a.startDate ?? '').localeCompare(b.startDate ?? ''));
  if (upcoming.length) return upcoming.find((e) => e.featured) ?? upcoming[0];
  const past = events
    .filter((e) => e.status === 'past' && e.startDate)
    .sort((a, b) => (b.endDate ?? b.startDate ?? '').localeCompare(a.endDate ?? a.startDate ?? ''));
  return past[0];
}

export function FeaturedEvent({ event, home = false }: { event: AmartyaEvent; home?: boolean }) {
  const Heading = home ? 'h3' : 'h2';
  const path = '/events/' + event.slug;
  const status = getEventStatus(event);
  return (
    <article className="grid items-center gap-7 border-y border-line py-8 md:grid-cols-12 md:gap-10 md:py-10">
      <div className="min-w-0 md:col-span-7">
        {event.banner ? (
          <EventImageFrame
            banner={event.banner}
            href={path}
            sizes="(min-width: 768px) 58vw, 100vw"
            eager={!home}
          />
        ) : (
          <div className="tex-ledger flex aspect-[16/9] items-center justify-center border border-line text-green">
            <FormatGlyph kind={event.kind} className="w-[34%]" />
          </div>
        )}
      </div>
      <div className="min-w-0 md:col-span-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-green">
          <span className="inline-flex items-center gap-2 font-medium">
            <span aria-hidden="true">✦</span>
            {event.featured ? 'Featured ' + kindLabels[event.kind].toLowerCase() : kindLabels[event.kind]}
          </span>
          <StatusMark status={status} />
        </div>
        <Heading className="t-display mt-5 text-[clamp(38px,4.5vw,76px)] text-ink [overflow-wrap:anywhere]">
          <Link to={path} className="hover:text-green">{event.title}</Link>
        </Heading>
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm text-green">
          {event.startDate && <span>{formatDateRange(event.startDate, event.endDate)}</span>}
          {event.mode && <span>{modeLabels[event.mode]}</span>}
        </div>
        <p className="t-body mt-5 max-w-[50ch] text-graphite">{event.summary}</p>
        <EventActions event={event} />
      </div>
    </article>
  );
}

export function EventsSection() {
  const { events } = useCatalog();
  const timely = pickTimelyEvent(events.map((e) => ({ ...e, status: getEventStatus(e) })));
  const featured = events.find((event) => event.featured && event.banner) ?? timely;

  return (
    <section
      id="events"
      aria-labelledby="events-heading"
      className="relative px-[var(--gutter)] py-[clamp(56px,7vw,112px)]"
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-y-10 md:grid-cols-12 md:gap-x-10">
        <div className="md:col-span-8">
          <MaskLines
            id="events-heading"
            lines={[
              'Where ideas',
              <>
                meet the <em className="text-green">market</em>
              </>,
            ]}
            className="t-display text-[clamp(40px,6vw,96px)] text-ink"
          />
        </div>
        <div className="flex flex-col justify-end md:col-span-4" data-reveal-group>
          <p data-reveal className="t-body max-w-[34rem] text-graphite">
            Explore our bootcamp materials, revisit guest sessions and find out what’s coming up.
          </p>
        </div>
      </div>

      {/* ── Featured edition ───────────────────────────────────── */}
      <div className="mt-[clamp(36px,5vw,72px)]">
        {featured ? (
          <>
            <FeaturedEvent event={featured} home />
            {timely && timely.slug !== featured.slug && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-5">
                <span className="text-sm text-graphite">
                  {timely.status === 'past' ? 'Latest event' : timely.status === 'live' ? 'Live now' : 'Up next'}
                  {timely.startDate && ' · ' + formatDateRange(timely.startDate, timely.endDate)}
                </span>
                <TextCta to={'/events/' + timely.slug} className="text-green">{timely.title}</TextCta>
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 items-center gap-8 pt-10 md:grid-cols-12" data-reveal-group>
            <FormatGlyph kind="bootcamp" className="w-24 text-green md:col-span-2" />
            <div className="md:col-span-7">
              <p data-reveal className="t-display text-[clamp(28px,3.2vw,48px)] text-ink">
                No events scheduled yet.
              </p>
              <p data-reveal className="t-body mt-4 max-w-[34rem] text-graphite">
                Visit the archive for past events and recordings.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Formats index ──────────────────────────────────────── */}
      <div className="mt-[clamp(44px,6vw,86px)]">
        <div className="flex items-end justify-between gap-6">
          <h3 className="font-display text-[clamp(22px,2vw,28px)] font-light italic text-ink">
            What we run
          </h3>
        </div>

        <ul className="mt-6 border-b border-line">
          {FORMATS.map((f) => (
            <li key={f.kind} className="group border-t border-line">
              <div className="grid grid-cols-1 items-center gap-x-6 py-6 sm:grid-cols-[1fr_auto] md:py-8">
                <div className="min-w-0">
                  {/* hover: slide right, turn green, underline draws in — CSS only, no re-render */}
                  <h3 className="t-display text-[clamp(28px,3.4vw,48px)] text-ink transition-[translate,color] duration-500 ease-[var(--ease-editorial)] group-hover:translate-x-3 group-hover:text-green motion-reduce:transition-none">
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-[var(--ease-editorial)] group-hover:bg-[length:100%_1px]">
                      {f.title}
                    </span>
                  </h3>
                  <p className="t-body mt-2 max-w-[34rem] text-graphite">{f.body}</p>
                </div>
                <div className="mt-3 flex items-center gap-5 sm:mt-0 sm:justify-end">
                  <span className="text-[13px] text-mute">{f.meta}</span>
                  <span
                    aria-hidden="true"
                    className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full border border-line opacity-0 transition-[opacity,border-color] duration-500 ease-[var(--ease-editorial)] group-hover:border-green/40 group-hover:opacity-100 md:flex"
                  >
                    <FormatGlyph kind={f.kind} className="h-9 w-9 text-green" />
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex justify-end md:mt-16">
          <TextCta to="/events">Explore all events</TextCta>
        </div>
      </div>
    </section>
  );
}
