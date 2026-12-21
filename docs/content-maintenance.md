# Maintaining the Amartya website

Use Node 24 and npm. Run `npm ci` and `npm run dev`. The public pages work without credentials. Edit the source files below and review the resulting pages locally.

## Events

1. In [events.ts](../src/content/events.ts), copy a similar entry. Give it a unique permanent `id` and lowercase, hyphenated `slug`. The route is `/events/<slug>`. Keep both identifiers when correcting an entry.
2. Use `eventsData` for scheduled events with verified dates and mode. Use `recordedEvents` for past sessions supported by a recording, recap or confirmation from the organisers. Keep any original announcement linked. When a completed event's date is unknown, set `archived: true` and omit dates. Store announcements without evidence of completion in [event-review.json](event-review.json) for follow-up. Verify the actual event date separately from the post date.
3. Enter dates as `YYYY-MM-DD`, times as `HH:mm` in India and deadlines as full ISO timestamps with an offset. Set `endDate` for multi-day programmes. Calendar links use both start and end times, or all-day dates when neither time is given. Keep `registrationUrl` and `registrationCloses` separate from permanent `links` so closed registration cannot appear in recaps.
4. Add official source, recording and resource URLs to `links`. Use one entry with a `schedule` for a series. Optional fields include `speakers`, `venue`, `highlights` and `featured`. Only add `collaborators` for documented joint events. Past collaborations appear on the homepage. A featured entry leads the homepage and the default Events view. Entries without artwork use an icon. The homepage shows two other events, prioritising live and upcoming sessions. The archive’s chronological sorts override the featured placement.
5. Open the archive and the new route. Check the date, year and kind filters, counts, external links and mobile layout. Never submit a registration during testing.

## Media, feedback and community

Save approved, compressed posters and photographs under `public/assets/images/`. A `banner` needs `src` beginning with `/assets/images/`, descriptive `alt`, original `width` and `height`, and an optional `source` permalink. Each `gallery` item uses the same fields with a required source. Omit private attendee data, codes, meeting links and QR invitations. Use the original public post link when rights are unclear.

Add permission-cleared quotes under `testimonials` on the event, with `quote`, an approved `credit` and a public `source`. Leave unavailable fields out. Update selected social posts and the collaboration invitation in [community.ts](../src/content/community.ts).

The Socials section embeds the official Instagram profile. It keeps profile and post links available when the frame cannot load. If the account changes, update its URL and handle in [site.ts](../src/config/site.ts) and review the matching profile embed path in both local header policies. Keep the URL’s trailing slash so the feed resolves to the correct account.

## Society information

- [stats.ts](../src/content/stats.ts) holds the displayed numbers, suffixes, labels and their source. Confirm all four with the society before setting `verified` to true. This flag records editorial status. The figures are visible during review.
- [site.ts](../src/config/site.ts) holds the official form, programme site, inboxes, Instagram and LinkedIn. Change both `membershipUrl` and `membershipEmbedUrl` when switching forms. Use the iframe source provided by Google Forms and check both URLs while signed out. Update the expected URLs in the home and join tests. The embedded form loads on request, up to 640 px wide and 1,200 px tall. Keep the direct link available for sign-in. The local frame policies in `vercel.json` and `public/_headers` allow the Google Forms path and Amartya’s Instagram profile embed alongside same-origin frames. There is no local registration store or submission endpoint.
- [domains.ts](../src/content/domains.ts) lists six study areas. Confirm any organisational change with the society first. Each area links to a slug in [learningPaths.ts](../src/content/learningPaths.ts).
- [resources.ts](../src/content/resources.ts) holds provider, URL, description, level, access, topics and optional artwork. Verify the destination and price. Reference each resource's stable ID in the suggested reading order under `steps`. Check `/resources?path=markets` as an example.
- Edit the three homepage picks in [featuredResources.ts](../src/content/featuredResources.ts). Keep the same three entries in the full list in the same relative order. The live homepage requests up to three published picks. The server fills any gaps from the start of the visible library.

## Market Pulse and articles

[newsletter.ts](../src/config/newsletter.ts) holds Substack URLs. The frame policy excludes Substack, so the subscription link opens Substack directly. The npm predev and prebuild hooks run [refresh-newsletter.mjs](../scripts/refresh-newsletter.mjs). The script accepts canonical publication links and plain-text previews, caches successful results for six hours in `.cache/market-pulse.json` and retains prior data if refresh fails. Visitors see the last built version. Rebuild to publish later posts.

[articles.ts](../src/content/articles.ts) merges the feed with curated previews by slug. Keep curated descriptions brief and update topical tags there. Add original writing or research to `societyArticles` with a canonical URL, slug, title, summary, publication date, platform, tags and optional author or thumbnail. The navigation label Market Pulse points to `/articles`, the one archive for newsletter editions and articles. The homepage introduction at `#newsletter` links there without repeating the article list.

## Appearance and motion

The header button switches between light and dark. The site opens in light for everyone. [theme.js](../public/theme.js) runs before the first paint and remembers a visitor's own choice under `amartya-theme` in local storage. Clear that entry to return to light. Use the paper, ink and green colour variables in [theme.css](../src/styles/theme.css) for new sections. Check the controls in both themes.

The [opening animation](../src/components/fx/Preloader.tsx) runs once per session on the homepage. Use a fresh tab to review it. Direct section links and reduced motion skip the animation. The [motion curves](../src/lib/motion.ts) are shared by the dial, domain wheel and map.

Inter and Fraunces use the weights listed in [fonts.css](../src/styles/fonts.css). If you need a new weight or upgrade Fontsource, regenerate the local font files and licence using [prepare-fonts.py](../scripts/prepare-fonts.py). The script includes setup instructions. Normal builds use the checked-in WOFF2 files.

## Build and verify

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run check-budgets`. Use `npm run preview` to check direct URLs and page metadata. The build prerenders public routes and generates `dist/sitemap.xml`. When adding routes, sync the default build's sitemap to `public/sitemap.xml` for local development.

## Publishing with Supabase

With both public Supabase variables unset, the site publishes the source files, including individual event pages and their sitemap entries. Use that mode only when **everything in the files can be public**. It has no access to the editor’s visibility settings.

For a live catalog, set both `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` during the build and on the API server. Setting only one stops the build. Keep `ADMIN_KEY`, `ADMIN_SESSION_SECRET` and `SUPABASE_SECRET_KEY` on the server. The editor uses `SUPABASE_URL` if provided, so point it to the same project. See [.env.example](../.env.example) for the variable names. Never commit credentials.

1. Back up the database. Review [0006_sync_content.sql](../supabase/migrations/0006_sync_content.sql) on a disposable copy. On a new database, run the full transaction before publishing. For an existing 0005 installation, **roll out the new site and editor first**. Check the published listings, reload open editor tabs and verify that the signed-in editor can see hidden rows. The older site can mistake a hidden database row for a missing entry and restore the file copy. Then run the full transaction. Until 0006 is applied, the old database policy still permits direct reads of hidden records. Avoid syncing from files during this transition. The checked-in 0005 now only preserves migration history. Do not rerun the older copy of 0005.
2. Check edited and hidden entries in the preview. Unmodified, visible rows that match the source exactly can follow later file updates. New editor entries, changed rows and intentional clears stay under editor control. A save in the editor ends automatic file updates for that row, even if the values match. The upgrade fills newly introduced fields for older schemas. If 0005 already ran, compare blanks, overwritten data, incorrect dates and renamed slugs with a backup. A blank may be deliberate, so the upgrade leaves it alone.
3. Use `/admin` to change visibility. The authenticated editor can load hidden entries. Event slugs and resource IDs link records to the files, so keep those identifiers fixed. If another editor has changed an event or resource, copy any unsaved edits and reload the page before trying again. To retire a bundled entry, clear **Show on the website**. A visible event can still use its schedule, gallery, testimonials and collaborators from the files. Its registration deadline applies only to the matching signup link.
4. Check the homepage, archive, direct event link and resources as a signed-out visitor. The live build needs JavaScript and `/api/catalog` for these listings. It omits individual events from static HTML and the sitemap. Published rows refresh on page load and window focus. If a read fails, the catalog reports an error without restoring file copies. Separately published media, social posts, old deployments and repository history remain available at their existing URLs.
5. For file updates, run `npm run content:migration`, inspect the regenerated SQL and test it with `sh supabase/tests/content-sync.sh` using local PostgreSQL tools. Apply the reviewed transaction to sync new entries and file-managed changes. For rollback, restore the matching backup and application together. Keep the public visibility policies in place while checking the restored site.
