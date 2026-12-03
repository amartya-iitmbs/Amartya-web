export type FinanceMarkKind = 'candles' | 'sparkline' | 'ledger' | 'curve';

export interface FinanceMarkProps {
  kind: FinanceMarkKind;
  className?: string;
  title?: string;
}

/**
 * Engraved hairline finance marks. Strokes use `currentColor` (ink by
 * default) on a transparent ground; the single green mark is the accent.
 */
export function FinanceMark({ kind, className = '', title }: FinanceMarkProps) {
  const common = {
    className,
    viewBox: '0 0 120 120',
    fill: 'none',
    role: title ? ('img' as const) : undefined,
    'aria-hidden': title ? undefined : true,
    xmlns: 'http://www.w3.org/2000/svg',
  };

  switch (kind) {
    case 'candles':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <g stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
            <line x1="26" y1="28" x2="26" y2="44" />
            <line x1="26" y1="76" x2="26" y2="92" />
            <line x1="52" y1="22" x2="52" y2="82" />
            <line x1="78" y1="38" x2="78" y2="54" />
            <line x1="78" y1="82" x2="78" y2="98" />
            <line x1="100" y1="18" x2="100" y2="74" />
          </g>
          <rect x="20" y="44" width="12" height="32" stroke="currentColor" strokeWidth="1.1" />
          <rect x="46" y="34" width="12" height="30" className="fill-green" />
          <rect x="72" y="54" width="12" height="28" stroke="currentColor" strokeWidth="1.1" />
          <rect x="94" y="30" width="12" height="26" fill="currentColor" />
        </svg>
      );
    case 'sparkline':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <circle cx="60" cy="60" r="44" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
          <circle cx="60" cy="60" r="36" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="1 3" />
          <polyline
            points="12,84 32,70 48,78 66,46 82,56 100,26 110,34"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="100" cy="26" r="3.5" className="fill-green" />
        </svg>
      );
    case 'ledger':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <g stroke="currentColor" strokeOpacity="0.16" strokeWidth="1">
            <line x1="12" y1="36" x2="108" y2="36" />
            <line x1="12" y1="56" x2="108" y2="56" />
            <line x1="12" y1="76" x2="108" y2="76" />
            <line x1="12" y1="96" x2="108" y2="96" />
            <line x1="86" y1="18" x2="86" y2="104" />
          </g>
          <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round">
            <line x1="18" y1="30" x2="64" y2="30" />
            <line x1="18" y1="50" x2="76" y2="50" />
            <line x1="18" y1="70" x2="52" y2="70" />
            <line x1="18" y1="90" x2="68" y2="90" />
          </g>
          <g className="stroke-green" strokeWidth="1.5" strokeLinecap="round">
            <line x1="92" y1="50" x2="102" y2="50" />
            <line x1="92" y1="70" x2="100" y2="70" />
          </g>
        </svg>
      );
    case 'curve':
      return (
        <svg {...common}>
          {title && <title>{title}</title>}
          <g stroke="currentColor" strokeOpacity="0.35" strokeWidth="1">
            <line x1="14" y1="94" x2="106" y2="94" />
            <line x1="14" y1="94" x2="14" y2="22" />
          </g>
          <path
            d="M14 94 C 42 94, 58 38, 106 26"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="106" cy="26" r="3.5" className="fill-green" />
        </svg>
      );
  }
}
