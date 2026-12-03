import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/animations';

/**
 * BrushReveal — cursor-driven ink-brush mask that uncovers a hidden layer of
 * money: rupee and dollar coins, bitcoin, ancient punch-marked karshapanas,
 * banknotes, share certificates, candlestick and line charts.
 *
 * Pipeline per frame (2D canvas, DPR capped):
 *   1. mask   ← decay (destination-out) + soft bristle stamps along the pointer path
 *   2. view   ← mask, then `source-in` the tiled glyph pattern (with slow scroll parallax)
 * The loop sleeps once the mask has fully faded, so idle cost is zero.
 */

type Variant = 'light' | 'dark';

export interface BrushRevealProps {
  variant?: Variant;
  /** 'fixed' covers the viewport; 'contained' fills the nearest positioned parent. */
  mode?: 'fixed' | 'contained';
  /** Brush radius in CSS px. */
  radius?: number;
  className?: string;
}

const TILE = 640;

/* ── seeded RNG so the pattern is stable between renders ── */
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

interface Palette { ink: string; soft: string; accent: string; accentFill: string; paper: string }

const PALETTES: Record<Variant, Palette> = {
  light: { ink: '#0a0c0b', soft: 'rgba(10,12,11,0.55)', accent: '#1c634d', accentFill: 'rgba(28,99,77,0.10)', paper: '#ffffff' },
  dark: { ink: '#f4f6f3', soft: 'rgba(244,246,243,0.55)', accent: '#7fc29b', accentFill: 'rgba(127,194,155,0.12)', paper: '#0a0c0b' },
};

/* ─────────────── Glyphs (drawn centred at 0,0, ~size px wide) ─────────────── */
type Glyph = (c: CanvasRenderingContext2D, s: number, p: Palette, r: () => number) => void;

function coin(c: CanvasRenderingContext2D, s: number, p: Palette, symbol: string, accent: boolean) {
  const R = s / 2;
  c.lineWidth = 1.4;
  c.strokeStyle = accent ? p.accent : p.ink;
  c.fillStyle = accent ? p.accentFill : 'transparent';
  c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill(); c.stroke();
  c.lineWidth = 0.9;
  c.beginPath(); c.arc(0, 0, R * 0.82, 0, Math.PI * 2); c.stroke();
  // reeded edge
  c.lineWidth = 0.7;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86);
    c.lineTo(Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97);
    c.stroke();
  }
  c.fillStyle = accent ? p.accent : p.ink;
  c.font = `300 ${Math.round(R * 1.05)}px "Fraunces Variable", Georgia, serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(symbol, 0, R * 0.04);
}

const rupeeCoin: Glyph = (c, s, p) => coin(c, s, p, '₹', true);
const dollarCoin: Glyph = (c, s, p) => coin(c, s, p, '$', false);
const bitcoin: Glyph = (c, s, p) => {
  const R = s / 2;
  c.lineWidth = 1.4; c.strokeStyle = p.ink;
  c.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * R, y = Math.sin(a) * R;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  c.beginPath(); c.arc(0, 0, R * 0.78, 0, Math.PI * 2); c.stroke();
  c.fillStyle = p.ink;
  c.font = `500 ${Math.round(R * 1.0)}px "Inter Variable", system-ui, sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('₿', 0, R * 0.04);
};

/* Ancient punch-marked karshapana: irregular slab with sun, wheel and hill marks */
const karshapana: Glyph = (c, s, p, r) => {
  const R = s / 2;
  c.lineWidth = 1.3; c.strokeStyle = p.ink; c.fillStyle = p.accentFill;
  c.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = R * (0.82 + r() * 0.18);
    const x = Math.cos(a) * rr * 1.1, y = Math.sin(a) * rr * 0.85;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 1;
  // sun: circle with rays
  c.beginPath(); c.arc(-R * 0.35, -R * 0.15, R * 0.14, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    c.beginPath();
    c.moveTo(-R * 0.35 + Math.cos(a) * R * 0.2, -R * 0.15 + Math.sin(a) * R * 0.2);
    c.lineTo(-R * 0.35 + Math.cos(a) * R * 0.3, -R * 0.15 + Math.sin(a) * R * 0.3);
    c.stroke();
  }
  // six-armed wheel
  c.beginPath(); c.arc(R * 0.35, -R * 0.1, R * 0.17, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    c.beginPath(); c.moveTo(R * 0.35, -R * 0.1);
    c.lineTo(R * 0.35 + Math.cos(a) * R * 0.17, -R * 0.1 + Math.sin(a) * R * 0.17); c.stroke();
  }
  // three-arched hill (chaitya)
  for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.arc(i * R * 0.16, R * 0.38, R * 0.08, Math.PI, 0); c.stroke();
  }
  c.beginPath(); c.moveTo(-R * 0.3, R * 0.38); c.lineTo(R * 0.3, R * 0.38); c.stroke();
};

/* Banknote: rectangle with guilloche oval, denomination and serial lines */
const banknote: Glyph = (c, s, p) => {
  const w = s * 1.7, h = s * 0.8;
  c.lineWidth = 1.3; c.strokeStyle = p.ink;
  c.strokeRect(-w / 2, -h / 2, w, h);
  c.lineWidth = 0.7;
  c.strokeRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12);
  c.strokeStyle = p.accent;
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.ellipse(-w * 0.18, 0, h * 0.28 - i * 3, h * 0.32 - i * 2.4, 0, 0, Math.PI * 2); c.stroke();
  }
  c.fillStyle = p.ink;
  c.font = `300 ${Math.round(h * 0.42)}px "Fraunces Variable", Georgia, serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('₹500', w * 0.2, -h * 0.06);
  c.strokeStyle = p.soft; c.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(w * 0.02, h * (0.2 + i * 0.07)); c.lineTo(w * 0.4, h * (0.2 + i * 0.07)); c.stroke();
  }
};

/* Share certificate paper with folded corner, lines and seal */
const certificate: Glyph = (c, s, p) => {
  const w = s * 0.95, h = s * 1.25, f = s * 0.18;
  c.lineWidth = 1.3; c.strokeStyle = p.ink; c.fillStyle = p.paper;
  c.beginPath();
  c.moveTo(-w / 2, -h / 2); c.lineTo(w / 2 - f, -h / 2); c.lineTo(w / 2, -h / 2 + f);
  c.lineTo(w / 2, h / 2); c.lineTo(-w / 2, h / 2); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(w / 2 - f, -h / 2); c.lineTo(w / 2 - f, -h / 2 + f); c.lineTo(w / 2, -h / 2 + f); c.stroke();
  c.lineWidth = 0.8; c.strokeStyle = p.soft;
  c.font = `500 ${Math.round(s * 0.11)}px ui-monospace, monospace`;
  c.fillStyle = p.ink; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillText('SHARES', -w / 2 + 10, -h / 2 + s * 0.2);
  for (let i = 0; i < 6; i++) {
    const y = -h / 2 + s * 0.34 + i * s * 0.11;
    c.beginPath(); c.moveTo(-w / 2 + 10, y); c.lineTo(w / 2 - 10 - (i % 2) * 18, y); c.stroke();
  }
  c.strokeStyle = p.accent; c.lineWidth = 1.1;
  c.beginPath(); c.arc(w / 2 - s * 0.2, h / 2 - s * 0.2, s * 0.11, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(w / 2 - s * 0.2, h / 2 - s * 0.2, s * 0.07, 0, Math.PI * 2); c.stroke();
};

/* Candlestick chart */
const candles: Glyph = (c, s, p, r) => {
  const n = 7, gap = s * 1.4 / n;
  let y = 0;
  for (let i = 0; i < n; i++) {
    const x = -s * 0.7 + i * gap + gap / 2;
    const up = r() > 0.42;
    const body = s * (0.12 + r() * 0.22);
    y += (up ? -1 : 1) * s * 0.08;
    const wick = body + s * (0.08 + r() * 0.12);
    c.strokeStyle = up ? p.accent : p.ink;
    c.fillStyle = up ? p.accent : p.paper;
    c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(x, y - wick / 2); c.lineTo(x, y + wick / 2); c.stroke();
    c.fillRect(x - gap * 0.28, y - body / 2, gap * 0.56, body);
    c.strokeRect(x - gap * 0.28, y - body / 2, gap * 0.56, body);
  }
};

/* Rising line chart with axis + arrow */
const lineChart: Glyph = (c, s, p, r) => {
  const w = s * 1.5, h = s * 0.9;
  c.strokeStyle = p.soft; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(-w / 2, h / 2); c.lineTo(w / 2, h / 2); c.stroke();
  c.strokeStyle = p.ink; c.lineWidth = 1.5; c.beginPath();
  const pts = 9; let lx = 0, ly = 0;
  for (let i = 0; i < pts; i++) {
    const x = -w / 2 + 6 + (i / (pts - 1)) * (w - 18);
    const trend = h / 2 - 8 - (i / (pts - 1)) * (h - 22);
    const yy = trend + (r() - 0.5) * h * 0.28;
    if (i === 0) c.moveTo(x, yy); else c.lineTo(x, yy);
    lx = x; ly = yy;
  }
  c.stroke();
  c.fillStyle = p.accent; c.beginPath(); c.arc(lx, ly, 3.2, 0, Math.PI * 2); c.fill();
};

/* Ticker tape fragment */
const ticker: Glyph = (c, s, p, r) => {
  const syms = ['NIFTY ▲', 'SENSEX ▲', 'BTC ▲', 'INR/USD', 'RELIANCE ▼', 'GOLD ▲'];
  const t = syms[Math.floor(r() * syms.length)];
  c.font = `500 ${Math.round(s * 0.2)}px ui-monospace, monospace`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = t.includes('▼') ? p.ink : p.accent;
  c.fillText(t, 0, -s * 0.06);
  c.fillStyle = p.soft;
  c.font = `400 ${Math.round(s * 0.15)}px ui-monospace, monospace`;
  c.fillText(`${(r() * 4).toFixed(2)}%`, 0, s * 0.16);
};

/* Big standalone currency sign */
const bigSign = (sym: string): Glyph => (c, s, p) => {
  c.fillStyle = 'transparent'; c.strokeStyle = p.ink; c.lineWidth = 1.1;
  c.font = `200 ${Math.round(s * 1.15)}px "Fraunces Variable", Georgia, serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.strokeText(sym, 0, 0);
};

const GLYPHS: { g: Glyph; size: [number, number]; weight: number }[] = [
  { g: rupeeCoin, size: [54, 84], weight: 3 },
  { g: dollarCoin, size: [48, 72], weight: 2 },
  { g: bitcoin, size: [46, 66], weight: 2 },
  { g: karshapana, size: [60, 84], weight: 2 },
  { g: banknote, size: [56, 72], weight: 2 },
  { g: certificate, size: [56, 72], weight: 1.5 },
  { g: candles, size: [64, 90], weight: 2 },
  { g: lineChart, size: [60, 84], weight: 1.5 },
  { g: ticker, size: [70, 90], weight: 1.5 },
  { g: bigSign('₹'), size: [70, 110], weight: 1.5 },
  { g: bigSign('$'), size: [60, 90], weight: 1 },
  { g: bigSign('€'), size: [56, 80], weight: 0.6 },
  { g: bigSign('¥'), size: [56, 80], weight: 0.6 },
];

function pickGlyph(r: () => number) {
  const total = GLYPHS.reduce((a, b) => a + b.weight, 0);
  let t = r() * total;
  for (const g of GLYPHS) { t -= g.weight; if (t <= 0) return g; }
  return GLYPHS[0];
}

/** Render one seamless tile of scattered glyphs (jittered grid, wrapped edges). */
function buildTile(variant: Variant, dpr: number): HTMLCanvasElement {
  const p = PALETTES[variant];
  const tile = document.createElement('canvas');
  tile.width = Math.round(TILE * dpr);
  tile.height = Math.round(TILE * dpr);
  const c = tile.getContext('2d');
  if (!c) return tile;
  c.scale(dpr, dpr);
  const r = rng(variant === 'light' ? 1947 : 1991);
  const cells = 4;
  const cell = TILE / cells;
  for (let gy = 0; gy < cells; gy++) {
    for (let gx = 0; gx < cells; gx++) {
      const g = pickGlyph(r);
      const s = g.size[0] + r() * (g.size[1] - g.size[0]);
      const x = gx * cell + cell * (0.25 + r() * 0.5) + (gy % 2) * cell * 0.25;
      const y = gy * cell + cell * (0.25 + r() * 0.5);
      const rot = (r() - 0.5) * 0.9;
      const seed = r() * 1e9;
      // draw at wrapped offsets so the tile stays seamless
      for (const ox of [-TILE, 0, TILE]) {
        for (const oy of [-TILE, 0, TILE]) {
          const cx = x + ox, cy = y + oy;
          if (cx < -s * 1.2 || cx > TILE + s * 1.2 || cy < -s * 1.2 || cy > TILE + s * 1.2) continue;
          c.save();
          c.translate(cx, cy);
          c.rotate(rot);
          g.g(c, s, p, rng(seed));
          c.restore();
        }
      }
    }
  }
  return tile;
}

/** Clear any element marked `data-brush-exclude` (circles become ellipses). */
function clearExcluded(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, dpr: number) {
  const els = document.querySelectorAll<HTMLElement>('[data-brush-exclude]');
  if (!els.length) return;
  const origin = canvas.getBoundingClientRect();
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  els.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < origin.top || r.top > origin.bottom || r.width === 0) return;
    const x = (r.left - origin.left) * dpr;
    const y = (r.top - origin.top) * dpr;
    const w = r.width * dpr;
    const h = r.height * dpr;
    ctx.beginPath();
    if (getComputedStyle(el).borderRadius.startsWith('50%') || el.classList.contains('disc') || el.dataset.brushExclude === 'circle') {
      ctx.ellipse(x + w / 2, y + h / 2, w / 2 + 2, h / 2 + 2, 0, 0, Math.PI * 2);
    } else {
      ctx.rect(x, y, w, h);
    }
    ctx.fill();
  });
  ctx.restore();
}

export function BrushReveal({
  variant = 'light',
  mode = 'fixed',
  radius = 70,
  strength = 0.4,
  className = '',
}: BrushRevealProps & { strength?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    // Hover-capable pointers get the full effect; touch gets it while dragging.
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const mask = document.createElement('canvas');
    const mctx = mask.getContext('2d');
    if (!mctx) return;

    let tile: HTMLCanvasElement | null = null;
    let pattern: CanvasPattern | null = null;
    let w = 0, h = 0, rectLeft = 0, rectTop = 0;
    let raf = 0;
    let running = false;
    let idleFrames = 0;
    let visible = true;

    const pts: { x: number; y: number }[] = [];
    let last: { x: number; y: number } | null = null;

    const resize = () => {
      // contained: the canvas sits in an absolute wrapper and sticks to the
      // viewport, so it never exceeds one screen in height
      const host = mode === 'fixed' ? null : canvas.parentElement?.parentElement;
      w = host ? host.clientWidth : window.innerWidth;
      h = host ? Math.min(host.clientHeight, window.innerHeight) : window.innerHeight;
      for (const cv of [canvas, mask]) {
        cv.width = Math.max(1, Math.round(w * dpr));
        cv.height = Math.max(1, Math.round(h * dpr));
      }
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    const ensurePattern = () => {
      if (!tile) tile = buildTile(variant, dpr);
      if (!pattern) pattern = ctx.createPattern(tile, 'repeat');
    };

    const stamp = (x: number, y: number, speed: number) => {
      const rad = radius * (0.75 + Math.min(speed, 40) / 80);
      const g = mctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(0,0,0,0.9)');
      g.addColorStop(0.55, 'rgba(0,0,0,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      mctx.fillStyle = g;
      mctx.beginPath(); mctx.arc(x, y, rad, 0, Math.PI * 2); mctx.fill();
      // bristles: ragged dry-brush edge
      mctx.fillStyle = 'rgba(0,0,0,0.35)';
      for (let i = 0; i < 6; i++) {
        const a = Math.random() * Math.PI * 2;
        const d = rad * (0.6 + Math.random() * 0.45);
        mctx.beginPath();
        mctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + Math.random() * rad * 0.12, 0, Math.PI * 2);
        mctx.fill();
      }
    };

    const frame = () => {
      raf = 0;
      if (!visible) { running = false; return; }
      ensurePattern();

      // 1. decay mask
      mctx.globalCompositeOperation = 'destination-out';
      mctx.fillStyle = 'rgba(0,0,0,0.07)';
      mctx.fillRect(0, 0, w, h);
      mctx.globalCompositeOperation = 'source-over';

      // 2. paint new strokes (interpolated so fast moves stay continuous)
      if (pts.length) {
        idleFrames = 0;
        for (const pt of pts) {
          if (last) {
            const dx = pt.x - last.x, dy = pt.y - last.y;
            const dist = Math.hypot(dx, dy);
            const steps = Math.max(1, Math.floor(dist / (radius * 0.35)));
            for (let i = 1; i <= steps; i++) stamp(last.x + (dx * i) / steps, last.y + (dy * i) / steps, dist);
          } else {
            stamp(pt.x, pt.y, 0);
          }
          last = pt;
        }
        pts.length = 0;
      } else {
        idleFrames++;
      }

      // 3. composite: mask ∩ pattern
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = strength;
      ctx.drawImage(mask, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-in';
      if (pattern) {
        const parallax = mode === 'fixed' ? (window.scrollY * 0.18 * dpr) % (TILE * dpr) : 0;
        ctx.save();
        ctx.translate(0, -parallax);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, parallax, canvas.width, canvas.height);
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
      clearExcluded(ctx, canvas, dpr);

      // ~2.5s of no input: mask is fully decayed → sleep
      if (idleFrames > 100) { running = false; last = null; return; }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!running) { running = true; raf = requestAnimationFrame(frame); }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && e.buttons === 0 && e.type !== 'pointermove') return;
      let x = e.clientX, y = e.clientY;
      if (mode === 'contained') {
        const rect = canvas.getBoundingClientRect();
        rectLeft = rect.left; rectTop = rect.top;
        x -= rectLeft; y -= rectTop;
        if (x < -radius || y < -radius || x > w + radius || y > h + radius) return;
      }
      pts.push({ x, y });
      wake();
    };
    const onLeave = () => { last = null; };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && pts.length) wake();
    });
    io.observe(canvas);

    resize();
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);
    // fonts affect glyph rendering — rebuild the tile once they are ready
    document.fonts?.ready.then(() => { tile = null; pattern = null; });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
    };
  }, [variant, mode, radius, strength]);

  if (mode === 'fixed') {
    return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none fixed inset-0 ${className}`} />;
  }
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <canvas ref={canvasRef} className="sticky top-0 block" />
    </div>
  );
}
