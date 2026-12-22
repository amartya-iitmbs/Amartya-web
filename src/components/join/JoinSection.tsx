import { ArrowUpRight } from 'lucide-react';
import { MaskLines } from '@/components/fx/primitives';
import { siteConfig } from '@/config/site';
import { useContacts } from '@/lib/content';

export function JoinSection() {
  const contacts = useContacts();
  return (
    <section
      id="join"
      aria-labelledby="join-heading"
      className="tex-grain tex-grain-dark relative overflow-hidden bg-ink px-[var(--gutter)] py-[clamp(88px,10vw,160px)] text-center text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 aspect-square w-[min(160vw,1320px)] -translate-x-1/2 rounded-full border border-white/15"
      />
      <div className="relative z-10">
        <p className="mb-6 text-sm font-medium text-green-glow">Society membership</p>
        <MaskLines
          id="join-heading"
          lines={[<><em className="text-green-glow">Enter</em> the Ledger</>]}
          className="t-display text-[clamp(42px,9vw,148px)]"
        />
        <p className="t-body mx-auto mt-7 max-w-[29rem] text-white/85">
          Join Amartya at any stage of your IIT Madras BS Degree.
          Sign in to Google to complete the official membership form.
        </p>
        <a
          href={siteConfig.membershipUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-6 text-sm font-medium text-ink transition-colors hover:bg-green-glow"
        >
          Register in Google Forms <ArrowUpRight size={16} aria-hidden="true" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <p className="mt-9 text-sm text-white/80">
          Questions?{' '}
          <a className="link-under text-white [overflow-wrap:anywhere]" href={`mailto:${contacts.email}`}>Email Amartya</a>
        </p>
      </div>
    </section>
  );
}
