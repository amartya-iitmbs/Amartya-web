import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createElement } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import { createServer } from 'vite';

// Use the same React route tree, Vite aliases, launch flags and public
// content as the client. No listening server or database access at build time.
const vite = await createServer({
  mode: 'production',
  cacheDir: 'node_modules/.vite-prerender',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  appType: 'custom',
});
try {
  const { App } = await vite.ssrLoadModule('/src/App.tsx');
  const { getLiveRoutes } = await vite.ssrLoadModule('/src/config/routes.ts');
  const { siteConfig } = await vite.ssrLoadModule('/src/config/site.ts');
  const { bundledEvents } = await vite.ssrLoadModule('/src/lib/content.ts');
  const { nextCatalogChange } = await vite.ssrLoadModule('/src/lib/dates.ts');
  const routes = getLiveRoutes().map((route) => route.path);
  for (const { slug } of bundledEvents) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Invalid event slug: ' + slug);
    routes.push('/events/' + slug);
  }
  const expires = Math.min(nextCatalogChange(bundledEvents), Date.UTC(new Date().getUTCFullYear() + 1, 0, 1));
  const template = await readFile('dist/index.html', 'utf8');
  for (const location of routes) {
    // Keep Suspense at the root. A host element above it would cause React
    // to stream hidden content that needs inline scripts to become visible.
    const tree = createElement(StaticRouter, { location }, createElement(App));
    const { prelude } = await prerender(tree, { onError(error) { throw error; } });
    const rendered = await new Response(prelude).text();
    // Hoisted metadata and preload hints precede the resolved React boundary.
    const root = rendered.indexOf('<!--$-->');
    if (root < 0 || !rendered.slice(0, root).includes('rel="canonical"') ||
        !rendered.includes('<h1') || /<script(?![^>]+type="application\/ld\+json")/.test(rendered)) {
      throw new Error('Incomplete prerender for ' + location + ': ' + rendered.slice(0, 250));
    }
    const html = template
      .replace('</head>', () => rendered.slice(0, root) + '</head>')
      .replace('<div id="root"></div>', () =>
        `<div id="root" data-route="${location}" data-expires="${expires}">${rendered.slice(root)}</div>`);
    const out = join('dist', location);
    await mkdir(out, { recursive: true });
    // Directory indexes support static hosts. Vite preview resolves clean,
    // slashless URLs via the equivalent .html file.
    await writeFile(join(out, 'index.html'), html);
    if (location !== '/') await writeFile(out + '.html', html);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${siteConfig.url}${route}</loc></url>`).join('\n')}
</urlset>
`;
  await writeFile('dist/sitemap.xml', xml);
  console.log(`Prerendered and indexed ${routes.length} public pages.`);
} finally {
  await vite.close();
}
