import { Link } from 'react-router';
import { ArrowRight, Calendar, Globe } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FinanceMark, type FinanceMarkKind } from '@/components/ui/FinanceMark';
import { StatusBadge, KindBadge } from '@/components/ui/Badge';
import { JoinSection } from '@/components/join/JoinSection';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import { getEventStatus, formatDateRange } from '@/lib/dates';
import { smoothScrollTo } from '@/lib/animations';
import { useCatalog } from '@/lib/useCatalog';

const pillars = [
  {
    mark: 'ledger' as const,
    title: 'Research & analysis',
    desc: 'Thesis-level company and sector reviews, and data-driven notes on markets and economic themes.',
  },
  {
    mark: 'sparkline' as const,
    title: 'Learning & skill building',
    desc: 'Bootcamps and peer-led sessions covering valuation, analytics and financial reasoning.',
  },
  {
    mark: 'curve' as const,
    title: 'Events & competitions',
    desc: 'Case competitions, speaker sessions and challenges that put the theory under real stakes.',
  },
  {
    mark: 'candles' as const,
    title: 'Community & collaboration',
    desc: 'A network across the BS Degree to think out loud with, whatever your starting point.',
  },
];

export default function HomePage() {
  const { events: eventsData } = useCatalog();
  const computed = eventsData.map((e) => ({ ...e, status: getEventStatus(e) }));
  const upcoming = computed.filter(
    (e) => e.status === 'upcoming' || e.status === 'live'
  );
  const past = computed.filter((e) => e.status === 'past');
  const nextEvent = upcoming[0];
  const recentPast = past[0];

  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.name,
    url: siteConfig.url,
    logo: `${siteConfig.url}/favicon.svg`,
    sameAs: [siteConfig.contacts.instagramUrl],
  };

  return (
    <>
      <SEO
        title="Amartya Finance Society | IITM BS"
        description="Official finance society of IITM BS. Markets, research, events, and community built with institutional focus."
        canonicalPath="/"
        jsonLd={organizationJsonLd}
      />

      {/* ───────── HERO ───────── */}
      <section
        className="relative w-screen ml-[calc(50%-50vw)] overflow-hidden"
        style={{ background: 'var(--bg-sky)' }}
      >
        <Container>
          <div className="relative pt-16 pb-24 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-36">
            {/* Floating tilted cards — the signature */}
            <div
              className="pointer-events-none absolute inset-0 z-0 hidden lg:block"
              aria-hidden="true"
            >
              <FloatCard
                className="left-0 top-[2rem] -rotate-[7deg]"
                delay="0.5"
                title="Corporate Finance"
                meta="Capital structure · M&A"
                mark="ledger"
              />
              <FloatCard
                className="right-0 top-[1.5rem] rotate-[6deg]"
                delay="0.62"
                title="Equity Research"
                meta="Sector deep dives"
                mark="candles"
              />
              <FloatCard
                className="left-[0.5rem] top-1/2 -translate-y-1/2 rotate-[3deg]"
                delay="0.74"
                title="Investment Banking"
                meta="Deal structuring"
                mark="curve"
              />
              <FloatCard
                className="right-[0.5rem] top-1/2 -translate-y-1/2 -rotate-[4deg]"
                delay="0.86"
                title="Fixed Income"
                meta="Bonds · credit markets"
                mark="sparkline"
              />
              <FloatCard
                className="left-[2rem] bottom-[1.5rem] -rotate-[4deg]"
                delay="0.98"
                title="Derivatives"
                meta="Options · futures"
                mark="candles"
              />
              <FloatCard
                className="right-[1.5rem] bottom-[2rem] rotate-[5deg]"
                delay="1.1"
                title="Wealth Management"
                meta="Personal portfolios"
                mark="curve"
              />
            </div>

            {/* Centred hero column — sits above the floating cards */}
            <div className="relative z-10 mx-auto max-w-[40rem] text-center">
              <h1
                className="font-display font-normal text-default leading-[1.0] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2.25rem, 4.6vw, 3.75rem)' }}
                data-reveal
                data-reveal-delay="0.05"
              >
                From curiosity to value
              </h1>

              <p
                className="mx-auto mt-5 max-w-[32rem] text-[16px] sm:text-[18px] leading-[1.5] text-muted"
                data-reveal
                data-reveal-delay="0.28"
              >
                Amartya is the student-led finance society of the IIT&nbsp;Madras
                BS&nbsp;Degree — market literacy, research and real-world skills,
                built together.
              </p>

              <div
                className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
                data-reveal
                data-reveal-delay="0.4"
              >
                <Button
                  size="lg"
                  onClick={() => smoothScrollTo('#join')}
                  className="w-full sm:w-auto"
                >
                  Join the society
                </Button>
                <Button
                  to="/events"
                  variant="secondary"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  Explore events
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ───────── ABOUT ───────── */}
      <Container as="section">
        <div className="py-24 md:py-32" data-reveal-group>
          <div className="max-w-[52rem]">
            <h2
              className="font-display font-normal text-default leading-[1.1] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(1.625rem, 2.9vw, 2.375rem)' }}
              data-reveal
            >
              A place to think about markets out loud.
            </h2>
            <p
              className="mt-7 text-[17px] sm:text-[19px] leading-[1.6] text-muted"
              data-reveal
            >
              {siteConfig.about.body}
            </p>
            <p className="mt-5 text-[17px] leading-[1.6] text-muted" data-reveal>
              {siteConfig.about.mission}
            </p>
          </div>
        </div>
      </Container>

      {/* ───────── WHAT WE DO ───────── */}
      <section className="relative w-screen ml-[calc(50%-50vw)]">
        <Container>
          <div className="py-24 md:py-28" data-reveal-group>
            <h2
              className="font-display font-normal text-default leading-[1.1] tracking-[-0.02em] max-w-[22ch]"
              style={{ fontSize: 'clamp(1.625rem, 2.9vw, 2.375rem)' }}
              data-reveal
            >
              What we do
            </h2>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
              {pillars.map((p) => (
                <Card
                  key={p.title}
                  className="p-7 sm:p-8 flex gap-5 items-start"
                  interactive
                  data-reveal
                >
                  <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl">
                    <FinanceMark kind={p.mark} className="h-full w-full" />
                  </span>
                  <span className="min-w-0">
                    <h3 className="font-display text-[1.375rem] text-default leading-snug">
                      {p.title}
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
                      {p.desc}
                    </p>
                  </span>
                </Card>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ───────── WHAT'S HAPPENING ───────── */}
      <Container as="section">
        <div className="py-24 md:py-32" data-reveal-group>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              className="font-display font-normal text-default leading-[1.1] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(1.625rem, 2.9vw, 2.375rem)' }}
              data-reveal
            >
              What&rsquo;s happening
            </h2>
            <Link
              to="/events"
              className="group inline-flex items-center gap-1.5 text-[15px] font-medium text-link hover:text-teal-500"
              data-reveal
            >
              All events
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Lead */}
            <Card
              tone="float"
              className="lg:col-span-3 overflow-hidden flex flex-col"
              data-reveal
            >
              {nextEvent ? (
                <div className="p-8 sm:p-10 flex flex-col h-full">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={nextEvent.status} />
                    <KindBadge kind={nextEvent.kind} />
                  </div>
                  <h3 className="font-display text-[1.75rem] sm:text-[2rem] text-default leading-tight mt-5">
                    {nextEvent.title}
                  </h3>
                  <p className="mt-3 flex items-center gap-2 text-[14px] text-muted">
                    <Calendar className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    {formatDateRange(nextEvent.startDate, nextEvent.endDate)}
                  </p>
                  <p className="mt-4 text-[16px] leading-relaxed text-muted max-w-[46ch]">
                    {nextEvent.summary}
                  </p>
                  <div className="mt-8 pt-2">
                    <Button to="/events" size="md">
                      View details
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-8 sm:p-10 flex flex-col h-full">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hairline bg-mist px-3 py-1 text-[13px] font-medium text-muted">
                    Next up
                  </span>
                  <h3 className="font-display text-[1.75rem] sm:text-[2.125rem] text-default leading-tight mt-5 max-w-[20ch]">
                    The next season is being planned.
                  </h3>
                  <p className="mt-4 text-[16px] leading-relaxed text-muted max-w-[46ch]">
                    Market sessions, valuation workshops and guest lectures are in
                    the works. Join the society and you&rsquo;ll hear first.
                  </p>
                  <div className="mt-8 pt-2">
                    <Button size="md" onClick={() => smoothScrollTo('#join')}>
                      Join the society
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            {/* Most recent */}
            {recentPast && (
              <Card
                tone="paper"
                className="lg:col-span-2 overflow-hidden flex flex-col"
                interactive
                data-reveal
              >
                {recentPast.banner && (
                  <div className="aspect-[16/10] overflow-hidden bg-mist">
                    <img
                      src={recentPast.banner.src}
                      alt={recentPast.banner.alt}
                      width={recentPast.banner.width}
                      height={recentPast.banner.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status="past" />
                    <KindBadge kind={recentPast.kind} />
                  </div>
                  <h3 className="font-display text-xl text-default leading-snug mt-4">
                    {recentPast.title}
                  </h3>
                  <p className="mt-2 flex items-center gap-2 text-[13px] text-muted">
                    <Globe className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                    {formatDateRange(recentPast.startDate, recentPast.endDate)}
                  </p>
                  <div className="mt-auto pt-6">
                    <Link
                      to="/events"
                      className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-link hover:text-teal-500"
                    >
                      View in archive
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </Container>

      {/* ───────── JOIN ───────── */}
      <div className="relative w-screen ml-[calc(50%-50vw)]">
        <JoinSection />
      </div>
    </>
  );
}

/** Small tilted card that floats around the hero. Decorative. */
function FloatCard({
  className,
  title,
  meta,
  mark,
  delay,
}: {
  className: string;
  title: string;
  meta: string;
  mark: FinanceMarkKind;
  delay: string;
}) {
  return (
    <div
      className={`absolute w-[11.5rem] xl:w-[13rem] rounded-2xl border border-hairline bg-paper/95 p-3 xl:p-3.5 shadow-[0_10px_30px_-12px_rgb(11_46_51_/_0.22)] backdrop-blur-sm ${className}`}
      data-reveal="scale"
      data-reveal-delay={delay}
    >
      <div className="flex items-center gap-2.5">
        <span className="h-8 w-8 shrink-0 overflow-hidden rounded-lg">
          <FinanceMark kind={mark} className="h-full w-full" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold text-default">
            {title}
          </span>
          <span className="block truncate text-[11px] text-muted">{meta}</span>
        </span>
      </div>
    </div>
  );
}
