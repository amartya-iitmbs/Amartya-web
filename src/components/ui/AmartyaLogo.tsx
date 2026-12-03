/** Amartya mark — three rising candlesticks in the logo greens. */
export function AmartyaLogo({ className = 'h-8 w-8', mono = false }: { className?: string; mono?: boolean }) {
  const c1 = mono ? 'currentColor' : '#4c9367';
  const c2 = mono ? 'currentColor' : '#1a5a48';
  const c3 = mono ? 'currentColor' : '#1c634d';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="none">
      {/* left candle */}
      <rect x="13" y="27" width="7" height="16" fill={c1} />
      <rect x="16" y="22" width="1.2" height="26" fill={c1} />
      {/* middle candle */}
      <rect x="28.5" y="19" width="7" height="22" fill={c2} />
      <rect x="31.4" y="13" width="1.2" height="33" fill={c2} />
      {/* right candle */}
      <rect x="44" y="9" width="7" height="31" fill={c3} />
      <rect x="46.9" y="4" width="1.2" height="42" fill={c3} />
      {/* baseline */}
      <rect x="9" y="53" width="46" height="1" fill={mono ? 'currentColor' : '#0a0c0b'} opacity="0.5" />
    </svg>
  );
}
