import type { ReactNode, CSSProperties } from 'react';
import { Link } from 'react-router';

/* ─────────────────────────────────────────────────────────────────────
   Shared visual primitives. Every section composes from these so the site
   reads as one system. See DESIGN.md at repo root for the rules.
   ───────────────────────────────────────────────────────────────────── */

/** Headline whose lines slide up from behind a mask when scrolled into view. */
export function MaskLines({
  lines,
  as: Tag = 'h2',
  className = '',
  delayStep = 0.09,
  id,
}: {
  lines: ReactNode[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  delayStep?: number;
  id?: string;
}) {
  return (
    <Tag id={id} className={className}>
      {lines.map((line, i) => (
        <span
          key={i}
          className="line-mask"
          data-reveal="line"
          data-reveal-delay={String(i * delayStep || 0.001)}
        >
          <span className="line-mask-inner">{line}</span>
        </span>
      ))}
    </Tag>
  );
}

/** Underlined editorial CTA — internal route, hash, or external URL. */
export function TextCta({
  to,
  children,
  external = false,
  className = '',
  onClick,
}: {
  to: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  const cls = `link-under group inline-flex items-center gap-2 text-[14px] font-medium tracking-[-0.01em] ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      <span aria-hidden="true" className="inline-block transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:translate-x-1">
        →
      </span>
    </>
  );
  if (external || /^(https?:|mailto:)/.test(to)) {
    return (
      <a href={to} target={to.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className={cls} onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <Link to={to} className={cls} onClick={onClick}>
      {inner}
    </Link>
  );
}

/** Solid pill button (ink or green) with rolling label on hover. */
export function PillButton({
  children,
  tone = 'ink',
  type = 'button',
  onClick,
  disabled,
  className = '',
}: {
  children: string;
  tone?: 'ink' | 'green' | 'paper';
  type?: 'button' | 'submit';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const tones = {
    ink: 'bg-ink text-paper hover:bg-green',
    green: 'bg-green text-paper hover:bg-ink',
    paper: 'bg-paper text-ink hover:bg-green hover:text-paper',
  } as const;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-[48px] items-center justify-center rounded-full px-7 text-[13px] font-medium tracking-[0.02em] transition-colors duration-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${tones[tone]} ${className}`}
    >
      <span className="roll">
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </button>
  );
}

/** Circular hairline frame — the signature composition device. */
export function Disc({
  children,
  tone = 'light',
  className = '',
  style,
}: {
  children?: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`relative aspect-square ${tone === 'dark' ? 'disc-dark' : 'disc'} ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Text set around a circle (SVG textPath), slowly rotating. */
export function CircleText({
  text,
  size = 160,
  className = '',
  spin = true,
}: {
  text: string;
  size?: number;
  className?: string;
  spin?: boolean;
}) {
  const id = `ct-${text.replace(/[^a-z]/gi, '').slice(0, 12)}-${size}`;
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className={`${spin ? 'spin-slow' : ''} ${className}`} aria-hidden="true">
      <defs>
        <path id={id} d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
      </defs>
      <text className="t-label" style={{ fontSize: 11, letterSpacing: '0.32em' }} fill="currentColor">
        <textPath href={`#${id}`}>{text}</textPath>
      </text>
    </svg>
  );
}

/** Infinite horizontal marquee. Children are rendered twice for a seamless loop. */
export function Marquee({
  children,
  speed = 40,
  className = '',
}: {
  children: ReactNode;
  speed?: number;
  className?: string;
}) {
  return (
    <div className={`marquee overflow-hidden ${className}`}>
      <div className="marquee-track" style={{ '--marquee-speed': `${speed}s` } as CSSProperties}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
