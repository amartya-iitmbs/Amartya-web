import { useEffect, useRef, useState } from 'react';
import { getLenis, prefersReducedMotion } from '@/lib/animations';
import { markIntroDone } from '@/lib/intro';
import { siteConfig } from '@/config/site';

/**
 * Opening — "signal from noise".
 *
 *   1. noise   a field of ink particles drifts across the paper
 *   2. signal  they snap onto one rising price line
 *   3. mark    the line collapses into the three Amartya candles
 *   4. coin    the candles burst into a ring the exact size of the hero disc,
 *              and the site opens inside it
 *
 * One canvas, ~1400 particles, each easing between per-phase targets with its
 * own small delay so shapes form as a wave rather than all at once.
 */

const LIGHT_CANDLES = ['#4c9367', '#1a5a48', '#1c634d'];
const DARK_CANDLES = ['#a2dbb2', '#6eb695', '#86cca5'];

type P = {
  nx: number; ny: number; // noise home
  cx: number; cy: number; // chart target
  lx: number; ly: number; // logo target
  rx: number; ry: number; // ring target
  d: number; // stagger 0..1
  s: number; // size
  green: boolean; // green in the chart/ring phases
  candle: number; // which candle colour in the logo phase (-1 = wick/ink)
  ph: number; // drift phase
};

// Leave each particle more of the phase to travel, easing continuously
// through its midpoint and coming to rest at both ends of the curve.
function local(progress: number, delay: number) {
  const t = (progress - delay * 0.3) / 0.7;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildParticles(w: number, h: number): P[] {
  const r = rng(2026);
  const N = w < 700 ? 900 : 1400;
  const cx0 = w / 2;
  const cy0 = h / 2;

  // ── chart: random walk trending up, sampled by arc length ──
  const steps = 90;
  const left = w * 0.1;
  const right = w * 0.9;
  const amp = Math.min(h * 0.22, 200);
  const pts: [number, number][] = [];
  let y = 0;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    y += (r() - 0.5) * 0.16;
    y *= 0.9; // mean-reverting noise around the trend
    const trend = 0.7 - t * 1.4; // clear rise left → right
    pts.push([left + (right - left) * t, cy0 + (trend + y) * amp]);
  }
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) {
    seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = seg[seg.length - 1];
  const onChart = (u: number): [number, number] => {
    const L = u * total;
    let i = 1;
    while (i < seg.length - 1 && seg[i] < L) i++;
    const k = (L - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
  };

  // ── logo: three rising candles (bodies + wicks), centred ──
  const H = Math.min(h * 0.24, w * 0.3, 220);
  const bw = H * 0.16;
  const gap = H * 0.3;
  const base = cy0 + H * 0.42;
  const candles = [
    { x: cx0 - gap, top: base - H * 0.55, bot: base - H * 0.05, wt: base - H * 0.7, wb: base + H * 0.06 },
    { x: cx0, top: base - H * 0.78, bot: base - H * 0.12, wt: base - H * 0.95, wb: base + H * 0.02 },
    { x: cx0 + gap, top: base - H * 1.0, bot: base - H * 0.18, wt: base - H * 1.16, wb: base - H * 0.02 },
  ];

  // ── ring: hero disc border ──
  const R = Math.min(w * (w < 640 ? 1.32 : 0.94), Math.max(h - 132, w < 640 ? 448 : 460)) / 2;

  const out: P[] = [];
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const [chx, chy] = onChart(u);
    // 82% of particles fill candle bodies, the rest trace the wicks
    const ci = Math.floor(r() * 3);
    const c = candles[ci];
    let lx: number, ly: number, candle: number;
    if (r() < 0.82) {
      lx = c.x - bw / 2 + r() * bw;
      ly = c.top + r() * (c.bot - c.top);
      candle = ci;
    } else {
      lx = c.x + (r() - 0.5) * 1.5;
      ly = c.wt + r() * (c.wb - c.wt);
      candle = -1;
    }
    const a = u * Math.PI * 2 - Math.PI / 2;
    const jitter = (r() - 0.5) * 3;
    out.push({
      nx: r() * w,
      ny: r() * h,
      cx: chx + (r() - 0.5) * 2.2,
      cy: chy + (r() - 0.5) * 2.2,
      lx,
      ly,
      rx: cx0 + Math.cos(a) * (R + jitter),
      ry: cy0 + Math.sin(a) * (R + jitter),
      d: u * 0.7 + r() * 0.3, // left-to-right wave with a little scatter
      s: 1.5 + r() * 1.5,
      green: u > 0.9 || r() < 0.05,
      candle,
      ph: r() * Math.PI * 2,
    });
  }
  return out;
}

export function Preloader() {
  const [gone, setGone] = useState(() => prefersReducedMotion());
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (gone) {
      markIntroDone();
      return;
    }
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) {
      markIntroDone();
      const frame = requestAnimationFrame(() => setGone(true));
      return () => cancelAnimationFrame(frame);
    }

    const html = document.documentElement;
    const skipButton = root.querySelector('button');
    const styles = getComputedStyle(root);
    const ink = styles.color;
    const green = styles.getPropertyValue('--color-green').trim();
    const candles = html.dataset.theme === 'dark' ? DARK_CANDLES : LIGHT_CANDLES;
    const previousOverflow = html.style.overflow;
    html.style.overflow = 'hidden';
    const lenisTimer = window.setTimeout(() => getLenis()?.stop(), 0);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const parts = buildParticles(w, h);
    const st = { alpha: 0, p1: 0, p2: 0, p3: 0 };
    const inkPts: number[] = [];
    const greenPts: number[][] = [[], [], [], []]; // chart-green, candle0..2

    const render = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      inkPts.length = 0;
      for (const points of greenPts) points.length = 0;
      for (const p of parts) {
        const t1 = local(st.p1, p.d);
        const t2 = local(st.p2, p.d);
        const t3 = local(st.p3, 1 - p.d);
        // noise drifts gently
        const dx = Math.sin(time * 0.6 + p.ph) * 6;
        const dy = Math.cos(time * 0.5 + p.ph) * 6;
        let x = p.nx + dx + (p.cx - p.nx - dx) * t1;
        let y = p.ny + dy + (p.cy - p.ny - dy) * t1;
        x += (p.lx - x) * t2;
        y += (p.ly - y) * t2;
        x += (p.rx - x) * t3;
        y += (p.ry - y) * t3;
        const size = p.s * (1 - 0.2 * t3);
        const inLogo = t2 > 0.5 && t3 < 0.5;
        if (inLogo && p.candle >= 0) greenPts[p.candle + 1].push(x, y, size);
        else if (!inLogo && p.green && t3 < 0.5) greenPts[0].push(x, y, size);
        else inkPts.push(x, y, size);
      }
      const draw = (arr: number[], color: string, a = 1) => {
        ctx.fillStyle = color;
        ctx.globalAlpha = st.alpha * a;
        for (let i = 0; i < arr.length; i += 3) ctx.fillRect(arr[i] - arr[i + 2] / 2, arr[i + 1] - arr[i + 2] / 2, arr[i + 2], arr[i + 2]);
      };
      draw(inkPts, ink, 0.9 - 0.15 * st.p3);
      draw(greenPts[0], green);
      candles.forEach((c, i) => draw(greenPts[i + 1], c));
      ctx.globalAlpha = 1;
    };

    const finish = () => {
      markIntroDone();
      try { sessionStorage.setItem('amartya-intro', 'seen'); } catch { /* Storage blocked. */ }
      setGone(true);
    };

    // Use the same clock for the particles, text and handoff to the dial.
    // Each phase is sampled by elapsed time, including on high-refresh screens.
    const meta = root.querySelector<HTMLElement>('[data-meta]');
    const word = wordRef.current;
    const caption = captionRef.current;
    const end = 3080;
    const start = performance.now();
    let frame = 0;
    const progress = (ms: number, duration: number) => Math.min(1, Math.max(0, ms / duration));
    const fade = (t: number) => (1 + Math.cos(Math.PI * t)) / 2;
    const tick = (now: number) => {
      const ms = Math.max(0, now - start);
      st.alpha = Math.sin(progress(ms, 340) * Math.PI / 2);
      st.p1 = progress(ms - 170, 830);
      st.p2 = progress(ms - 1040, 700);
      st.p3 = progress(ms - 2050, 770);
      render(ms / 1000);

      const counter = counterRef.current;
      const value = String(Math.round(100 * (1 - fade(progress(ms, 2450))))).padStart(3, '0');
      if (counter && counter.textContent !== value) counter.textContent = value;
      if (caption) caption.style.opacity = String(fade(progress(ms - 1320, 300)));
      if (word) {
        const enter = (1 - progress(ms - 1430, 500)) ** 3;
        const leave = 1 - fade(progress(ms - 2000, 320));
        word.style.opacity = String(1 - enter - leave);
        word.style.transform = 'translateY(' + (10 * enter - 8 * leave) + 'px)';
      }
      if (ms >= 2160) markIntroDone();
      if (skipButton && ms >= 2250) {
        skipButton.style.opacity = String(fade(progress(ms - 2250, 240)));
        if (ms >= 2490) skipButton.style.visibility = 'hidden';
      }
      if (meta && ms >= 2500) meta.style.opacity = String((1 - progress(ms - 2500, 280)) ** 2);
      if (ms >= 2540) root.style.opacity = String(fade(progress(ms - 2540, 540)));
      if (ms < end) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);

    const skipKey = (event: KeyboardEvent) => {
      if (!['Escape', 'Enter', ' ', 'Tab'].includes(event.key)) return;
      // Tab should reach the page's first control, not focus a disappearing button.
      if (event.key === 'Tab') {
        if (skipButton) skipButton.tabIndex = -1;
      } else {
        event.preventDefault();
      }
      finish();
    };
    // A suspended animation must never keep the page locked.
    const deadline = window.setTimeout(finish, end + 600);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', finish);
    window.addEventListener('keydown', skipKey);
    window.addEventListener('wheel', finish, { passive: true });
    root.addEventListener('click', finish);
    root.addEventListener('touchmove', finish, { passive: true });

    return () => {
      window.clearTimeout(lenisTimer);
      window.clearTimeout(deadline);
      motion.removeEventListener('change', finish);
      window.removeEventListener('keydown', skipKey);
      window.removeEventListener('wheel', finish);
      root.removeEventListener('click', finish);
      root.removeEventListener('touchmove', finish);
      cancelAnimationFrame(frame);
      html.style.overflow = previousOverflow;
      getLenis()?.start();
    };
  }, [gone]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] cursor-pointer bg-paper text-ink"
    >
      <span className="sr-only" role="status">Opening {siteConfig.name}</span>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />
      <button
        type="button"
        className="absolute top-3 right-[var(--gutter)] min-h-11 cursor-pointer bg-paper px-2 text-sm text-graphite hover:text-green"
      >
        <span className="link-sweep">Skip intro</span>
      </button>

      <div
        ref={wordRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center opacity-0"
        style={{ marginTop: 'min(16vh, 150px)' }}
      >
        <span className="font-display text-[clamp(22px,2.6vw,34px)] font-normal tracking-[0.28em] text-ink">AMARTYA</span>
      </div>

      <div data-meta aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-[var(--gutter)] pb-6 text-[13px] text-mute">
        <p ref={captionRef} className="-mx-2 bg-paper px-2 py-1 text-ink">
          {siteConfig.name}
        </p>
        <span className="-mx-2 bg-paper px-2 py-1">
          <span ref={counterRef} className="tabular-nums text-ink">000</span>
          <span className="text-green">%</span>
        </span>
      </div>
    </div>
  );
}
