import type { ReactNode } from 'react';
import type { EventStatus, EventKind } from '@/content/events';

/* Hairline mono pills — the ledger's small data marks. */
const pillBase =
  'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] leading-none whitespace-nowrap';

export interface StatusBadgeProps {
  status: EventStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const map: Record<EventStatus, { style: string; dot: string; label: string }> = {
    upcoming: {
      style: 'border-green/35 bg-mint text-green',
      dot: 'bg-green',
      label: 'Upcoming',
    },
    live: {
      style: 'border-green bg-green text-white',
      dot: 'bg-white animate-pulse',
      label: 'Live now',
    },
    past: {
      style: 'border-line bg-transparent text-mute',
      dot: 'bg-mute-2',
      label: 'Past',
    },
  };
  const s = map[status];

  return (
    <span className={`${pillBase} ${s.style} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export interface KindBadgeProps {
  kind: EventKind | string;
  className?: string;
}

const kindLabels: Record<EventKind, string> = {
  bootcamp: 'Bootcamp',
  workshop: 'Workshop',
  competition: 'Competition',
  'speaker-session': 'Speaker session',
  'case-study': 'Case study',
};

export function KindBadge({ kind, className = '' }: KindBadgeProps) {
  const display = kind in kindLabels ? kindLabels[kind as EventKind] : kind;

  return (
    <span className={`${pillBase} border-line bg-transparent text-graphite ${className}`}>
      {display}
    </span>
  );
}

export interface GenericBadgeProps {
  children: ReactNode;
  variant?: 'subtle' | 'accent' | 'brand';
  className?: string;
}

export function Badge({
  children,
  variant = 'subtle',
  className = '',
}: GenericBadgeProps) {
  const variants = {
    subtle: 'border-line bg-transparent text-graphite',
    accent: 'border-green/30 bg-mint text-green',
    brand: 'border-ink bg-ink text-white',
  };

  return (
    <span className={`${pillBase} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
