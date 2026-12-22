// @vitest-environment node
import { expect, it } from 'vitest';
import { parseFeed } from './refresh-newsletter.mjs';
import { newsletter } from '../src/config/newsletter.ts';

const feed = (items) => '<rss xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>' + items + '</channel></rss>';
const entry = (link, date = 'Thu, 01 Jan 2026 19:00:00 GMT') => `
  <item>
    <title><![CDATA[<b>Markets &amp; policy</b>]]></title>
    <dc:creator>Amartya</dc:creator>
    <description><![CDATA[<script>alert(1)</script><p>Rates &#38; growth</p>]]></description>
    <enclosure type="image/jpeg" url="https://untrusted.example/image.jpg"/>
    <pubDate>${date}</pubDate>
    <link>${link}</link>
  </item>`;

it('keeps one plain-text preview per canonical post and uses the Indian calendar date', () => {
  const url = newsletter.publication + '/p/post';
  const articles = parseFeed(feed(entry(url + '?tracking=1') + entry(url + '/') + entry(url, 'invalid')));
  expect(articles).toEqual([{
    slug: 'post', title: 'Markets & policy', author: 'Amartya', summary: 'Rates & growth',
    url, publishedAt: '2026-01-02', platform: 'substack', tags: [], thumbnail: undefined,
  }]);
});

it('rejects invalid feeds before they can replace the cache', () => {
  for (const xml of [
    '<rss>', '<html/>', '<!DOCTYPE rss><rss/>',
    feed(entry('javascript:alert(1)')),
    feed(entry(newsletter.publication + '.example/p/post')),
    feed(entry(newsletter.publication + '/p/post', 'invalid')),
  ]) expect(() => parseFeed(xml)).toThrow();
});
