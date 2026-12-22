import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { MaskLines } from '@/components/fx/primitives';
import { siteConfig } from '@/config/site';
import { useContacts } from '@/lib/content';

export function JoinSection() {
  const contacts = useContacts();
  const [opened, setOpened] = useState(false);
  return (
    <section
      id="join"
      aria-labelledby="join-heading"
      className="tex-grain relative overflow-hidden bg-paper px-[var(--gutter)] py-[clamp(88px,10vw,160px)] text-center text-ink"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 aspect-square w-[min(160vw,1320px)] -translate-x-1/2 rounded-full border border-green/20"
      />
      <div className="relative z-10">
        <p className="mb-6 text-sm font-medium text-green">Society membership</p>
        <MaskLines
          id="join-heading"
          lines={[<><em className="text-green">Enter</em> the Ledger</>]}
          className="t-display text-[clamp(42px,9vw,148px)]"
        />
        <p className="t-body mx-auto mt-7 max-w-[29rem] text-graphite">
          Join Amartya at any stage of your IIT Madras BS Degree.
          Sign in to Google to complete the official membership form.
        </p>
        <div className="mx-auto mt-8 max-w-[640px]">
          <a
            href={siteConfig.membershipUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-3 rounded-full bg-green px-6 text-sm font-medium text-paper transition-colors hover:bg-ink"
          >
            Register in Google Forms <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          {/* Google requires sign-in. Keep the external route available even
              when the browser restricts access to the embedded account. */}
          <details
            className="group mt-4"
            onToggle={(event) => { if (event.currentTarget.open) setOpened(true); }}
          >
            <summary className="mx-auto flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-sm text-green hover:text-ink [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Show form on this page</span>
              <span className="hidden group-open:inline">Hide membership form</span>
              <ChevronDown size={16} className="transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            {opened && (
              <iframe
                src={siteConfig.membershipEmbedUrl}
                title="Amartya Finance Society membership form"
                width="640"
                height="1200"
                loading="lazy"
                className="mt-4 block w-full rounded-lg border-0 bg-white [color-scheme:light]"
              />
            )}
          </details>
        </div>
        <p className="mt-9 text-sm text-graphite">
          Questions?{' '}
          <a className="link-under text-ink [overflow-wrap:anywhere]" href={`mailto:${contacts.email}`}>Email Amartya</a>
        </p>
      </div>
    </section>
  );
}
