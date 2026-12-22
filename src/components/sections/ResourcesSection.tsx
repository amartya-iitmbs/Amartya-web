import { CatalogLoading } from '@/components/ui/CatalogLoading';
import { MaskLines, TextCta } from '@/components/fx/primitives';
import { ResourceCard } from '@/components/resources/ResourceCard';
import { pickFeatured } from '@/components/resources/meta';
import { featuredResources } from '@/content/featuredResources';
import { useResources } from '@/lib/content';

/* ─────────────────────────────────────────────────────────────────────
   Home teaser for the free resources library: three picks and a link
   through to /resources.
   ───────────────────────────────────────────────────────────────────── */

export function ResourcesSection() {
  const { items, state } = useResources(__LIVE_CATALOG__ ? [] : featuredResources, true);
  const picks = pickFeatured(items, 3);

  return (
    <section
      id="resources-teaser"
      aria-labelledby="resources-teaser-heading"
      className="relative px-[var(--gutter)] py-[clamp(56px,7vw,108px)]"
    >
      <div className="grid grid-cols-1 gap-y-8 md:grid-cols-12 md:gap-x-10">
        <div className="min-w-0 md:col-span-8">
          <MaskLines
            id="resources-teaser-heading"
            lines={[
              'Learn finance',
              <>
                for <em className="text-green">free</em>
              </>,
            ]}
            className="t-display text-[clamp(40px,6vw,96px)] text-ink"
          />
        </div>
        <div className="flex min-w-0 flex-col justify-end md:col-span-4">
          <p className="t-body max-w-[34rem] text-graphite">
            Start with a course, then follow a learning path from the basics to valuation, market data or financial technology.
          </p>
        </div>
      </div>

      {state !== 'ready' && (
        <p className="t-body mt-6 text-graphite" role="status">
          {state === 'loading' ? <CatalogLoading name="resources" /> : 'Resources are temporarily unavailable.'}
        </p>
      )}
      {picks.length > 0 && (
        <div className="mt-[clamp(36px,5vw,72px)] grid grid-cols-1 gap-x-[clamp(20px,2.6vw,40px)] gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {picks.map((item, i) => (
            // Two columns at md: keep the row even by hiding the third pick there.
            <div key={item.id} className={`grid min-w-0 ${i === 2 ? 'md:max-lg:hidden' : ''}`}>
              <ResourceCard item={item} compact />
            </div>
          ))}
        </div>
      )}

      <div className="mt-[clamp(40px,5vw,72px)]">
        <TextCta to="/resources" className="min-h-[44px] text-ink hover:text-green">
          Browse all resources
        </TextCta>
      </div>
    </section>
  );
}
