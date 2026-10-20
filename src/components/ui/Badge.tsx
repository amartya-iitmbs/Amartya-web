import type { ReactNode } from 'react';
import type { EventStatus, EventKind } from '@/content/events';

const pillBase =
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-medium leading-none';

export interface StatusBadgeProps {
  status: EventStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const map: Record<EventStatus, { style: string; dot: string; label: string }> = {
    upcoming: {
      style: 'bg-mint-100 border border-teal-500/30 text-teal-700',
      dot: 'bg-teal-700',
      label: 'Upcoming',
    },
    live: {
      style: 'bg-brand/20 border border-brand text-orange-700',
      dot: 'bg-orange-700 animate-pulse',
      label: 'Live now',
    },
    past: {
      style: 'bg-mist border border-hairline text-muted',
      dot: 'bg-subtle-ink',
      label: 'Past',
    },
  };
  const s = map[status];

  return (
    <span className={`${pillBase} ${s.style} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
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
    <span
      className={`${pillBase} bg-paper border border-hairline text-muted ${className}`}
    >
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
    subtle: 'bg-paper border border-hairline text-muted',
    accent: 'bg-mint-100 border border-teal-500/30 text-teal-700',
    brand: 'bg-brand/15 border border-brand/40 text-orange-700',
  };

  return (
    <span className={`${pillBase} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
