import { useEffect, useRef } from 'react';
import { Disc, Marquee, MaskLines } from '@/components/fx/primitives';
import { createScrollScope } from '@/lib/animations';
import { CITY, INDIA_DOTS } from '@/content/indiaMap';

/* ─────────────────────────────────────────────────────────────────────
   (07) Community — the people behind the ledger. Light, editorial, human.
   The map is deliberately abstract: a dotted field loosely shaped like the
   subcontinent (no drawn boundary) so it reads as "nationwide", not as a
   political map.
   ───────────────────────────────────────────────────────────────────── */

const LEVELS = [
  { name: 'Foundation', note: 'First steps into the programme' },
  { name: 'Diploma', note: 'Programming and data science' },
  { name: 'BSc', note: 'Degree-level depth' },
  { name: 'BS', note: 'Advanced electives and projects' },
] as const;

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

export function CommunitySection() {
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
      className="relative px-[var(--gutter)] pt-[clamp(56px,7vw,104px)]"
    >
      {/* ── Intro + map ── */}
      <div className="grid gap-16 lg:grid-cols-12 lg:items-center lg:gap-8">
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
          <div className="mt-8 space-y-5" data-reveal-group>
            <p data-reveal className="t-body max-w-[40rem] text-graphite">
              Our members study in cities and small towns across India. Online workshops and study groups connect students from different houses and stages of the BS Degree.
            </p>
            <p data-reveal className="t-body max-w-[40rem] text-graphite">
              What happens to household spending when oil prices change? We take questions like this to our peers, compare evidence and publish what we learn.
            </p>
          </div>

          {/* Levels, one per line so every name has room */}
          <div className="mt-[clamp(36px,4vw,60px)] max-w-[44rem]">
            <h3 data-reveal="fade" className="font-display text-[clamp(22px,2vw,28px)] font-light text-ink">
              Open to every level
            </h3>
            <ol className="mt-4 border-t border-line" data-reveal-group>
              {LEVELS.map((l) => (
                <li
                  key={l.name}
                  data-reveal
                  className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-baseline gap-x-5 border-b border-line py-3.5"
                >
                  <span className="font-display text-[clamp(21px,1.8vw,27px)] font-light leading-[1.2] tracking-[-0.02em] text-ink">{l.name}</span>
                  <span className="text-[15px] leading-snug text-graphite">{l.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="relative flex items-center justify-center lg:col-span-5" data-community-map>
          <div className="relative w-[min(84vw,500px)]" data-reveal="scale" data-brush-exclude="circle">
            <Disc tone="light" className="w-full bg-paper">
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
      <div className="-mx-[var(--gutter)] mt-[clamp(80px,7vw,112px)] border-y border-line py-3 sm:py-4">
        <p className="sr-only">Interest areas: {INTERESTS.join(', ')}.</p>
        <div aria-hidden="true">
          <Marquee speed={55}>
            {INTERESTS.map((t) => (
              <span
                key={t}
                className="t-display flex items-center whitespace-nowrap text-[clamp(44px,7vw,112px)] italic leading-[1.3]"
              >
                {t}
                <CoinMark />
              </span>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}
