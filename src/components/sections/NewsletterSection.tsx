import { ArticlePreview } from '@/components/articles/ArticlePreview';
import { MaskLines, TextCta } from '@/components/fx/primitives';
import { Button } from '@/components/ui/Button';
import { newsletter } from '@/config/newsletter';
import { isRouteLive } from '@/config/routes';
import { articlesData } from '@/content/articles';

export function NewsletterSection() {
  const latest = articlesData.filter((article) => article.platform === 'substack').slice(0, 2);

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="grid gap-10 px-[var(--gutter)] py-[clamp(56px,7vw,104px)] lg:grid-cols-12"
    >
      <div className="lg:col-span-5 lg:self-center">
        <p className="t-label mb-4 text-green">The Amartya newsletter</p>
        <MaskLines
          id="newsletter-heading"
          lines={[<>Market <em className="text-green">Pulse</em></>]}
          className="t-display text-[clamp(40px,6vw,96px)] text-ink"
        />
        <p className="t-body mt-6 max-w-[40ch] text-graphite">
          How can US interest rates affect a home loan in Chennai? Market Pulse connects global market news to everyday decisions in India.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* The deployed site's frame policy disallows Substack's signup iframe. */}
          <Button href={newsletter.subscribe}>Subscribe to Market Pulse</Button>
          <TextCta to={newsletter.archive} className="min-h-11 text-green">View all editions</TextCta>
        </div>
      </div>
      <div className="min-w-0 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-line">
          <p className="t-label text-graphite">Latest on Substack</p>
          {isRouteLive('articles') && (
            <TextCta to="/articles" className="min-h-11 text-green">All articles</TextCta>
          )}
        </div>
        {latest.map((article) => <ArticlePreview key={article.slug} article={article} compact />)}
      </div>
    </section>
  );
}
