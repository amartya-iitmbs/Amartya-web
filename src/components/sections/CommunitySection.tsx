import { useEffect, useRef } from 'react';
import { Disc, Marquee, MaskLines, PillButton, TextCta } from '@/components/fx/primitives';
import { statsData } from '@/content/stats';
import { createScrollScope, smoothScrollTo } from '@/lib/animations';
import { CITY, INDIA_DOTS, INDIA_DOT_PATH } from '@/content/indiaMap';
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
      <path d={INDIA_DOT_PATH} stroke="currentColor" strokeWidth={3.6} strokeLinecap="round" className="text-ink/25" />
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
            <TextCta to={contacts.instagramUrl}>
              Follow {contacts.instagramHandle}
            </TextCta>
          </div>
        </div>
      </div>
    </section>
  );
}
