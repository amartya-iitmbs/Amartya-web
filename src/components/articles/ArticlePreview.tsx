import { useId, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatDate } from '@/lib/dates';
import type { Article, ArticlePlatform } from '@/content/articles';

const actions: Record<ArticlePlatform, string> = {
  substack: 'Read on Substack',
  medium: 'Read on Medium',
  linkedin: 'Read on LinkedIn',
  instagram: 'View on Instagram',
  society: 'Read article',
  other: 'Read article',
};

export function ArticlePreview({ article, compact = false }: { article: Article; compact?: boolean }) {
  const id = useId();
  const [failed, setFailed] = useState(false);
  const { title, thumbnail, publishedAt, author, platform } = article;
  const Heading = compact ? 'h3' : 'h2';

  return (
    <article className="min-w-0 border-b border-line">
      <a
        aria-labelledby={`${id}-title ${id}-action`}
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex flex-col gap-6 py-8 text-ink sm:flex-row sm:items-center sm:gap-[clamp(24px,3vw,56px)]"
      >
        {thumbnail && (
          <div className="grid aspect-[2/1] shrink-0 place-items-center overflow-hidden rounded-[4px] bg-paper-2 sm:aspect-[3/2] sm:w-[32%]">
            {failed ? (
              <span aria-hidden="true" className="t-display text-3xl italic text-green">Amartya</span>
            ) : (
              <img
                src={thumbnail.src}
                alt={thumbnail.alt}
                width={thumbnail.width}
                height={thumbnail.height}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full min-h-0 w-full object-contain"
                onError={() => setFailed(true)}
              />
            )}
          </div>
        )}
        <div className="min-w-0 max-w-[46rem] [overflow-wrap:anywhere]">
          <div className="t-label flex flex-wrap gap-x-3 gap-y-1 text-green">
            <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
            {!compact && author && <span className="text-graphite">{author}</span>}
          </div>
          <Heading
            id={`${id}-title`}
            className={`mt-2 font-display leading-[1.1] font-light tracking-[-0.035em] text-balance transition-colors group-hover:text-green ${
              compact ? 'text-[clamp(24px,2.2vw,36px)]' : 'text-[clamp(28px,3vw,44px)]'
            }`}
          >
            {title}
          </Heading>
          {article.summary && <p className="t-body mt-3 text-graphite">{article.summary}</p>}
          <span id={`${id}-action`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-green">
            {actions[platform]}
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only">(opens in new tab)</span>
          </span>
        </div>
      </a>
    </article>
  );
}
