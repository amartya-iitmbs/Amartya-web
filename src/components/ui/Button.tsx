import type { ButtonHTMLAttributes, AnchorHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'inverse';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Fully rounded instead of the 16px rounded-rect. */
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

/**
 * The primary button carries the signature "lifted from below" inset edge:
 * a solid darker lip under the fill, which compresses on press.
 */
const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-on-brand font-semibold shadow-[inset_0_-4px_0_0_var(--color-orange-700),0_1px_2px_rgb(11_46_51_/_0.08),0_4px_10px_-2px_rgb(11_46_51_/_0.10)] hover:bg-orange-400 active:translate-y-[2px] active:shadow-[inset_0_-1px_0_0_var(--color-orange-700),0_1px_2px_rgb(11_46_51_/_0.08)]',
  secondary:
    'bg-paper text-default font-medium border border-hairline shadow-[0_1px_2px_rgb(11_46_51_/_0.05),0_4px_10px_-4px_rgb(11_46_51_/_0.08)] hover:border-teal-500/50 hover:text-teal-700 active:translate-y-[1px]',
  outline:
    'bg-transparent text-default font-medium border border-hairline hover:bg-mist hover:border-teal-500/40 active:translate-y-[1px]',
  ghost: 'bg-transparent text-muted font-medium hover:text-default hover:bg-mist',
  inverse:
    'bg-paper text-default font-semibold shadow-[0_1px_2px_rgb(0_0_0_/_0.08),0_6px_16px_-6px_rgb(0_0_0_/_0.25)] hover:bg-mint-100 active:translate-y-[1px]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-4 py-2 text-sm',
  md: 'min-h-[44px] px-5 py-2.5 text-[15px]',
  lg: 'min-h-[52px] px-7 py-3 text-[17px]',
};

const baseClass =
  'inline-flex items-center justify-center gap-2 cursor-pointer text-center no-underline select-none transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50 disabled:pointer-events-none disabled:active:translate-y-0';

export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    pill = false,
    className = '',
    children,
    ...rest
  } = props;

  const shape = pill ? 'rounded-full' : 'rounded-2xl';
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
