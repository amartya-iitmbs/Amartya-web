import { useEffect, useRef } from 'react';
import { Disc, Marquee, MaskLines, PillButton, TextCta } from '@/components/fx/primitives';
import { siteConfig } from '@/config/site';
import { statsData } from '@/content/stats';
import { createScrollScope, smoothScrollTo } from '@/lib/animations';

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

/* ─────────────── Dotted map of India (abstract, no drawn border) ───────────────
   Outline points are rough longitude/latitude pairs projected into a 400×400
   box; only grid dots that fall inside are drawn, so it reads as a texture of
   "everywhere", never as a political line. */

const project = (lon: number, lat: number): [number, number] => [
  Number((30 + ((lon - 68) / 29) * 340).toFixed(1)),
  Number((20 + ((37 - lat) / 29) * 360).toFixed(1)),
];

const MAINLAND = (
  [
    [74.5, 37], [77.8, 35.5], [79.5, 32.5], [81, 30.2], [84, 28.4], [88, 27.9], [88.2, 26.5],
    [88.8, 21.8], [87, 21.5], [86.5, 20], [85, 19.3], [84, 18.2], [82.3, 16.6], [81, 15.7],
    [80.3, 15], [80.2, 13.5], [79.8, 11.6], [79.3, 10.3], [78.2, 8.9], [77.5, 8.1], [76.6, 8.9],
    [76.2, 10.2], [75.3, 12.3], [74.6, 14], [73.8, 15.6], [73, 17.5], [72.8, 19.2], [72.7, 20.6],
    [72.6, 21.3], [72.2, 21.8], [70.3, 20.8], [69, 22.3], [68.5, 23.6], [70.5, 24.5], [71, 25.8],
    [70, 27], [72, 28.6], [73.4, 29.9], [74.5, 31], [74.6, 32.5], [73.8, 34.5],
  ] as [number, number][]
).map(([lon, lat]) => project(lon, lat));

const NORTHEAST = (
  [
    [89.8, 26.8], [92, 27.8], [95.5, 29], [97, 27.6], [96, 25.6], [94.5, 24], [93.3, 22.2],
    [92.4, 23.5], [91.6, 24.1], [90, 25.4],
  ] as [number, number][]
).map(([lon, lat]) => project(lon, lat));

function inPoly(poly: [number, number][], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const onLand = (x: number, y: number) => inPoly(MAINLAND, x, y) || inPoly(NORTHEAST, x, y);

const DOT_PATH = (() => {
  const step = 8;
  let d = '';
  for (let y = 12; y < 396; y += step) {
    const offset = (Math.round(y / step) % 2) * (step / 2);
    for (let x = 12 + offset; x < 396; x += step) {
      if (onLand(x, y)) d += `M${x} ${y}h0`;
    }
  }
  return d;
})();

/** IIT Madras, Chennai — the campus. Members are drawn at real cities. */
const HUB = project(80.27, 13.08);
const MEMBERS: [number, number][] = [
  project(77.2, 28.6), // Delhi
  project(72.9, 19.1), // Mumbai
  project(88.4, 22.6), // Kolkata
  project(77.6, 13.0), // Bengaluru
  project(78.5, 17.4), // Hyderabad
  project(91.7, 26.1), // Guwahati
  project(72.6, 23.0), // Ahmedabad
  project(80.9, 26.8), // Lucknow
  project(85.1, 25.6), // Patna
  project(77.4, 23.3), // Bhopal
  project(75.8, 26.9), // Jaipur
  project(76.3, 10.0), // Kochi
  project(85.8, 20.3), // Bhubaneswar
];

/** Curve from campus to a member city, bending whichever way stays over land. */
function arc([x, y]: [number, number]) {
  const [hx, hy] = HUB;
  const mx = (hx + x) / 2;
  const my = (hy + y) / 2;
  const dx = x - hx;
  const dy = y - hy;
  const k = 0.18;
  const a: [number, number] = [mx - dy * k, my + dx * k];
  const b: [number, number] = [mx + dy * k, my - dx * k];
  const [cx, cy] = onLand(...a) ? a : onLand(...b) ? b : [mx, my];
  return `M${hx},${hy} Q${cx},${cy} ${x},${y}`;
}

function CommunityMap() {
  const [hx, hy] = HUB;
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" fill="none" aria-hidden="true" focusable="false">
      <path d={DOT_PATH} stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="text-ink/30" />
      <g className="text-green" stroke="currentColor" strokeWidth={1}>
        {MEMBERS.map((p, i) => (
          <path key={i} d={arc(p)} pathLength={1} strokeDasharray="1" data-community-arc opacity={0.55} />
        ))}
      </g>
      <g className="text-ink">
        {MEMBERS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={2.8} fill="currentColor" />
        ))}
      </g>
      <g transform={`translate(${hx} ${hy})`} className="text-green">
        <circle r={11} stroke="currentColor" strokeWidth={1} data-community-pulse />
        <circle r={4.5} fill="currentColor" />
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
      className="relative px-[var(--gutter)] py-[clamp(96px,14vw,200px)]"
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
              Amartya is run by and for students of the IIT Madras BS Degree — learners at every level of the
              programme, across the student houses, logging in from cities and small towns right across India.
            </p>
            <p data-reveal className="t-body max-w-[34rem] text-graphite">
              The programme is remote, so the society is too. What holds it together is a shared habit: reading
              the market closely, arguing in good faith, and writing down what we learn.
            </p>
          </div>

          {/* Levels */}
          <div className="mt-14">
            <p data-reveal="fade" className="text-[14px] text-mute">
              Members across every level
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
                  <span className="t-display mt-2 block text-[clamp(26px,2.4vw,36px)]">{l.name}</span>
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
      <div className="-mx-[var(--gutter)] mt-[clamp(96px,12vw,170px)] border-y border-line py-6 sm:py-8">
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

      {/* ── Stats: shown only once verified ── */}
      {statsData.verified && (
        <dl className="mt-16 grid grid-cols-2 border-t border-line md:grid-cols-4" data-reveal-group>
          {statsData.items.map((s) => (
            <div key={s.id} data-reveal className="py-6 pr-4">
              <dt className="t-label text-mute">{s.label}</dt>
              <dd className="t-display mt-2 text-[clamp(36px,4vw,60px)]">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {/* ── CTA ── */}
      <div className="mt-[clamp(80px,10vw,150px)] grid gap-10 border-t border-line pt-12 lg:grid-cols-12 lg:items-end lg:gap-8">
        <MaskLines
          as="p"
          lines={[
            <>
              Pull up a <em className="text-green">chair</em>.
            </>,
          ]}
          className="t-display text-[clamp(40px,6vw,96px)] lg:col-span-7"
        />
        <div className="lg:col-span-5" data-reveal>
          <p className="t-body max-w-[30rem] text-graphite">
            Membership is open to every IITM BS student — curiosity is the only prerequisite. A growing community
            that meets online.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-5">
            <PillButton tone="ink" onClick={() => smoothScrollTo('#join')}>
              Join the society
            </PillButton>
            <TextCta to={siteConfig.contacts.instagramUrl}>
              Follow {siteConfig.contacts.instagramHandle}
            </TextCta>
          </div>
        </div>
      </div>
    </section>
  );
}
