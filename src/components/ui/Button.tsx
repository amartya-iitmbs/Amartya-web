import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'inverse';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  className?: string;
  children?: ReactNode;
}

export type ButtonAsButtonProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    href?: undefined;
    to?: undefined;
  };

export type ButtonAsLinkProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & {
    href: string;
    to?: undefined;
  };

export type ButtonAsRouterLinkProps = BaseProps & {
  to: string;
  href?: undefined;
};

export type ButtonProps =
  | ButtonAsButtonProps
  | ButtonAsLinkProps
  | ButtonAsRouterLinkProps;

/* Ledger & Ink: ink is the default action, green answers on hover.
   `inverse` is for use on dark (bg-ink) sections. */
const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-paper border border-ink hover:bg-green hover:border-green',
  secondary:
    'bg-paper-2 text-ink border border-line hover:border-ink hover:bg-paper',
  outline:
    'bg-transparent text-ink border border-ink/25 hover:border-ink hover:bg-ink hover:text-paper',
  ghost: 'bg-transparent text-graphite border border-transparent hover:text-ink hover:bg-paper-2',
  inverse:
    'bg-paper text-ink border border-paper hover:bg-green hover:border-green hover:text-paper',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-5 py-2 text-[12.5px]',
  md: 'min-h-[46px] px-6 py-2.5 text-[13px]',
  lg: 'min-h-[52px] px-8 py-3 text-[14px]',
};

const baseClass =
  'inline-flex items-center justify-center gap-2.5 cursor-pointer text-center font-medium tracking-[0.02em] no-underline select-none transition-colors duration-500 ease-[var(--ease-editorial)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-green disabled:opacity-45 disabled:pointer-events-none';

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    pill = true,
    className = '',
    children,
    ...rest
  } = props;

  const shape = pill ? 'rounded-full' : 'rounded-[4px]';
  const combinedClass = `${baseClass} ${shape} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  if ('to' in props && props.to) {
    return (
      <Link to={props.to} className={combinedClass}>
        {children}
      </Link>
    );
  }

  if ('href' in props && props.href) {
    const isMail = props.href.startsWith('mailto:');
    const isExternal = props.href.startsWith('http') || isMail;
    return (
      <a
        href={props.href}
        className={combinedClass}
        target={isExternal && !isMail ? '_blank' : undefined}
        rel={isExternal && !isMail ? 'noopener noreferrer' : undefined}
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
        {isExternal && !isMail && (
          <span className="sr-only"> (opens in new tab)</span>
        )}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={combinedClass}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
