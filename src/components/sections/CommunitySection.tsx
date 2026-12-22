import { useEffect, useRef } from 'react';
import { Disc, Marquee, MaskLines, TextCta } from '@/components/fx/primitives';
import { highlights } from '@/content/community';
import { createScrollScope } from '@/lib/animations';
import { CITY, INDIA_DOTS } from '@/content/indiaMap';
import { useContacts } from '@/lib/content';

/* ─────────────────────────────────────────────────────────────────────
   (07) Community — the people behind the ledger. Light, editorial, human.
   The map is deliberately abstract: a dotted field loosely shaped like the
   subcontinent (no drawn boundary) so it reads as "nationwide", not as a
   political map.
   ───────────────────────────────────────────────────────────────────── */

const LEVELS = [
  { name: 'Foundation', note: 'First steps into the programme' },
  { name: 'Diploma', note: 'Programming & data science' },
  { name: 'BSc', note: 'Degree-level depth' },
  { name: 'BS', note: 'Advanced electives & projects' },
] as const;

/** Hairline grid: 2×2 on mobile, 1×4 from sm. */
const LEVEL_CELL = ['', 'border-l pl-4', 'border-t sm:border-t-0 sm:border-l sm:pl-4', 'border-t border-l pl-4 sm:border-t-0'];

const INTERESTS = [
  'Equity research',
  'Monetary policy',
  'Indian economic history',
  'Quant & data',
  'Behavioural finance',
  'Valuation',
  'Public finance',
  'Derivatives',
  'Fintech & UPI',
  'Macroeconomics',
];

/* ─────────────── Dotted map of India ───────────────
   Dots are traced from the owner's reference map (src/content/indiaMap.ts).
   Member points sit on real cities, snapped onto the nearest dot. */

// Build the SVG from the coordinates already used for arc placement.
const dotPath = INDIA_DOTS.map(([x, y]) => `M${x} ${y}h0`).join('');
const HUB = CITY.Chennai;
const MEMBERS: [number, number][] = [
  'Delhi', 'Mumbai', 'Kolkata', 'Bengaluru', 'Hyderabad', 'Guwahati', 'Ahmedabad',
  'Lucknow', 'Patna', 'Bhopal', 'Jaipur', 'Kochi', 'Bhubaneswar', 'Srinagar',
].map((name) => CITY[name]);

/** True when a point lies over the dotted land (within one dot spacing). */
const onLand = (x: number, y: number) => INDIA_DOTS.some(([dx, dy]) => Math.abs(dx - x) < 5 && Math.abs(dy - y) < 5);

/** Curve from campus to a member city, bending whichever way stays over land. */
function arc([x, y]: [number, number]) {
  const [hx, hy] = HUB;
  const mx = (hx + x) / 2;
  const my = (hy + y) / 2;
  const dx = x - hx;
  const dy = y - hy;
  const k = 0.16;
  const a: [number, number] = [mx - dy * k, my + dx * k];
  const b: [number, number] = [mx + dy * k, my - dx * k];
  const [cx, cy] = onLand(...a) ? a : onLand(...b) ? b : [mx, my];
  return `M${hx},${hy} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x},${y}`;
}

function CommunityMap() {
  const [hx, hy] = HUB;
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" aria-hidden="true" focusable="false">
      <path d={dotPath} stroke="currentColor" strokeWidth={3.6} strokeLinecap="round" className="text-ink/25" />
      <g className="text-green" stroke="currentColor" strokeWidth={1.1}>
        {MEMBERS.map((p, i) => (
          <path key={i} d={arc(p)} pathLength={1} strokeDasharray="1" data-community-arc opacity={0.6} />
        ))}
      </g>
      <g className="text-ink">
        {MEMBERS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3.2} fill="currentColor" />
        ))}
      </g>
      <g transform={`translate(${hx} ${hy})`} className="text-green">
        <circle r={11} stroke="currentColor" strokeWidth={1} data-community-pulse />
        <circle r={5} fill="currentColor" />
      </g>
    </svg>
  );
}

function CoinMark() {
  return (
    <svg viewBox="0 0 40 40" className="mx-[0.5em] h-[0.42em] w-[0.42em] shrink-0 text-green" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx={20} cy={20} r={18} strokeWidth={1.25} />
      <circle cx={20} cy={20} r={12} strokeWidth={1} />
      <circle cx={20} cy={20} r={2.5} fill="currentColor" stroke="none" />
    </svg>
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

export function CommunitySection() {
  const contacts = useContacts();
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return createScrollScope(root, ({ gsap }) => {
      const map = root.querySelector<HTMLElement>('[data-community-map]');
      const arcs = root.querySelectorAll('[data-community-arc]');
      if (!map) return;
      if (arcs.length) {
        gsap.fromTo(
          arcs,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            stagger: 0.08,
            scrollTrigger: { trigger: map, start: 'top 80%', end: 'center 45%', scrub: 0.6 },
          },
        );
      }
      gsap.to(root.querySelectorAll('[data-community-pulse]'), {
        scale: 1.6,
        opacity: 0,
        transformOrigin: '50% 50%',
        duration: 2.4,
        ease: 'sine.out',
        repeat: -1,
        stagger: { each: 0.35, from: 'random' },
      });
    });
  }, []);

  return (
    <section
      ref={rootRef}
      id="community"
      aria-labelledby="community-title"
      className="relative px-[var(--gutter)] py-[clamp(56px,7vw,104px)]"
    >
      {/* ── Intro + map ── */}
      <div className="grid gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <MaskLines
            id="community-title"
            lines={[
              'A society of',
              <>
                <em className="text-green">curious</em> minds
              </>,
            ]}
            className="t-display text-[clamp(40px,6vw,96px)]"
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 sm:gap-10" data-reveal-group>
            <p data-reveal className="t-body max-w-[34rem] text-graphite">
              Our members study in cities and small towns across India. Online workshops and study groups connect students from different houses and stages of the BS Degree.
            </p>
            <p data-reveal className="t-body max-w-[34rem] text-graphite">
              What happens to household spending when oil prices change? We take questions like this to our peers, compare evidence and publish what we learn.
            </p>
          </div>

          {/* Levels */}
          <div className="mt-14">
            <p data-reveal="fade" className="text-[14px] text-mute">
              Open to every level
            </p>
            <div data-reveal="rule" className="mt-4 h-px w-full bg-line" />
            <ol className="grid grid-cols-2 sm:grid-cols-4" data-reveal-group>
              {LEVELS.map((l, i) => (
                <li
                  key={l.name}
                  data-reveal
                  className={`border-line py-5 pr-4 ${LEVEL_CELL[i]}`}
                >
                  <span className="t-label text-green">{pad(i + 1)}</span>
                  <span className="t-display mt-2 block text-[clamp(20px,3vw,34px)]">{l.name}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-mute">{l.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="relative flex items-center justify-center lg:col-span-5" data-community-map>
          <div className="relative w-[min(84vw,500px)]" data-reveal="scale" data-brush-exclude="circle">
            <Disc tone="light" className="w-full bg-white">
              <div className="absolute inset-[9%]">
                <CommunityMap />
              </div>
            </Disc>
            <ul className="absolute -bottom-12 left-0 right-0 flex justify-center gap-6 text-[13px] text-mute">
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-green" />
                IIT Madras, Chennai
              </li>
              <li className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ink" />
                Members across India
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* ── Interests marquee ── */}
      <div className="-mx-[var(--gutter)] mt-[clamp(80px,7vw,112px)] border-y border-line py-6 sm:py-8">
        <p className="sr-only">Interest areas: {INTERESTS.join(', ')}.</p>
        <div aria-hidden="true">
          <Marquee speed={55}>
            {INTERESTS.map((t) => (
              <span
                key={t}
                className="t-display flex items-center whitespace-nowrap text-[clamp(44px,7vw,112px)] italic leading-[1.1]"
              >
                {t}
                <CoinMark />
              </span>
            ))}
          </Marquee>
        </div>
      </div>

      <div className="mt-14 grid items-start gap-9 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h3 className="t-display text-[clamp(34px,4vw,68px)]">
            From our <em className="text-green">community</em>
          </h3>
          <nav aria-label="Social media" className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 text-green">
            <TextCta to={contacts.instagramUrl} className="min-h-11">Instagram</TextCta>
            <TextCta to={contacts.linkedinUrl} className="min-h-11">LinkedIn</TextCta>
          </nav>
        </div>
        <ul className="lg:col-span-7">
          {highlights.map((item) => (
            <li key={item.url} className="border-t border-line last:border-b">
              <a href={item.url} target="_blank" rel="noopener noreferrer"
                className="group flex items-center justify-between gap-6 py-5 hover:text-green">
                <span>
                  <span className="t-label mb-2 block text-mute">{item.kind}</span>
                  <span className="font-display text-[clamp(20px,2vw,32px)] font-light leading-tight">{item.title}</span>
                  <span className="sr-only"> on Instagram (opens in a new tab)</span>
                </span>
                <span aria-hidden="true" className="text-xl text-green transition-transform group-hover:translate-x-1">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
