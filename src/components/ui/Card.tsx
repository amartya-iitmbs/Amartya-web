import type { HTMLAttributes, ReactNode } from 'react';

type CardTone = 'paper' | 'recessed' | 'float' | 'ink';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'article' | 'section' | 'li';
  tone?: CardTone;
  /** Adds a lift on hover. Off for static panels. */
  interactive?: boolean;
}

const toneClasses: Record<CardTone, string> = {
  paper: 'bg-paper border border-hairline shadow-[0_1px_2px_rgb(11_46_51_/_0.05)]',
  recessed: 'bg-mist border border-hairline',
  float: 'bg-paper border border-hairline shadow-[0_10px_15px_-3px_rgb(11_46_51_/_0.10),0_4px_6px_-4px_rgb(11_46_51_/_0.07)]',
  ink: 'bg-ink-900 text-white border border-white/10',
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
    ? 'transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_18px_40px_-12px_rgb(11_46_51_/_0.16)]'
    : '';

  return (
    <Component
      className={`rounded-2xl ${toneClasses[tone]} ${hover} ${className}`}
      {...rest}
    >
      {children}
    </Component>
  );
}
