# Maintaining the Amartya website

Use Node 24 and npm. Run `npm ci` and `npm run dev`. The public pages work without credentials. Edit the source files below and review the resulting pages locally.

## Events

1. In [events.ts](../src/content/events.ts), copy a similar entry. Give it a unique permanent `id` and lowercase, hyphenated `slug`. The route is `/events/<slug>`. Keep both identifiers when correcting an entry.
2. Use `eventsData` for scheduled events with verified dates and mode. Use `recordedEvents` for historical recordings and recaps. When a completed event's date is unknown, set `archived: true` and omit dates. Store announcements without evidence of completion in [event-review.json](event-review.json) for follow-up. Verify the actual event date separately from the post date.
3. Enter dates as `YYYY-MM-DD`, times as `HH:mm` in India and deadlines as full ISO timestamps with an offset. Set `endDate` for multi-day programmes. Calendar links use both start and end times, or all-day dates when neither time is given. Keep `registrationUrl` and `registrationCloses` separate from permanent `links` so closed registration cannot appear in recaps.
4. Add official source, recording and resource URLs to `links`. Use one entry with a `schedule` for a series. Optional fields include `speakers`, `venue`, `highlights` and `featured`. Only add `collaborators` for documented joint events. Past collaborations appear on the homepage. The homepage prioritises live events, then featured or nearest upcoming sessions, then the latest completed event with a date.
5. Open the archive and the new route. Check the date, year and kind filters, counts, external links and mobile layout. Never submit a registration during testing.

## Media, feedback and community

Save approved, compressed posters and photographs under `public/assets/images/`. A `banner` needs `src` beginning with `/assets/images/`, descriptive `alt`, original `width` and `height`, and an optional `source` permalink. Each `gallery` item uses the same fields with a required source. Omit private attendee data, codes, meeting links and QR invitations. Use the original public post link when rights are unclear.

Add permission-cleared quotes under `testimonials` on the event, with `quote`, an approved `credit` and a public `source`. Leave unavailable fields out. Update the homepage's linked writing and collaboration invitation in [community.ts](../src/content/community.ts).

## Society information

- [stats.ts](../src/content/stats.ts) holds the displayed numbers, suffixes, labels and their source. Confirm all four with the society before setting `verified` to true. This flag records editorial status. The figures are visible during review.
- [site.ts](../src/config/site.ts) holds the official form, programme site, inboxes and Instagram account. Check a new `membershipUrl` while signed out. Keep registration on Google Forms and update the expected destination in the home test. There is no local registration store or submission endpoint.
- [domains.ts](../src/content/domains.ts) lists six study areas. Confirm any organisational change with the society first. Each area links to a slug in [learningPaths.ts](../src/content/learningPaths.ts).
- [resources.ts](../src/content/resources.ts) holds provider, URL, description, level, access, topics and optional artwork. Verify the destination and price. Reference each resource's stable ID in the suggested reading order under `steps`. Check `/resources?path=markets` as an example.

## Market Pulse and articles

[newsletter.ts](../src/config/newsletter.ts) holds Substack URLs. The existing hosting policy blocks external frames, so the subscription link opens Substack. The npm predev and prebuild hooks run [refresh-newsletter.mjs](../scripts/refresh-newsletter.mjs). The script accepts canonical publication links and plain-text previews, caches successful results for six hours in `.cache/market-pulse.json` and retains prior data if refresh fails. Visitors see the last built version. Rebuild to publish later posts.

[articles.ts](../src/content/articles.ts) merges the feed with curated previews by slug. Keep curated descriptions brief and update topical tags there. Add original writing or research to `societyArticles` with a canonical URL, slug, title, summary, publication date, platform, tags and optional author or thumbnail. Only Substack posts appear in the homepage newsletter.

## Build and verify

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run check-budgets`. Use `npm run preview` to check direct URLs and page metadata. The build prerenders public routes and generates `dist/sitemap.xml`. When adding routes, sync the default build's sitemap to `public/sitemap.xml` for local development.

If Supabase is configured, public rows merge with bundled events by slug and resources by ID. The known mistimed bootcamp seed is ignored. Keep matching admin rows aligned with the files when editing or retiring entries. Removing only a live row leaves the bundled entry visible. Database-only entries require JavaScript until included in a build. The migration generator contains destructive SQL and is unnecessary for content updates.
