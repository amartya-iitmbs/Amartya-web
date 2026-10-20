/**
 * FinanceMark — a small, flat, drawn-in-code graphic language for the site.
 *
 * These are NOT decorative blobs or icon-in-a-tinted-square tells: each is a
 * finance object (a candlestick column, a sparkline, a ledger grid, a yield
 * curve) drawn once in the brand's real colours, used large and with intent.
 * They stay crisp at any size and add almost nothing to the bundle.
 */
export type FinanceMarkKind = 'candles' | 'sparkline' | 'ledger' | 'curve';

export interface FinanceMarkProps {
  kind: FinanceMarkKind;
  className?: string;
  title?: string;
}

const INK = 'var(--c-ink)';
const ORANGE = 'var(--c-orange)';
const TEAL = 'var(--c-teal-dark)';
const MINT = 'var(--c-mint)';

export function FinanceMark({ kind, className = '', title }: FinanceMarkProps) {
  const common = {
    className,
    viewBox: '0 0 120 120',
    role: title ? ('img' as const) : undefined,
    'aria-hidden': title ? undefined : true,
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (kind) {
    case 'candles':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <rect x="0" y="0" width="120" height="120" fill={MINT} />
          {/* wicks */}
          <g stroke={INK} strokeWidth="2">
            <line x1="26" y1="30" x2="26" y2="92" />
            <line x1="52" y1="22" x2="52" y2="78" />
            <line x1="78" y1="40" x2="78" y2="100" />
            <line x1="104" y1="18" x2="104" y2="70" />
          </g>
          {/* bodies */}
          <rect x="18" y="44" width="16" height="34" fill={TEAL} />
          <rect x="44" y="34" width="16" height="30" fill={ORANGE} />
          <rect x="70" y="56" width="16" height="30" fill={TEAL} />
          <rect x="96" y="30" width="16" height="26" fill={ORANGE} />
        </svg>
      );
    case 'sparkline':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <rect x="0" y="0" width="120" height="120" fill={MINT} />
          <polyline
            points="8,86 28,72 44,80 62,48 80,58 100,24 112,34"
            fill="none"
            stroke={TEAL}
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="100" cy="24" r="6" fill={ORANGE} />
        </svg>
      );
    case 'ledger':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <rect x="0" y="0" width="120" height="120" fill={MINT} />
          <g fill={INK}>
            <rect x="16" y="24" width="52" height="7" />
            <rect x="16" y="44" width="72" height="7" />
            <rect x="16" y="64" width="40" height="7" />
            <rect x="16" y="84" width="60" height="7" />
          </g>
          <g fill={ORANGE}>
            <rect x="92" y="44" width="12" height="7" />
            <rect x="64" y="64" width="12" height="7" />
          </g>
        </svg>
      );
    case 'curve':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <rect x="0" y="0" width="120" height="120" fill={MINT} />
          <path
            d="M10 96 C 40 96, 56 40, 110 26"
            fill="none"
            stroke={ORANGE}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <g stroke={INK} strokeWidth="2" opacity="0.5">
            <line x1="10" y1="96" x2="110" y2="96" />
            <line x1="10" y1="96" x2="10" y2="20" />
          </g>
        </svg>
      );
  }
}
