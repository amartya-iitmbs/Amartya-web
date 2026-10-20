import { cn } from '@/lib/utils';

/**
 * Ambient atmosphere for the whole app: a soft multi-point radial wash in the
 * brand's mint/teal with a faint apricot lift. Fixed behind every page, it gives
 * the light theme depth without touching any card, button or input.
 */
export const RadialBackground = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn('fixed inset-0 -z-10 pointer-events-none bg-page', className)}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{ background: 'var(--bg-ambient)' }}
      />
      {/* Grain keeps the large flat gradient from banding on wide screens */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
};
