/* ─────────────────────────────────────────────────────────────────────
   Wikipedia lookups for resource topics.

   Each topic links to the Wikipedia article that explains it, and the
   card shows that article's summary on hover. Topics are free text
   (admins add new ones), so a topic without an entry below links to a
   Wikipedia search and its preview tries an article of the same name.
   ───────────────────────────────────────────────────────────────────── */

/** Topic → exact English Wikipedia article title. */
const ARTICLE: Record<string, string> = {
  Accounting: 'Accounting',
  'Behavioural finance': 'Behavioral economics',
  Careers: 'Financial services',
  'Corporate finance': 'Corporate finance',
  Data: 'Market data',
  Derivatives: 'Derivative (finance)',
  Economics: 'Economics',
  'Financial statements': 'Financial statement',
  'Fixed income': 'Fixed income',
  Foundations: 'Finance',
  India: 'Economy of India',
  Investing: 'Investment',
  'Investment banking': 'Investment banking',
  Markets: 'Financial market',
  Mathematics: 'Mathematical finance',
  'Monetary policy': 'Monetary policy',
  'Personal finance': 'Personal finance',
  'Portfolio theory': 'Modern portfolio theory',
  'Private equity': 'Private equity',
  Programming: 'Computational finance',
  Quant: 'Quantitative analysis (finance)',
  Regulation: 'Financial regulation',
  Valuation: 'Valuation (finance)',
  'Venture capital': 'Venture capital',
};

const WIKI = 'https://en.wikipedia.org';
const slug = (title: string) => encodeURIComponent(title.trim().replace(/ /g, '_'));

/** Article title a topic resolves to. */
export function wikiTitle(topic: string) {
  return ARTICLE[topic] ?? topic;
}

/** Where clicking a topic goes: the mapped article, or a search that jumps to an exact match. */
export function wikiUrl(topic: string) {
  const mapped = ARTICLE[topic];
  return mapped
    ? `${WIKI}/wiki/${slug(mapped)}`
    : `${WIKI}/w/index.php?search=${encodeURIComponent(topic)}&go=Go`;
}

export type WikiSummary = {
  title: string;
  extract: string;
  url: string;
  thumbnail?: { src: string; width: number; height: number };
};

/** Keep the preview short: whole sentences, at most ~300 characters. */
function trimExtract(text: string, max = 300) {
  if (text.length <= max) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let out = '';
  for (const s of sentences) {
    if ((out + s).length > max) break;
    out += s;
  }
  return (out || text.slice(0, max).replace(/\s+\S*$/, '') + '…').trim();
}

const cache = new Map<string, Promise<WikiSummary | null>>();

/** The article's lead summary, or null when there is no clear article. Cached per page load. */
export function fetchWikiSummary(topic: string): Promise<WikiSummary | null> {
  const title = wikiTitle(topic);
  const hit = cache.get(title);
  if (hit) return hit;

  const request = fetch(`${WIKI}/api/rest_v1/page/summary/${slug(title)}?redirect=true`, {
    headers: { Accept: 'application/json' },
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as {
        type?: string;
        title?: string;
        extract?: string;
        thumbnail?: { source: string; width: number; height: number };
        content_urls?: { desktop?: { page?: string } };
      };
      if (data.type === 'disambiguation' || !data.extract) return null;
      return {
        title: data.title ?? title,
        extract: trimExtract(data.extract),
        url: data.content_urls?.desktop?.page ?? wikiUrl(topic),
        thumbnail: data.thumbnail
          ? { src: data.thumbnail.source, width: data.thumbnail.width, height: data.thumbnail.height }
          : undefined,
      };
    })
    .catch(() => {
      cache.delete(title); // let a later hover retry after a network blip
      return null;
    });

  cache.set(title, request);
  return request;
}
