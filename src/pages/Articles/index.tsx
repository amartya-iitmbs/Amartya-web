import { useState } from 'react';
import { TextCta } from '@/components/fx/primitives';
import { ArticlePreview } from '@/components/articles/ArticlePreview';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { SEO } from '@/lib/seo';
import { articlesData, publicationByline } from '@/content/articles';
import { newsletter } from '@/config/newsletter';

const intro = 'Market Pulse is Amartya’s newsletter. Explore articles and case studies on financial markets, economic policy and investing.';
const articlesSchema = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: articlesData.map((article, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Article',
      headline: article.title,
      url: article.url,
      description: article.summary,
      datePublished: article.publishedAt,
      image: article.thumbnail?.src,
      author: article.author && {
        '@type': article.author === publicationByline ? 'Organization' : 'Person',
        name: article.author,
      },
    },
  })),
};

export default function ArticlesPage() {
  const [tag, setTag] = useState<string | null>(null);
  const topics = [...new Set(articlesData.flatMap((article) => article.tags))];
  const articles = articlesData.filter((article) => !tag || article.tags.includes(tag));

  return (
    <>
      <SEO
        title="Market Pulse | Amartya Finance Society"
        description={intro}
        canonicalPath="/articles"
        jsonLd={articlesSchema}
      />
      <PageHeader title="Market Pulse" intro={intro}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end">
          {/* The deployed site's frame policy disallows Substack's signup iframe. */}
          <Button href={newsletter.subscribe}>Subscribe to Market Pulse</Button>
          <TextCta to={newsletter.archive} className="min-h-11 text-green">
            Substack archive
          </TextCta>
        </div>
      </PageHeader>

      <section aria-label="Article archive" className="-mt-8 px-[var(--gutter)] pb-[clamp(56px,7vw,104px)]">
        <div className="mx-auto max-w-[1200px]">
          {topics.length > 1 && (
            <div role="group" aria-label="Filter by topic" className="mb-4 flex flex-wrap gap-2">
              <Chip active={!tag} onClick={() => setTag(null)}>All articles</Chip>
              {topics.map((topic) => (
                <Chip key={topic} active={tag === topic} onClick={() => setTag(topic)}>
                  {topic}
                </Chip>
              ))}
            </div>
          )}
          <p className="sr-only" role="status">
            {articles.length} {articles.length === 1 ? 'article' : 'articles'}
          </p>
          {articles.length > 0 ? (
            articles.map((article) => <ArticlePreview key={article.slug} article={article} />)
          ) : (
            <EmptyState
              mark="curve"
              title="No articles available here yet"
              body="Browse the Substack archive for past editions of Market Pulse."
            />
          )}
        </div>
      </section>
    </>
  );
}
