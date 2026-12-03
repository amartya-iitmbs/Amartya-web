import type { HTMLAttributes, ReactNode } from 'react';

type CardTone = 'paper' | 'recessed' | 'float' | 'ink';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'section' | 'li';
  tone?: CardTone;
  interactive?: boolean;
}

/* Hairline ledger panels — square-ish (4px), no heavy shadows. */
const toneClasses: Record<CardTone, string> = {
  paper: 'bg-white border border-line text-ink',
  recessed: 'bg-paper-2 border border-line text-ink',
  float: 'bg-white border border-line text-ink shadow-[0_24px_48px_-32px_rgba(10,12,11,0.28)]',
  ink: 'bg-ink border border-line-dark text-white',
};

export function Card({
  children,
  className = '',
  as: Component = 'div',
  tone = 'paper',
  interactive = false,
  ...rest
}: CardProps) {
  const hover = interactive
    ? `transition-[transform,border-color] duration-500 ease-[var(--ease-editorial)] hover:-translate-y-0.5 ${
        tone === 'ink' ? 'hover:border-green-glow/60' : 'hover:border-ink/45'
      }`
    : '';

  return (
    <Component
      className={`rounded-[4px] ${toneClasses[tone]} ${hover} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
