import { MaskLines, TextCta } from '@/components/fx/primitives';
import { Button } from '@/components/ui/Button';
import { newsletter } from '@/config/newsletter';
import { isRouteLive } from '@/config/routes';

export function NewsletterSection() {
  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="grid items-center gap-7 border-y border-line bg-paper-2 px-[var(--gutter)] py-[clamp(40px,5vw,80px)] md:grid-cols-12 md:gap-10"
    >
      <div className="md:col-span-5">
        <p className="t-label mb-4 text-green">Amartya’s newsletter</p>
        <MaskLines
          id="newsletter-heading"
          lines={[<>Market <em className="text-green">Pulse</em></>]}
          className="t-display text-[clamp(44px,6vw,96px)] text-ink"
        />
      </div>
      <div className="md:col-span-7 lg:col-span-6 lg:col-start-7">
        <p className="t-body max-w-[52ch] text-graphite">
          How can US interest rates affect a home loan in Chennai? Our writers connect global market news to everyday decisions in India.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          {isRouteLive('articles') ? (
            <Button to="/articles">Read articles</Button>
          ) : (
            <Button href={newsletter.archive}>Read on Substack</Button>
          )}
          <TextCta to={newsletter.subscribe} className="min-h-11 text-green">
            Subscribe to Market Pulse
          </TextCta>
        </div>
      </div>
    </section>
  );
}
