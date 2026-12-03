import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getLenis, prefersReducedMotion } from '@/lib/animations';
import { markIntroDone } from '@/lib/intro';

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

const INK = '#0a0c0b';
const GREEN = '#1c634d';
const CANDLE = ['#4c9367', '#1a5a48', '#1c634d'];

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

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const local = (p: number, d: number) => ease(clamp((p - d * 0.4) / 0.6));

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
  const R = Math.min(h * 0.94, w * 0.92) / 2;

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
    if (!root || !canvas || !ctx) return;

    const html = document.documentElement;
    html.style.overflow = 'hidden';
    const lenisTimer = window.setTimeout(() => getLenis()?.stop(), 0);
    let waitTimer = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const parts = buildParticles(w, h);
    const st = { alpha: 0, p1: 0, p2: 0, p3: 0, ringAlpha: 1, counter: 0 };

    const render = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = st.alpha;
      const inkPts: number[] = [];
      const greenPts: number[][] = [[], [], [], []]; // chart-green, candle0..2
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
        const size = p.s * (t3 > 0.5 ? 0.8 : 1);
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
      draw(inkPts, INK, st.p3 > 0.4 ? st.ringAlpha * 0.8 : 0.9);
      draw(greenPts[0], GREEN);
      CANDLE.forEach((c, i) => draw(greenPts[i + 1], c));
      ctx.globalAlpha = 1;
    };

    const tick = () => render(gsap.ticker.time);
    gsap.ticker.add(tick);

    const finish = () => {
      html.style.overflow = '';
      getLenis()?.start();
      setGone(true);
    };

    const tl = gsap.timeline({ onComplete: finish });
    tl.to(st, { alpha: 1, duration: 0.7, ease: 'power1.out' }, 0)
      .to(captionRef.current, { opacity: 1, duration: 0.8, ease: 'power1.out' }, 0.3)
      // noise → signal
      .to(st, { p1: 1, duration: 1.5, ease: 'none' }, 0.9)
      // signal → mark
      .to(st, { p2: 1, duration: 1.3, ease: 'none' }, 2.6)
      .to(captionRef.current, { opacity: 0, duration: 0.4 }, 2.6)
      .fromTo(wordRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 3.4)
      .to(
        st,
        {
          counter: 100,
          duration: 4.0,
          ease: 'power1.inOut',
          onUpdate: () => {
            if (counterRef.current) counterRef.current.textContent = String(Math.round(st.counter)).padStart(3, '0');
          },
        },
        0.2
      )
      // hold the mark until the routed page has mounted
      .addPause(4.3, () => {
        const ready = () => document.querySelector('#main-content > *') !== null;
        const check = () => (ready() ? tl.resume() : (waitTimer = window.setTimeout(check, 80)));
        check();
      })
      // mark → coin (ring = hero disc border)
      .to(wordRef.current, { opacity: 0, y: -10, duration: 0.5, ease: 'power2.in' }, 4.35)
      .to(st, { p3: 1, duration: 1.2, ease: 'none' }, 4.4)
      .call(markIntroDone, [], 5.1)
      .to(root.querySelector('[data-meta]'), { opacity: 0, duration: 0.4 }, 5.0)
      .to(root, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.8, ease: 'power2.inOut' }, 5.2)
      .to(st, { ringAlpha: 0, duration: 0.8, ease: 'power2.inOut' }, 5.4);

    const skip = (e: KeyboardEvent | PointerEvent) => {
      if (e instanceof KeyboardEvent && !['Escape', 'Enter', ' '].includes(e.key)) return;
      if (tl.time() < 4.2) tl.seek(4.2);
    };
    window.addEventListener('keydown', skip);
    root.addEventListener('pointerdown', skip);

    return () => {
      window.clearTimeout(lenisTimer);
      window.clearTimeout(waitTimer);
      window.removeEventListener('keydown', skip);
      root.removeEventListener('pointerdown', skip);
      gsap.ticker.remove(tick);
      tl.kill();
      html.style.overflow = '';
      getLenis()?.start();
    };
  }, [gone]);

  if (gone) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] bg-white text-ink cursor-progress"
      role="status"
      aria-live="polite"
      aria-label="Loading Amartya Finance Society"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />

      <div
        ref={wordRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center opacity-0"
        style={{ marginTop: 'min(16vh, 150px)' }}
      >
        <span className="font-display text-[clamp(22px,2.6vw,34px)] font-normal tracking-[0.28em] text-ink">AMARTYA</span>
      </div>

      <div data-meta className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-[var(--gutter)] pb-6 text-[13px] text-mute">
        <p ref={captionRef} className="opacity-0">
          Finding the signal in the noise
        </p>
        <span>
          <span ref={counterRef} className="tabular-nums text-ink">000</span>
          <span className="text-green">%</span>
        </span>
      </div>
    </div>
  );
}
