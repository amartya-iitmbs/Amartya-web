import { useEffect, useRef } from 'react';
import { Disc, Marquee, MaskLines } from '@/components/fx/primitives';
import { prefersReducedMotion } from '@/lib/animations';
import { sineOut } from '@/lib/motion';
import { CITY } from '@/content/indiaMap';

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

const HUB = CITY.Chennai;
const MEMBERS: [number, number][] = [
  'Delhi', 'Mumbai', 'Kolkata', 'Bengaluru', 'Hyderabad', 'Guwahati', 'Ahmedabad',
  'Lucknow', 'Patna', 'Bhopal', 'Jaipur', 'Kochi', 'Bhubaneswar', 'Srinagar',
].map((name) => CITY[name]);

// Reverse the bend for the eastern routes. These are the three arcs
// whose normal control point fell outside the original dotted landmass.
const reverseBend = new Set([CITY.Kolkata, CITY.Guwahati, CITY.Bhubaneswar]);
function arc(point: [number, number]) {
  const [x, y] = point;
  const [hx, hy] = HUB;
  const k = reverseBend.has(point) ? -0.16 : 0.16;
  const cx = (hx + x) / 2 - (y - hy) * k;
  const cy = (hy + y) / 2 + (x - hx) * k;
  return `M${hx},${hy} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x},${y}`;
}

function CommunityMap() {
  const [hx, hy] = HUB;
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" aria-hidden="true" focusable="false">
      <use href="/assets/images/india-dots.svg#dots" stroke="currentColor" strokeWidth={3.6} strokeLinecap="round" className="text-ink/25" />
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
    if (!root || prefersReducedMotion()) return;
    const map = root.querySelector<HTMLElement>('[data-community-map]');
    if (!map) return;
    const arcs = map.querySelectorAll<SVGPathElement>('[data-community-arc]');
    const hub = map.querySelector<SVGCircleElement>('[data-community-pulse]');
    if (hub) {
      hub.style.transformBox = 'fill-box';
      hub.style.transformOrigin = 'center';
    }
    const pulse = hub?.animate?.([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }],
      { duration: 2400, easing: sineOut, iterations: Infinity });

    // The arcs start at 80% of the viewport and finish when the map's
    // centre reaches 45%. Keep the original stagger and 600 ms catch-up.
    const progress = () => {
      const { top, height } = map.getBoundingClientRect();
      const t = (innerHeight * 0.8 - top) / (height / 2 + innerHeight * 0.35);
      return Math.min(1, Math.max(0, t));
    };
    const draw = (t: number) => {
      const time = t * (500 + 80 * (arcs.length - 1));
      arcs.forEach((arc, i) => {
        arc.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, (time - 80 * i) / 500)));
      });
    };
    let current = progress();
    let target = current;
    let frame = 0;
    let last = 0;
    draw(current);
    const step = (now: number) => {
      current += (target - current) * (1 - 2 ** (-Math.max(0, now - last) / 60));
      last = now;
      if (Math.abs(current - target) < 0.001) current = target;
      draw(current);
      frame = current === target ? 0 : requestAnimationFrame(step);
    };
    const update = () => {
      target = progress();
      if (!frame && current !== target) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      cancelAnimationFrame(frame);
      pulse?.cancel();
    };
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
