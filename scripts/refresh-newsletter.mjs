/** Build-time only. Never request the RSS feed from a visitor’s browser. */
import { mkdir, rename, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { newsletter } from '../src/config/newsletter.ts';

const cacheDir = new URL('../.cache/', import.meta.url);
const cache = new URL('market-pulse.json', cacheDir);
const maxAge = 6 * 60 * 60 * 1000;

function plainText(value) {
  // Inert fragment. Never include RSS markup or full article bodies in the bundle.
  const fragment = JSDOM.fragment(value ?? '');
  fragment.querySelectorAll('script, style, template, iframe').forEach((el) => el.remove());
  return fragment.textContent.replace(/\s+/g, ' ').trim();
}

export function parseFeed(xml) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Unsupported XML declaration');
  const { window } = new JSDOM(xml, { contentType: 'text/xml' });
  const articles = new Map();
  try {
    for (const item of window.document.querySelectorAll('rss > channel > item')) {
      const field = (name) => item.getElementsByTagName(name)[0]?.textContent?.trim();
      const link = field('link');
      if (!URL.canParse(link)) continue;
      const { origin, pathname } = new URL(link);
      if (origin !== newsletter.publication || !/^\/p\/[\w-]+\/?$/.test(pathname)) continue;
      const slug = pathname.split('/')[2];
      const title = plainText(field('title'));
      const date = new Date(field('pubDate'));
      if (!title || !Number.isFinite(date.getTime()) || articles.has(slug)) continue;

      const summary = plainText(field('description'));
      const cover = item.querySelector('enclosure[type^="image/"]')?.getAttribute('url');
      const thumbnail = cover?.startsWith('https://substackcdn.com/image/')
        ? { src: cover, alt: '' }
        : undefined;
      articles.set(slug, {
        slug,
        title,
        url: origin + '/p/' + slug,
        publishedAt: date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }),
        author: plainText(field('dc:creator')) || undefined,
        summary: summary.length > 160 ? summary.slice(0, 157).replace(/\s+\S*$/, '') + '…' : summary,
        thumbnail,
        platform: 'substack',
        tags: [],
      });
    }
  } finally {
    window.close();
  }
  if (!articles.size) throw new Error('No valid articles');
  return [...articles.values()];
}

async function refresh() {
  const lastWrite = await stat(cache).catch(() => null);
  if (lastWrite && Date.now() - lastWrite.mtimeMs < maxAge) {
    console.log('Market Pulse: using cached articles');
    return;
  }
  const response = await fetch(newsletter.feed, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const articles = parseFeed(await response.text());
  await mkdir(cacheDir, { recursive: true });
  const temp = new URL('market-pulse-' + process.pid + '.tmp', cacheDir);
  await writeFile(temp, JSON.stringify(articles));
  await rename(temp, cache);
  console.log('Market Pulse: refreshed ' + articles.length + ' articles');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  refresh().catch((error) => {
    console.warn('Market Pulse: using cached or curated articles.', error.message);
  });
}
