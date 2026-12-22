import { newsletter } from '@/config/newsletter';

export type ArticlePlatform =
  | 'substack'
  | 'instagram'
  | 'linkedin'
  | 'medium'
  | 'society'
  | 'other';

export interface ArticleThumbnail {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Article {
  slug: string;
  title: string;
  summary: string;
  author?: string;
  publishedAt: string; // Publication day in India, YYYY-MM-DD
  platform: ArticlePlatform;
  url: string;
  thumbnail?: ArticleThumbnail;
  tags: string[];
}

// Add original articles or research here with their canonical URLs.
const societyArticles: Article[] = [];

export const publicationByline = 'Amartya-Finance Society IITMBS';

// Editorial previews, cross-checked against Substack's public archive and RSS.
// The launch article has no individual byline. Its enclosure is the society logo.
const curatedPosts: Article[] = [
  {
    slug: 'when-genius-ran-out-of-margin-the',
    title: 'When Genius Ran Out of Margin: The Rise and Fall of LTCM',
    summary: 'A case study of how Long-Term Capital Management borrowed heavily to turn small price differences into large bets.',
    author: publicationByline,
    publishedAt: '2026-11-24',
    platform: 'substack',
    url: newsletter.publication + '/p/when-genius-ran-out-of-margin-the',
    tags: ['Financial markets', 'Explainers'],
    thumbnail: {
      src: 'https://substackcdn.com/image/fetch/$s_!6DhO!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Ff8dd3043-5908-4ed7-b21e-0eb86b4a5aeb_1456x683.png',
      alt: 'Picking Up Nickels with a Giant Lever, the first part of the LTCM story',
      width: 1456,
      height: 683,
    },
  },
  {
    slug: 'the-strait-that-shook-the-world',
    title: 'The Strait That Shook the World',
    summary: 'Amartya traces the impact of disruptions in the Strait of Hormuz on oil prices, Indian technology stocks and Wall Street.',
    author: publicationByline,
    publishedAt: '2026-04-26',
    platform: 'substack',
    url: newsletter.publication + '/p/the-strait-that-shook-the-world',
    tags: ['Economics', 'Financial markets'],
    thumbnail: {
      src: 'https://substackcdn.com/image/fetch/$s_!nd9j!,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack.com%2Fapi%2Fv1%2Fpolymarket-embed-image%2Fus-x-iran-permanent-peace-deal-by%3Ftimestamp%3D29965091',
      alt: 'April prediction market snapshot from the article on the Strait of Hormuz',
      width: 800,
      height: 792,
    },
  },
  {
    slug: 'amartya-finance-society-iitm-bs-breaking',
    title: 'Amartya | Finance Society-IITM BS. Breaking down markets, macro, and money one week at a time. Market Pulse drops every weekend',
    summary: 'The first issue of Market Pulse asks why US stocks rallied as inflation rose and traces the effects of US interest rates on borrowers in India.',
    publishedAt: '2026-04-18',
    platform: 'substack',
    url: newsletter.publication + '/p/amartya-finance-society-iitm-bs-breaking',
    tags: ['Economics', 'Interest rates'],
    thumbnail: {
      src: 'https://substackcdn.com/image/fetch/$s_!RWtm!,w_256,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2F3819ad32-88fb-4636-8986-2f85d36d0a4a_1024x1024.jpeg',
      alt: 'Amartya Finance Society',
      width: 256,
      height: 256,
    },
  },
];

// The optional build cache is gitignored. A clean, offline checkout still works.
const cache = import.meta.glob<Article[]>('/.cache/market-pulse.json', {
  eager: true,
  import: 'default',
});
const posts = new Map(curatedPosts.map((post) => [post.slug, post]));
for (const article of cache['/.cache/market-pulse.json'] ?? []) {
  const curated = posts.get(article.slug);
  // Keep human-written summaries and topics where the feed only has a subtitle.
  posts.set(article.slug, curated ? {
    ...article,
    tags: curated.tags,
    summary: curated.summary,
    thumbnail: article.thumbnail?.src === curated.thumbnail?.src ? curated.thumbnail : article.thumbnail,
  } : article);
}

export const articlesData = [...posts.values(), ...societyArticles].sort(
  (a, b) => b.publishedAt.localeCompare(a.publishedAt)
);
