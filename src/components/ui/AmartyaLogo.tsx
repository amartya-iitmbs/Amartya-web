import { useDarkMode } from '@/lib/theme';
import { useId } from 'react';

/* ─────────────────────────────────────────────────────────────────────
   Amartya mark — the three rising candlesticks from the society's logo
   (public/favicon.svg), without the trend line or wordmark, for small
   places like the navbar and footer. Coordinates are the artwork's own.
   ───────────────────────────────────────────────────────────────────── */

const CANDLES = [
  { wick: [225, 218, 5, 90], body: [206, 235, 44, 58] },
  { wick: [316, 180, 4.5, 128], body: [297, 199, 43, 94] },
  { wick: [407, 129, 5, 179], body: [387, 148, 44, 144] },
] as const;

/** Lighter green at the top-left, deep green at the bottom-right — the artwork's sheen. */
const SHADES = [
  ['#6aa883', '#4c9367', '#2f7556'],
  ['#3f8566', '#1a5a48', '#0f3d2f'],
  ['#3a8a68', '#1c634d', '#0f3d2f'],
];

function Candles({ mono, idPrefix }: { mono: boolean; idPrefix: string }) {
  return (
    <>
      {!mono && (
        <defs>
          {SHADES.map((s, i) => (
            <linearGradient key={i} id={`${idPrefix}-c${i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={s[0]} />
              <stop offset="0.55" stopColor={s[1]} />
              <stop offset="1" stopColor={s[2]} />
            </linearGradient>
          ))}
        </defs>
      )}
      {CANDLES.map((c, i) => {
        const fill = mono ? 'currentColor' : `url(#${idPrefix}-c${i})`;
        const wickFill = mono ? 'currentColor' : SHADES[i][2];
        return (
          <g key={i}>
            <rect x={c.wick[0]} y={c.wick[1]} width={c.wick[2]} height={c.wick[3]} fill={wickFill} />
            <rect x={c.body[0]} y={c.body[1]} width={c.body[2]} height={c.body[3]} rx="1.5" fill={fill} />
          </g>
        );
      })}
    </>
  );
}

/** The candlestick mark alone — header, footer, small places. No baseline. */
export function AmartyaLogo({ className = 'h-8 w-8', mono = false }: { className?: string; mono?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const dark = useDarkMode();
  return (
    <svg viewBox="198 98 241 241" className={className} color={dark && !mono ? 'var(--color-green)' : undefined} aria-hidden="true" fill="none">
      <Candles mono={mono || dark} idPrefix={`am${id}`} />
    </svg>
  );
}

/** The full logo (as public/favicon.svg): candles with the trend line, the wordmark and "Finance Society". */
export function AmartyaEmblem({ className = 'w-40' }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <svg viewBox="120 112 400 340" className={className} role="img" aria-label="Amartya Finance Society">
      {/* trend line, behind the candles */}
      <line x1="146" y1="303" x2="480" y2="135" stroke="#224b45" strokeWidth="5.5" strokeLinecap="round" />
      <Candles mono={false} idPrefix={`em${id}`} />
      <text
        x="320"
        y="388"
        textAnchor="middle"
        fill="#1f4944"
        fontSize="58"
        fontWeight="600"
        letterSpacing="7"
        style={{ fontFamily: 'Inter Variable, Inter, system-ui, sans-serif' }}
      >
        AMARTYA
      </text>
      <text
        x="320"
        y="432"
        textAnchor="middle"
        fill="#1f4944"
        fontSize="20"
        fontWeight="500"
        letterSpacing="6"
        style={{ fontFamily: 'Inter Variable, Inter, system-ui, sans-serif' }}
      >
        FINANCE SOCIETY
      </text>
    </svg>
  );
}
