import { Link } from 'react-router';
import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/animations';
import { cubicOut, quartOut, expoOut, expoInOut } from '@/lib/motion';
import { onIntroDone } from '@/lib/intro';

/* ─────────────────────────────────────────────────────────────────────
   Hero — a currency dial, made like a watch face.

   Engraved minute track, a bezel of twelve world currencies set where
   the hours would be, a fixed index at twelve o'clock, and a woven
   guilloché band, the engraving on banknotes. Once the opening hands
   over, the bezel turns one currency at a time, like a world-time watch
   clicking round; the one under the index is set in green.
   Geometry is in a 1000 × 1000 box centred on 0,0.
   ───────────────────────────────────────────────────────────────────── */

const GREEN = 'var(--color-green)';
const INK = 'var(--color-ink)';
const CURRENCIES = ['₹', '$', '€', '£', '¥', '₿', '₩', '₽', '₺', '₦', '₱', '฿'];
const STEP = 360 / CURRENCIES.length;
const R_SYMBOL = 412;
const DIM = 0.42;

const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
};

/** Woven rosette band: phase-shifted sine loops around a circle. */
function guillochePaths() {
  const loops = 7;
  const waves = 44;
  const mid = 362;
  const amp = 14;
  const points = 720;
  const out: string[] = [];
  for (let k = 0; k < loops; k++) {
    const ph = (k / loops) * Math.PI * 2;
    let d = '';
    for (let i = 0; i <= points; i++) {
      const t = (i / points) * Math.PI * 2;
      const r = mid + amp * Math.sin(waves * t + ph) * (0.82 + 0.18 * Math.cos(3 * t + ph));
      d += `${i ? 'L' : 'M'}${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
    }
    out.push(d + 'Z');
  }
  return out;
}

const GUILLOCHE = guillochePaths();

function Dial() {
  return (
    <svg viewBox="-500 -500 1000 1000" className="absolute inset-0 h-full w-full" aria-hidden="true" fill="none">
      {/* bezel edge */}
      <circle r="486" stroke={INK} strokeOpacity="0.14" strokeWidth="0.8" />

      {/* minute track: 120 ticks, the twelve hour positions longer */}
      <g data-dial-ticks stroke={INK}>
        {Array.from({ length: 120 }, (_, i) => {
          const hour = i % 10 === 0;
          return (
            <line
              key={i}
              transform={`rotate(${i * 3})`}
              y1={hour ? -448 : -460}
              y2={-472}
              strokeWidth={hour ? 1.6 : 0.8}
              strokeOpacity={hour ? 0.5 : 0.22}
              strokeLinecap="round"
            />
          );
        })}
      </g>
      <circle r="440" stroke={INK} strokeOpacity="0.12" strokeWidth="0.7" />

      {/* index at twelve o'clock */}
      <path data-dial-index d="M -7 -437 L 7 -437 L 0 -425 Z" fill={GREEN} />

      {/* currency bezel */}
      <g data-dial-ring>
        {CURRENCIES.map((sym, i) => {
          const [x, y] = polar(i * STEP, R_SYMBOL);
          return (
            <text
              key={sym}
              data-dial-symbol={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="30"
              fill={i === 0 ? GREEN : INK}
              fillOpacity={i === 0 ? 1 : DIM}
              transform={`rotate(${i * STEP} ${x} ${y})`}
              style={{
                fontFamily: 'Fraunces Variable, Georgia, "Times New Roman", serif',
                transition: 'fill 0.6s, fill-opacity 0.6s',
              }}
            >
              {sym}
            </text>
          );
        })}
      </g>
      <circle r="383" stroke={INK} strokeOpacity="0.1" strokeWidth="0.7" />

      {/* guilloché band */}
      <g data-dial-guilloche stroke={GREEN} strokeOpacity="0.2" strokeWidth="0.6">
        <g className="spin-slower">
          {GUILLOCHE.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </g>
      <circle r="341" stroke={INK} strokeOpacity="0.08" strokeWidth="0.7" />
    </svg>
  );
}

/** Turn the bezel one currency at a time while the hero is on screen. */
function startBezel(svg: SVGSVGElement) {
  const ring = svg.querySelector<SVGGElement>('[data-dial-ring]');
  const symbols = [...svg.querySelectorAll<SVGTextElement>('[data-dial-symbol]')];
  if (!ring || !symbols.length || typeof IntersectionObserver === 'undefined') return () => {};

  let k = 0;
  let timer = 0;
  let mark = 0;
  let running = false;
  let turn: Animation | undefined;
  // The SVG viewBox spans -500 to 500. Its pivot is the user-space origin.
  ring.style.transformOrigin = '0 0';

  const highlight = (active: number) =>
    symbols.forEach((el, i) => {
      el.setAttribute('fill', i === active ? GREEN : INK);
      el.setAttribute('fill-opacity', i === active ? '1' : String(DIM));
    });

  const tick = () => {
    k += 1;
    // turning clockwise brings the currency to the left of the index up to twelve
    const active = (((-k) % symbols.length) + symbols.length) % symbols.length;
    const from = 'rotate(' + ((k - 1) * STEP) + 'deg)';
    const to = 'rotate(' + (k * STEP) + 'deg)';
    ring.style.transform = to;
    turn = ring.animate([{ transform: from }, { transform: to }], { duration: 1250, easing: expoInOut });
    turn.onfinish = () => {
      if (running) timer = window.setTimeout(tick, 1900);
    };
    mark = window.setTimeout(() => highlight(active), 650);
  };

  const start = () => {
    if (running) return;
    running = true;
    timer = window.setTimeout(tick, 1400);
  };
  const stop = () => {
    running = false;
    window.clearTimeout(timer);
    window.clearTimeout(mark);
    turn?.cancel();
    highlight((((-k) % symbols.length) + symbols.length) % symbols.length);
  };

  let inView = false;
  const sync = () => (inView && !document.hidden ? start() : stop());
  const io = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    sync();
  });
  io.observe(svg);
  document.addEventListener('visibilitychange', sync);

  return () => {
    stop();
    io.disconnect();
    document.removeEventListener('visibilitychange', sync);
  };
}

export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);

  // Entrance after the opening: the coin, the track drawn round, the bezel set, then the words
  useEffect(() => {
    const root = rootRef.current;
    const svg = root?.querySelector<SVGSVGElement>('[data-hero-disc] svg');
    if (!root || !svg || prefersReducedMotion() || !svg.animate) return;

    const animations: Animation[] = [];
    let stopBezel = () => {};
    const off = onIntroDone(() => {
      // Each element inherits its final style as the last keyframe. A single
      // document timeline keeps the 120 staggered ticks aligned with the copy.
      const enter = (selector: string, duration: number, delay: number, stagger = 0,
        easing = cubicOut, from: Keyframe = { opacity: 0 }) => {
        root.querySelectorAll(selector).forEach((el, i) => {
          animations.push(el.animate([from, {}], { duration, delay: delay + i * stagger, easing, fill: 'backwards' }));
        });
      };
      enter('[data-hero-disc]', 1400, 0, 0, quartOut, { opacity: 0, transform: 'scale(.94)' });
      enter('[data-dial-ticks] line', 250, 200, 7, 'linear');
      enter('[data-dial-symbol]', 600, 450, 70);
      enter('[data-dial-index]', 400, 1200);
      enter('[data-hero-line]', 1300, 300, 100, expoOut, { transform: 'translateY(125%)' });
      enter('[data-hero-fade]', 1000, 700, 120);
      enter('[data-dial-guilloche]', 1600, 600);
      const last = animations.at(-1);
      if (last) last.onfinish = () => { stopBezel = startBezel(svg); };
    });
    return () => {
      off();
      animations.forEach(animation => {
        animation.onfinish = null;
        animation.cancel();
      });
      stopBezel();
    };
  }, []);

  // The hero starts at the top of the document. Match the original scroll
  // range without measuring its layout or running a timer on each frame.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;
    const title = root.querySelector<HTMLElement>('[data-hero-parallax-title]');
    const disc = root.querySelector<HTMLElement>('[data-hero-parallax-disc]');
    if (!title || !disc) return;
    let height = root.offsetHeight;
    let previous = -1;
    const scroll = () => {
      const t = Math.min(1, Math.max(0, window.scrollY / height));
      if (previous === t) return;
      previous = t;
      title.style.opacity = String(Math.max(0, 1 - t / 0.6));
      disc.style.transform = 'scale(' + (1 + t * 0.06) + ')';
    };
    const resize = () => { height = root.offsetHeight; scroll(); };
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      aria-labelledby="hero-title"
      className="relative h-[100svh] min-h-[560px] overflow-clip [--dial:min(132vw,max(448px,100svh-132px))] sm:[--dial:min(94vw,max(460px,100svh-132px))]"
    >
      <div data-hero-parallax-disc className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          data-hero-disc
          data-brush-exclude="circle"
          className="relative aspect-square w-[var(--dial)] shrink-0 rounded-full border border-ink/15"
        >
          <Dial />
        </div>
      </div>

      {/* copy — one group, centred on the dial */}
      <div
        data-hero-parallax-title
        className="absolute inset-0 z-10 flex items-center justify-center px-[var(--gutter)]"
      >
        <div className="flex w-[var(--dial)] shrink-0 flex-col items-center text-center">
          <h1
            id="hero-title"
            className="t-display text-[min(124px,calc(var(--dial)*0.078))] leading-[1.02] text-ink"
          >
            <span className="line-mask">
              <span data-hero-line className="line-mask-inner">
                Where <em className="text-green">Wealth</em>
              </span>
            </span>{' '}
            <span className="line-mask">
              <span data-hero-line className="line-mask-inner">
                Becomes Wisdom
              </span>
            </span>
          </h1>
          <p
            data-hero-fade
            className="mt-[clamp(12px,2.2svh,24px)] w-[52%] max-w-[32ch] text-balance font-display text-[clamp(14px,calc(var(--dial)*0.026),25px)] font-light leading-snug text-graphite"
          >
            Amartya is the student-led finance society of the IIT Madras BS Degree.
          </p>
          <Link
            data-hero-fade
            to="/events"
            className="mt-[clamp(14px,3svh,34px)] inline-flex min-h-11 items-center rounded-full bg-green px-6 text-sm font-medium text-paper transition-colors duration-300 hover:bg-ink"
          >
            Explore events
          </Link>
        </div>
      </div>
      <Link to="/#philosophy" aria-label="Scroll to About Amartya"
        className="absolute bottom-1 left-1/2 z-10 grid size-11 -translate-x-1/2 place-items-center text-green">
        <svg aria-hidden="true" width="18" height="26" viewBox="0 0 18 26" fill="none" className="float-y">
          <path d="M9 2v21m-6-6 6 6 6-6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      </Link>
    </section>
  );
}
