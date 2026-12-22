import { Link } from 'react-router';
import { siteConfig } from '@/config/site';
import { useEffect, useRef } from 'react';
import { createScrollScope, gsap, prefersReducedMotion } from '@/lib/animations';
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

const GREEN = '#1c634d';
const INK = '#0a0c0b';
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
          const [x1, y1] = polar(i * 3, hour ? 448 : 460);
          const [x2, y2] = polar(i * 3, 472);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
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
  const ring = svg.querySelector('[data-dial-ring]');
  const symbols = [...svg.querySelectorAll<SVGTextElement>('[data-dial-symbol]')];
  if (!ring || !symbols.length) return () => {};

  let k = 0;
  let timer = 0;
  let mark = 0;
  let running = false;
  let tween: gsap.core.Tween | null = null;

  const highlight = (active: number) =>
    symbols.forEach((el, i) => {
      el.setAttribute('fill', i === active ? GREEN : INK);
      el.setAttribute('fill-opacity', i === active ? '1' : String(DIM));
    });

  const tick = () => {
    k += 1;
    // turning clockwise brings the currency to the left of the index up to twelve
    const active = (((-k) % symbols.length) + symbols.length) % symbols.length;
    tween = gsap.to(ring, {
      rotation: k * STEP,
      svgOrigin: '0 0',
      duration: 1.25,
      ease: 'expo.inOut',
      onComplete: () => {
        if (running) timer = window.setTimeout(tick, 1900);
      },
    });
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
    tween?.progress(1);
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
    if (!root || !svg || prefersReducedMotion()) return;

    const lines = root.querySelectorAll('[data-hero-line]');
    const fades = root.querySelectorAll('[data-hero-fade]');
    const disc = root.querySelector('[data-hero-disc]');
    const ticks = svg.querySelectorAll('[data-dial-ticks] line');
    const symbols = svg.querySelectorAll('[data-dial-symbol]');
    const guilloche = svg.querySelector('[data-dial-guilloche]');
    const index = svg.querySelector('[data-dial-index]');

    gsap.set(lines, { yPercent: 105 });
    gsap.set(fades, { opacity: 0 });
    gsap.set(disc, { scale: 0.94, opacity: 0 });
    gsap.set([ticks, symbols, guilloche, index], { opacity: 0 });

    let tl: gsap.core.Timeline | null = null;
    let stopBezel = () => {};
    const off = onIntroDone(() => {
      tl = gsap
        .timeline({ onComplete: () => (stopBezel = startBezel(svg)) })
        .to(disc, { scale: 1, opacity: 1, duration: 1.4, ease: 'power3.out' }, 0)
        .to(ticks, { opacity: 1, duration: 0.25, stagger: 0.007, ease: 'none' }, 0.2)
        .to(symbols, { opacity: 1, duration: 0.6, stagger: 0.07, ease: 'power2.out' }, 0.45)
        .to(guilloche, { opacity: 1, duration: 1.6, ease: 'power2.out' }, 0.6)
        .to(index, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 1.2)
        .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out' }, 0.3)
        .to(fades, { opacity: 1, duration: 1, stagger: 0.12, ease: 'power2.out' }, 0.7);
    });
    return () => {
      off();
      tl?.kill();
      stopBezel();
    };
  }, []);

  // Scroll — the copy fades while the dial deepens a touch
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return createScrollScope(root, ({ gsap }) => {
      gsap.to('[data-hero-parallax-title]', {
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: '60% top', scrub: true },
      });
      gsap.to('[data-hero-parallax-disc]', {
        scale: 1.06,
        ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      });
    });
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
          style={{
            background:
              'radial-gradient(circle at 50% 30%, #ffffff 0%, #ffffff 46%, rgba(246,247,244,0.92) 74%, rgba(234,238,233,1) 100%)',
            boxShadow:
              'inset 0 0 0 10px rgba(255,255,255,0.75), inset 0 0 0 11px rgba(10,12,11,0.08), inset 0 -30px 60px -40px rgba(15,61,47,0.18), 0 40px 120px -60px rgba(10,12,11,0.25)',
          }}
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
          <p className="mb-[clamp(10px,2svh,24px)] text-[clamp(10px,1.3svh,14px)] font-medium tracking-[0.13em] text-green uppercase">
            {siteConfig.name}
          </p>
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
            The student-led finance society of the IIT Madras BS Degree.
          </p>
          <Link data-hero-fade to="/events" className="group mt-[clamp(8px,2.5svh,28px)] inline-flex min-h-11 items-center gap-2 text-sm font-medium text-green">
            <span className="link-under">Explore Events</span>
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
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
