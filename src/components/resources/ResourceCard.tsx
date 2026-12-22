import { useState, type ComponentType } from 'react';
import type { Resource } from '@/content/resources';
import { KIND_META, LEVEL_LABEL, hostOf } from './meta';

/* ─────────────────────────────────────────────────────────────────────
   Resource card — used by the Resources page and the home teaser.
   One real link (the title) stretched over the whole card; everything
   else is quiet text, except the topics, which link to Wikipedia and
   preview its summary on hover. Hover: the poster zooms and lifts, the title
   turns green. No entrance animation.
   ───────────────────────────────────────────────────────────────────── */

/** No poster yet: the kind's line icon on soft paper. */
function PosterFallback({ item, compact }: { item: Resource; compact: boolean }) {
  const Icon = KIND_META[item.kind].icon;
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full flex-col items-center justify-center gap-3 transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-paper text-ink transition-colors duration-500 group-hover:border-green/40 group-hover:text-green sm:h-20 sm:w-20">
        <Icon className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.1} />
      </span>
      <span className={`max-w-[80%] truncate text-[13px] text-mute ${compact ? '' : 'max-sm:hidden'}`}>{item.provider}</span>
    </div>
  );
}

function Poster({ item, compact }: { item: Resource; compact: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  return (
    <div className={`relative aspect-video overflow-hidden rounded-[2px] border border-line bg-paper-2 transition-[box-shadow,border-color] duration-500 ease-[var(--ease-editorial)] group-hover:border-ink/15 group-hover:shadow-[0_22px_44px_-26px_rgba(10,12,11,0.45)] ${compact ? '' : 'max-sm:aspect-square max-sm:self-start'}`}>
      {item.image && item.image.src !== failedSrc ? (
        <img
          src={item.image.src}
          alt={item.image.alt}
          onError={() => setFailedSrc(item.image?.src)}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.035]"
        />
      ) : (
        <PosterFallback item={item} compact={compact} />
      )}
    </div>
  );
}

// The compact home cards never need the library's Wikipedia preview code.
type CardProps = { item: Resource; step?: number } & (
  | { compact: true; TopicLink?: never }
  | { compact?: false; TopicLink: ComponentType<{ topic: string }> }
);

export function ResourceCard({ item, compact, step, TopicLink }: CardProps) {
  return (
    <article
      className={`group relative min-w-0 rounded-[2px] outline-offset-[6px] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-green ${
        // The full library is long, so phones get a small poster beside the text
        compact ? 'flex flex-col' : 'max-sm:grid max-sm:grid-cols-[112px_minmax(0,1fr)] max-sm:gap-x-4 sm:flex sm:flex-col'
      }`}
    >
      {step && (
        <p className="col-span-2 mb-3 flex items-center gap-3 text-[14px] font-medium text-green">
          Step {String(step).padStart(2, '0')}
          <span aria-hidden="true" className="h-px flex-1 bg-line" />
        </p>
      )}
      <Poster item={item} compact={!!compact} />
      <div className="flex min-w-0 grow flex-col">

      <h3
        className={`t-display ${compact ? 'mt-5' : 'sm:mt-5'} break-words leading-[1.12] tracking-[-0.03em] text-ink transition-colors duration-300 group-hover:text-green ${
          compact ? 'text-[clamp(21px,1.6vw,26px)]' : 'text-[clamp(22px,1.9vw,30px)]'
        }`}
      >
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          {item.title}
          <span className="sr-only"> (opens in new tab)</span>
        </a>
      </h3>

      <p className="mt-2 text-[13px] leading-snug text-mute">
        {item.provider}
        {', '}
        {LEVEL_LABEL[item.level].toLowerCase()}
        {', '}
        {item.free ? 'free' : 'paid'}
      </p>

      <p
        className={`mt-3 max-w-[34rem] text-[15px] leading-relaxed text-graphite ${
          compact ? 'line-clamp-2' : 'max-sm:line-clamp-3'
        }`}
      >
        {item.description}
      </p>

      {!compact && item.topics.length > 0 && (
        <p className="relative z-[1] mt-4 text-[13px] leading-[2] text-mute">
          <span className="sr-only">Topics: </span>
          {item.topics.map((t, i) => (
            <span key={t}>
              {i > 0 && ', '}
              <TopicLink topic={t} />
            </span>
          ))}
        </p>
      )}

      <div className={`mt-auto pt-6 ${compact ? '' : 'max-sm:hidden'}`}>
        <div className="flex items-center justify-end border-t border-line pt-4">
          <span
            aria-hidden="true"
            className="min-w-0 truncate text-[13px] text-mute transition-colors duration-300 group-hover:text-ink"
          >
            {hostOf(item.url)} ↗
          </span>
        </div>
      </div>
      </div>
    </article>
  );
}
