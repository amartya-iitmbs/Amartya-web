import { useState, useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip, ChipRow } from '@/components/ui/Chip';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { formatDate } from '@/lib/dates';
import { articlesData, type ArticlePlatform } from '@/content/articles';
import { useContacts } from '@/lib/content';

const PLATFORM_LABELS: Record<ArticlePlatform, string> = {
  substack: 'Substack',
  medium: 'Medium',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  other: 'External',
};

export default function ArticlesPage() {
  const contacts = useContacts();
  const [platform, setPlatform] = useState<ArticlePlatform | 'all'>('all');
  const [tag, setTag] = useState<string>('all');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    articlesData.forEach((a) => a.tags.forEach((t) => set.add(t)));
    return Array.from(set);
  }, []);

  /** Only offer platform chips that actually have articles behind them. */
  const availablePlatforms = useMemo(() => {
    const set = new Set<ArticlePlatform>();
    articlesData.forEach((a) => set.add(a.platform));
    return Array.from(set);
  }, []);

  const articles = useMemo(() => {
    return [...articlesData]
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
      .filter((a) => platform === 'all' || a.platform === platform)
      .filter((a) => tag === 'all' || a.tags.includes(tag));
  }, [platform, tag]);

  const isEmptyLibrary = articlesData.length === 0;

  return (
    <>
      <SEO
        title="Articles | Amartya Finance Society"
        description="Research notes, explainers and commentary from Amartya members."
        canonicalPath="/articles"
      />

      <PageHeader
        title="Articles"
        intro="Research notes, explainers and commentary written by Amartya members."
      />

      <section className="px-[var(--gutter)] pb-[clamp(96px,14vw,200px)]">
        <div className="mx-auto max-w-[1200px]">
          {!isEmptyLibrary && (
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <ChipRow>
                <Chip active={platform === 'all'} onClick={() => setPlatform('all')}>
                  All platforms
                </Chip>
                {availablePlatforms.map((p) => (
                  <Chip
                    key={p}
                    active={platform === p}
                    onClick={() => setPlatform(p)}
                  >
                    {PLATFORM_LABELS[p]}
                  </Chip>
                ))}
              </ChipRow>

              {allTags.length > 0 && (
                <ChipRow label="Topic">
                  <Chip active={tag === 'all'} onClick={() => setTag('all')}>
                    All
                  </Chip>
                  {allTags.map((t) => (
                    <Chip key={t} active={tag === t} onClick={() => setTag(t)}>
                      {t}
                    </Chip>
                  ))}
                </ChipRow>
              )}
            </div>
          )}

          <div className={isEmptyLibrary ? '' : 'mt-12'} data-reveal-group>
            {isEmptyLibrary ? (
              <EmptyState
                mark="curve"
                title="The first pieces are being written."
                body="Members are working on sector research, valuation breakdowns and macro notes. Follow along and you'll see them first."
              >
                <Button href={contacts.instagramUrl} size="md">
                  Follow on Instagram
                </Button>
              </EmptyState>
            ) : articles.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <Card
                    key={article.slug}
                    as="article"
                    interactive
                    className="flex flex-col p-7"
                    data-reveal
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="accent">
                        {PLATFORM_LABELS[article.platform]}
                      </Badge>
                      <time
                        dateTime={article.publishedAt}
                        className="t-label text-mute"
                      >
                        {formatDate(article.publishedAt)}
                      </time>
                    </div>

                    <h2 className="t-display mt-5 text-[clamp(22px,2vw,28px)] leading-[1.1] text-ink">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-inherit transition-colors duration-300 hover:text-green"
                      >
                        {article.title}
                      </a>
                    </h2>

                    <p className="mt-2 text-[13.5px] text-green">
                      {article.author}
                    </p>

                    <p className="mt-3 text-[15px] leading-relaxed text-graphite">
                      {article.summary}
                    </p>

                    {article.tags.length > 0 && (
                      <p className="t-label mt-5 text-mute">
                        {article.tags.join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-6">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-under group inline-flex items-center gap-1.5 text-[14px] font-medium text-ink transition-colors hover:text-green"
                      >
                        Read on {PLATFORM_LABELS[article.platform]}
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                        <span className="sr-only">(opens in new tab)</span>
                      </a>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                mark="ledger"
                title="Nothing matches those filters."
                body="Try another platform or topic, or clear the filters to see everything."
              >
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setPlatform('all');
                    setTag('all');
                  }}
                >
                  Clear filters
                </Button>
              </EmptyState>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
