import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { domains as DOMAINS, type Domain } from '@/content/domains';
import { isRouteLive } from '@/config/routes';
import { Disc, MaskLines, TextCta } from '@/components/fx/primitives';
import { createScrollScope, gsap, prefersReducedMotion } from '@/lib/animations';

/* ─────────────────────────────────────────────────────────────────────
   Our Domains — a wheel of six coins (after davincii.com's carousel).
   Only the top arc of a large wheel is visible; the selected coin sits
   at top-centre and its neighbours wait lower down the rim. Prev/Next,
   arrow keys, Home/End, clicking a coin, dragging or scrolling over the
   wheel turn it;
   coins counter-rotate so they stay upright. The name, one line and tags
   sit inside the curve and swap as soon as the wheel starts to move.
   ───────────────────────────────────────────────────────────────────── */

const N = DOMAINS.length;
const STEP = 360 / N;
const DURATION = 0.9;
const EASE = 'power3.inOut';
const SMALL = 0.62;
const DIM = 0.35;
const RIM_R = 78;
const RIM_LEN = Number((2 * Math.PI * RIM_R - 2).toFixed(2));
const SHAPES = ['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse']
  .map((t) => `.dm-icon ${t}`)
  .join(', ');

const pad = (n: number) => String(n).padStart(2, '0');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const wrap = (i: number) => ((i % N) + N) % N;

/* ── Geometry ──────────────────────────────────────────────────────── */

interface Box {
  w: number;
  vw: number;
  vh: number;
}

/** Track the stage width and viewport size (no layout reads during render). */
function useBox(ref: RefObject<HTMLElement | null>): Box {
  const [box, setBox] = useState<Box>({ w: 1200, vw: 1440, vh: 900 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      const w = el.clientWidth;
      if (!w) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setBox((b) => (b.w === w && b.vw === vw && b.vh === vh ? b : { w, vw, vh }));
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    ro?.observe(el);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, [ref]);
  return box;
}

function layout({ w, vw, vh }: Box) {
  const mobile = w < 640;
  const coin = mobile ? 132 : Math.round(clamp(Math.min(vw * 0.16, vh * 0.26), 120, 210));
  const small = coin * SMALL;
  const R = Math.round(mobile ? Math.max(182, w * 0.62) : clamp(w * 0.44, coin * 2.8, 620));
  /** y of the wheel's top point = centre of the active coin. */
  const top = Math.round(coin / 2 + 8);
  /** Neighbours sit 60° down the rim: R·(1 − cos 60°) = R/2 lower. */
  const height = Math.round(top + R / 2 + small / 2 + 44);
  const infoTop = Math.round(top + coin / 2 + (mobile ? 20 : 26));
  const infoW = mobile
    ? Math.min(w - 32, 312)
    : Math.round(clamp(2 * (R * Math.sin(Math.PI / 3) - small / 2) - 72, 300, 620));
  const icon = Math.round(coin * 0.34);
  return { coin, R, top, height, infoTop, infoW, icon };
}

/* ── Icon stroke draw-in ───────────────────────────────────────────── */

function iconShapes(coin: HTMLElement | null | undefined): SVGGeometryElement[] {
  if (!coin) return [];
  return Array.from(coin.querySelectorAll<SVGGeometryElement>(SHAPES)).filter(
    (s) => typeof s.getTotalLength === 'function',
  );
}

function shapeLength(s: SVGGeometryElement) {
  try {
    return Math.ceil(s.getTotalLength()) + 1;
  } catch {
    return 0;
  }
}

function resetIcon(coin: HTMLElement | null | undefined) {
  const shapes = iconShapes(coin);
  if (!shapes.length) return;
  gsap.killTweensOf(shapes);
  gsap.set(shapes, { clearProps: 'strokeDasharray,strokeDashoffset' });
}

function hideIcon(coin: HTMLElement | null | undefined) {
  iconShapes(coin).forEach((s) => {
    const len = shapeLength(s);
    if (len) gsap.set(s, { strokeDasharray: len, strokeDashoffset: len });
  });
}

function drawIcon(coin: HTMLElement | null | undefined, delay = 0.2) {
  const shapes = iconShapes(coin);
  if (!shapes.length) return;
  gsap.killTweensOf(shapes);
  if (prefersReducedMotion()) {
    gsap.set(shapes, { clearProps: 'strokeDasharray,strokeDashoffset' });
    return;
  }
  shapes.forEach((s, k) => {
    const len = shapeLength(s);
    if (!len) return;
    gsap.fromTo(
      s,
      { strokeDasharray: len, strokeDashoffset: len },
      {
        strokeDashoffset: 0,
        duration: 1.1,
        ease: 'power2.inOut',
        delay: delay + k * 0.08,
        onComplete: () => {
          gsap.set(s, { clearProps: 'strokeDasharray,strokeDashoffset' });
        },
      },
    );
  });
}

/* ── Coin ──────────────────────────────────────────────────────────── */

function CoinFace({ domain, index, iconSize, active }: { domain: Domain; index: number; iconSize: number; active: boolean }) {
  const pathId = `dm-rim-${domain.slug}`;
  const unit = `${domain.name.toUpperCase()} · ${pad(index + 1)} · `;
  const reps = Math.max(1, Math.round(76 / unit.length));
  const { Icon } = domain;
  return (
    <>
      <svg
        viewBox="0 0 200 200"
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
      >
        <defs>
          <path
            id={pathId}
            d={`M100,100 m0,-${RIM_R} a${RIM_R},${RIM_R} 0 1,1 0,${RIM_R * 2} a${RIM_R},${RIM_R} 0 1,1 0,-${RIM_R * 2}`}
          />
        </defs>
        <g className="dm-rim">
          <text
            fill="currentColor"
            stroke="none"
            textLength={RIM_LEN}
            lengthAdjust="spacing"
            style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: 0 }}
          >
            <textPath href={`#${pathId}`}>{unit.repeat(reps)}</textPath>
          </text>
        </g>
        <circle cx="100" cy="100" r="70" strokeWidth={0.6} opacity={0.45} />
        <circle cx="100" cy="100" r="65" strokeWidth={0.5} opacity={0.35} strokeDasharray="0.8 2.4" />
      </svg>
      <span
        className={`dm-icon absolute inset-0 flex items-center justify-center transition-colors duration-700 ${
          active ? 'text-green' : 'text-ink'
        }`}
      >
        <Icon size={iconSize} strokeWidth={1} absoluteStrokeWidth aria-hidden="true" focusable="false" />
      </span>
    </>
  );
}

/* ── Section ───────────────────────────────────────────────────────── */

export function DomainsSection() {
  const [active, setActive] = useState(0);
  const [showIndex, setShowIndex] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const coinsRef = useRef<(HTMLDivElement | null)[]>([]);
  const infoReady = useRef(false);
  const drag = useRef({ id: -1, x: 0, y: 0, dx: 0, base: 0, dragging: false, moved: false });

  const box = useBox(stageRef);
  const g = layout(box);

  /** Keep every coin upright: counter-rotate by the wheel's current angle. */
  const syncCoins = useCallback(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const r = Number(gsap.getProperty(wheel, 'rotation')) || 0;
    const coins = coinsRef.current.filter((c): c is HTMLDivElement => !!c);
    gsap.set(coins, { rotation: -r });
  }, []);

  /** Turn the wheel (shortest way) so coin `index` arrives at top-centre. */
  const rotateTo = useCallback(
    (index: number, ease = EASE) => {
      const wheel = wheelRef.current;
      const i = wrap(index);
      const prev = activeRef.current;
      activeRef.current = i;
      setActive(i);
      if (!wheel) return;

      const reduced = prefersReducedMotion();
      const current = Number(gsap.getProperty(wheel, 'rotation')) || 0;
      const base = -i * STEP;
      const target = base + 360 * Math.round((current - base) / 360);

      if (reduced) {
        gsap.killTweensOf(wheel);
        gsap.set(wheel, { rotation: target });
        syncCoins();
      } else {
        gsap.to(wheel, { rotation: target, duration: DURATION, ease, overwrite: true, onUpdate: syncCoins });
      }

      coinsRef.current.forEach((el, k) => {
        if (!el) return;
        const vars = { scale: k === i ? 1 : SMALL, opacity: k === i ? 1 : DIM };
        if (reduced) gsap.set(el, vars);
        else gsap.to(el, { ...vars, duration: DURATION, ease, overwrite: 'auto' });
      });

      if (prev !== i) {
        resetIcon(coinsRef.current[prev]);
        drawIcon(coinsRef.current[i], DURATION * 0.45);
        const rim = coinsRef.current[i]?.querySelector('.dm-rim');
        if (rim && !reduced) {
          gsap.fromTo(
            rim,
            { rotation: 40, svgOrigin: '100 100' },
            { rotation: 0, svgOrigin: '100 100', duration: 1.4, ease: 'expo.out', overwrite: 'auto' },
          );
        }
      }
    },
    [syncCoins],
  );

  const go = useCallback((dir: number) => rotateTo(activeRef.current + dir), [rotateTo]);

  /* First paint: place the wheel and dim the neighbours instantly. */
  useLayoutEffect(() => {
    const wheel = wheelRef.current;
    if (wheel) gsap.set(wheel, { rotation: -activeRef.current * STEP });
    coinsRef.current.forEach((el, k) => {
      if (!el) return;
      const on = k === activeRef.current;
      gsap.set(el, { scale: on ? 1 : SMALL, opacity: on ? 1 : DIM, rotation: activeRef.current * STEP });
    });
  }, []);

  /* Text swaps on the same render that starts the rotation; a quick fade softens it. */
  useLayoutEffect(() => {
    const el = infoRef.current;
    if (!el) return;
    if (!infoReady.current) {
      infoReady.current = true;
      return;
    }
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      el.children,
      { autoAlpha: 0, y: 8 },
      { autoAlpha: 1, y: 0, duration: 0.18, ease: 'power2.out', stagger: 0.025, overwrite: true },
    );
  }, [active]);

  /* Draw the first icon in when the wheel scrolls into view. */
  useEffect(() => {
    const root = sectionRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    return createScrollScope(root, ({ ScrollTrigger }) => {
      const first = activeRef.current;
      hideIcon(coinsRef.current[first]);
      ScrollTrigger.create({
        trigger: stage,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          if (activeRef.current === first) drawIcon(coinsRef.current[first], 0.1);
          else resetIcon(coinsRef.current[first]);
        },
      });
    });
  }, []);

  /* ── Scrolling over the wheel turns it, one coin at a time ──
     Only a scroll that starts on the wheel is taken, so scrolling past the
     section is never interrupted, and after the first or last coin the page
     moves on as usual. */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let last = 0;
    let turned = 0;
    let travel = 0;
    let taken = false;
    const onAnyWheel = (e: WheelEvent) => {
      const fresh = e.timeStamp - last > 180;
      last = e.timeStamp;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (e.ctrlKey || !delta) return;
      const dir = delta > 0 ? 1 : -1;
      const next = activeRef.current + dir;
      const canTurn = next >= 0 && next < N;
      if (fresh) {
        const rect = stage.getBoundingClientRect();
        const inView = rect.top > -40 && rect.top < window.innerHeight * 0.6;
        taken = canTurn && inView && e.target instanceof Node && stage.contains(e.target);
        travel = 0;
      }
      if (!taken) return;
      e.preventDefault();
      e.stopImmediatePropagation(); // keep the page's smooth scroll still
      travel += delta * (e.deltaMode === 1 ? 30 : 1);
      if (!canTurn || Math.abs(travel) < 40 || e.timeStamp - turned < 380) return;
      turned = e.timeStamp;
      travel = 0;
      rotateTo(next, 'power3.out');
    };
    // Capture on the window: smooth scrolling listens there too
    window.addEventListener('wheel', onAnyWheel, { passive: false, capture: true });
    return () => window.removeEventListener('wheel', onAnyWheel, { capture: true });
  }, [rotateTo]);

  /* ── Pointer drag / swipe: the wheel follows the finger, then snaps ── */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, base: 0, dragging: false, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const wheel = wheelRef.current;
    if (d.id !== e.pointerId || !wheel) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.dragging) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        d.dragging = true;
        d.moved = true;
        d.base = Number(gsap.getProperty(wheel, 'rotation')) || 0;
        gsap.killTweensOf(wheel);
        e.currentTarget.setPointerCapture(e.pointerId);
      } else if (Math.abs(dy) > 10) {
        d.id = -1; // vertical intent: leave it to the page scroll
        return;
      } else {
        return;
      }
    }
    d.dx = dx;
    gsap.set(wheel, { rotation: d.base + (dx * 180) / (Math.PI * g.R) });
    syncCoins();
  };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const wheel = wheelRef.current;
    if (d.id !== e.pointerId) return;
    d.id = -1;
    if (!d.dragging || !wheel) return;
    d.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const r = Number(gsap.getProperty(wheel, 'rotation')) || 0;
    let next = Math.round(-r / STEP);
    // A short flick still advances one coin.
    if (wrap(next) === activeRef.current && Math.abs(d.dx) > 36) next += d.dx < 0 ? 1 : -1;
    rotateTo(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const keys: Record<string, () => void> = {
      ArrowRight: () => go(1),
      ArrowLeft: () => go(-1),
      Home: () => rotateTo(0),
      End: () => rotateTo(N - 1),
    };
    const fn = keys[e.key];
    if (!fn) return;
    e.preventDefault();
    fn();
    if (e.target instanceof HTMLElement && e.target.hasAttribute('data-domain-number')) {
      carouselRef.current?.querySelectorAll<HTMLButtonElement>('[data-domain-number]')[activeRef.current]?.focus();
    }
  };

  const current = DOMAINS[active];
  const [before, after] = current.name.split(current.emphasis);
  const prevDomain = DOMAINS[wrap(active - 1)];
  const nextDomain = DOMAINS[wrap(active + 1)];
  const fade = 'linear-gradient(to bottom, #000 calc(100% - 64px), transparent)';

  return (
    <section
      ref={sectionRef}
      id="domains"
      aria-labelledby="domains-heading"
      className="relative overflow-x-clip px-[var(--gutter)] py-[clamp(52px,6vw,96px)]"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <MaskLines
            id="domains-heading"
            lines={[
              <>
                Six lenses on <em>capital</em>
              </>,
            ]}
            className="t-display text-[clamp(40px,6vw,96px)] text-ink lg:col-span-8"
          />
          <div className="max-w-[30rem] lg:col-span-4 lg:justify-self-end">
            <p className="t-body text-graphite">
              Scroll or drag the wheel to choose a domain, then follow its learning path.
            </p>
            <button
              type="button"
              className="mt-1 min-h-11 cursor-pointer text-sm font-medium text-green"
              aria-expanded={showIndex}
              aria-controls="domain-index"
              onClick={() => setShowIndex(!showIndex)}
            >
              <span className="link-sweep">{showIndex ? 'Hide domain index' : 'View all domains'}</span>
              <span aria-hidden="true" className="ml-2">{showIndex ? '−' : '+'}</span>
            </button>
          </div>
        </div>

        <div id="domain-index" hidden={!showIndex}>
          <ol aria-label="Domain index" className="mt-5 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {DOMAINS.map((domain, i) => (
              <li key={domain.slug} className="border-t border-line">
                <button
                  type="button"
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 py-3 text-left text-[15px] text-graphite hover:text-green aria-pressed:font-medium aria-pressed:text-green"
                  aria-pressed={active === i}
                  onClick={() => {
                    rotateTo(i);
                    setShowIndex(false);
                    carouselRef.current?.focus({ preventScroll: true });
                  }}
                >
                  <span aria-hidden="true" className="t-label tabular-nums text-green">{pad(i + 1)}</span>
                  {domain.name}
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Wheel carousel */}
        <div
          ref={carouselRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Domains of study. Use the left and right arrow keys, or scroll over the wheel, to browse."
          tabIndex={0}
          onKeyDown={onKeyDown}
          className="mt-[clamp(20px,3vw,40px)] rounded-sm focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-green"
        >
          <div
            ref={stageRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative cursor-grab touch-pan-y select-none active:cursor-grabbing"
          >
            {/* The wheel, clipped to its top arc (bleeds into the gutters) */}
            <div
              data-reveal="fade"
              aria-hidden="true"
              className="pointer-events-none absolute top-0 -left-[var(--gutter)] -right-[var(--gutter)] overflow-hidden"
              style={{ height: g.height, maskImage: fade, WebkitMaskImage: fade }}
            >
              <div
                ref={wheelRef}
                className="absolute left-1/2 will-change-transform"
                style={{ top: g.top, width: g.R * 2, height: g.R * 2, marginLeft: -g.R }}
              >
                <svg
                  className="absolute inset-0 h-full w-full overflow-visible"
                  viewBox={`0 0 ${g.R * 2} ${g.R * 2}`}
                  fill="none"
                >
                  <circle cx={g.R} cy={g.R} r={g.R - 0.5} stroke="var(--color-ink)" strokeOpacity=".12" strokeWidth={1} />
                  <circle
                    cx={g.R}
                    cy={g.R}
                    r={Math.round(g.R - g.coin * 0.3)}
                    stroke="var(--color-ink)" strokeOpacity=".12"
                    strokeWidth={1}
                    strokeDasharray="2 7"
                  />
                </svg>
                {DOMAINS.map((d, i) => {
                  const a = (i * STEP * Math.PI) / 180;
                  return (
                    <div
                      key={d.slug}
                      className="absolute h-0 w-0"
                      style={{ left: g.R + g.R * Math.sin(a), top: g.R - g.R * Math.cos(a) }}
                    >
                      <div
                        ref={(el) => {
                          coinsRef.current[i] = el;
                        }}
                        data-brush-exclude="circle"
                        onClick={() => {
                          if (drag.current.moved) {
                            drag.current.moved = false;
                            return;
                          }
                          if (i !== activeRef.current) rotateTo(i);
                        }}
                        className={`pointer-events-auto absolute text-ink ${i === active ? '' : 'cursor-pointer'}`}
                        style={{ width: g.coin, height: g.coin, left: -g.coin / 2, top: -g.coin / 2 }}
                      >
                        <Disc className="dm-coin h-full w-full bg-paper">
                          <CoinFace domain={d} index={i} iconSize={g.icon} active={i === active} />
                        </Disc>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Info, inside the curve under the active coin */}
            <div
              ref={infoRef}
              aria-live="polite"
              aria-atomic="true"
              className="pointer-events-none relative z-10 mx-auto text-center"
              style={{ paddingTop: g.infoTop, maxWidth: g.infoW, minHeight: g.infoTop + (box.w < 320 ? 234 : 206) }}
            >
              <p className="sr-only">
                Domain {active + 1} of {N}
              </p>
              <h3 className="t-display text-[clamp(26px,7.2vw,28px)] text-ink md:text-[clamp(28px,3vw,44px)]">
                {before}<em>{current.emphasis}</em>{after}
              </h3>
              <p className="t-body mx-auto mt-3 max-w-[30rem] text-graphite">{current.line}</p>
              <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label={`${current.name} topics`}>
                {current.tags.map((t) => (
                  <li key={t} className="t-label rounded-full border border-line px-3 py-1.5 text-graphite">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {isRouteLive('resources') && (
            <div className="text-center">
              <TextCta
                to={`/resources?path=${current.path}`}
                className="min-h-11 py-3 text-green [&>span:first-child]:mr-1"
              >
                Explore learning path{' '}
                <span className="sr-only">for {current.name}</span>
              </TextCta>
            </div>
          )}

          {/* Controls */}
          <div className="relative mx-auto mt-3 flex max-w-[30rem] items-center justify-center sm:gap-2">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={`Previous domain: ${prevDomain.name}`}
              className="group t-label inline-flex min-h-11 min-w-10 cursor-pointer items-center justify-center gap-3 rounded-sm px-2 text-ink transition-colors duration-500 hover:text-green focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:-translate-x-1"
              >
                ←
              </span>
              <span className="hidden sm:inline-block">Previous</span>
            </button>
            {DOMAINS.map((domain, i) => (
              <button
                key={domain.slug}
                type="button"
                data-domain-number
                aria-pressed={active === i}
                title={domain.name}
                tabIndex={active === i ? 0 : -1}
                className="t-label min-h-11 min-w-0 flex-1 cursor-pointer tabular-nums text-graphite underline-offset-8 hover:text-green aria-pressed:font-semibold aria-pressed:text-green aria-pressed:underline"
                onClick={() => rotateTo(i)}
              >
                {pad(i + 1)}{' '}
                <span className="sr-only">Show {domain.name}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={`Next domain: ${nextDomain.name}`}
              className="group t-label inline-flex min-h-11 min-w-10 cursor-pointer items-center justify-center gap-3 rounded-sm px-2 text-ink transition-colors duration-500 hover:text-green focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              <span className="hidden sm:inline-block">Next</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:translate-x-1"
              >
                →
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
