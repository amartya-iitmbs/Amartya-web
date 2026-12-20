import { CatalogLoading } from '@/components/ui/CatalogLoading';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { learningPaths } from '@/content/learningPaths';
import { MaskLines } from '@/components/fx/primitives';
import { Select } from '@/components/ui/Select';
import { TopicLink } from '@/components/resources/TopicLink';
import { ResourceCard } from '@/components/resources/ResourceCard';
import { KIND_META, LEVEL_LABEL, RESOURCE_KINDS, RESOURCE_LEVELS } from '@/components/resources/meta';
import { SEO } from '@/lib/seo';
import { useResources } from '@/lib/content';
import { resourcesData as bundledResources, type Resource, type ResourceKind, type ResourceLevel } from '@/content/resources';

/* ─── Filters ───────────────────────────────────────────────────────── */

type KindFilter = ResourceKind | 'all';
type LevelFilter = ResourceLevel | 'all';

/** Topics shown first, in this order, whenever the data has them. */
const LEAD_TOPICS = [
  'Corporate finance',
  'Valuation',
  'Quant',
  'Investment banking',
  'Private equity',
  'Venture capital',
  'Accounting',
  'Markets',
];

function matchesQuery(item: Resource, q: string) {
  if (!q) return true;
  const haystack = [
    item.title,
    item.provider,
    item.description,
    KIND_META[item.kind].label,
    LEVEL_LABEL[item.level],
    ...item.topics,
  ]
    .join(' ')
    .toLowerCase();
  return q
    .split(/[\s,]+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

/** Every topic in the data with its item count: lead topics first, then by count. */
function topicsOf(items: Resource[]) {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const t of new Set(item.topics)) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const rank = (t: string) => {
    const i = LEAD_TOPICS.indexOf(t);
    return i === -1 ? LEAD_TOPICS.length : i;
  };
  return [...counts]
    .map(([name, count]) => ({ name, count, lead: rank(name) < LEAD_TOPICS.length }))
    .sort((a, b) => rank(a.name) - rank(b.name) || b.count - a.count || a.name.localeCompare(b.name));
}

/* ─── Small parts ───────────────────────────────────────────────────── */

const GRID =
  'grid grid-cols-1 gap-x-[clamp(20px,2.6vw,40px)] gap-y-[clamp(32px,5vw,72px)] md:grid-cols-2 lg:grid-cols-3';

const quietButton =
  'inline-flex min-h-[44px] cursor-pointer items-center text-[14px] font-medium tracking-[-0.01em] text-ink hover:text-green';

function Group({
  title,
  blurb,
  id,
  children,
}: {
  title: string;
  blurb?: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="border-t border-line pt-[clamp(28px,3.5vw,48px)] first:border-t-0 first:pt-0"
    >
      <div className="mb-[clamp(28px,3.5vw,48px)] flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-10">
        <h2 id={id} className="t-display text-[clamp(32px,3.6vw,56px)] leading-[1.02] text-ink">
          {title}
        </h2>
        {blurb && (
          <p className="max-w-[26rem] text-[15px] leading-relaxed text-graphite md:text-right">{blurb}</p>
        )}
      </div>
      <div className={GRID}>{children}</div>
    </section>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────── */

export default function ResourcesPage() {
  const { items: resourcesData, state } = useResources(__LIVE_CATALOG__ ? [] : bundledResources);
  const [params, setParams] = useSearchParams();
  const path = learningPaths.find((p) => p.slug === params.get('path'));
  const steps: readonly string[] = path?.steps ?? [];
  const selectPath = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug === 'all') next.delete('path');
    else next.set('path', slug);
    setParams(next, { preventScrollReset: true });
  };
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<KindFilter>('all');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [topic, setTopic] = useState('all');
  const uid = useId();

  const q = query.trim().toLowerCase();
  const isDefault = !path && !q && kind === 'all' && level === 'all' && topic === 'all';

  /** Only kinds that have at least one item — no empty Books option or section. */
  const kinds = useMemo(
    () => RESOURCE_KINDS.filter((k) => resourcesData.some((r) => r.kind === k.id)),
    [resourcesData]
  );
  const topics = useMemo(() => topicsOf(resourcesData), [resourcesData]);
  const topicOptions = [
    { value: 'all', label: 'All topics' },
    ...[...topics].sort((a, b) => a.name.localeCompare(b.name)).map((t) => ({ value: t.name, label: t.name })),
  ];

  // Filtering a path keeps the original step numbers and reading order.
  const library = path
    ? path.steps.flatMap((id) => resourcesData.filter((resource) => resource.id === id))
    : resourcesData;
  const filtered = library.filter(
    (item) =>
      (kind === 'all' || item.kind === kind) &&
      (level === 'all' || item.level === level) &&
      (topic === 'all' || item.topics.includes(topic)) &&
      matchesQuery(item, q)
  );

  const featured = isDefault ? resourcesData.filter((r) => r.featured).slice(0, 3) : [];
  const featuredIds = new Set(featured.map((r) => r.id));
  const groups = kinds
    .map((k) => ({ ...k, items: filtered.filter((r) => r.kind === k.id && !featuredIds.has(r.id)) }))
    .filter((g) => g.items.length > 0);

  const kindOptions = [
    { value: 'all', label: 'All types' },
    ...kinds.map((k) => ({ value: k.id, label: k.plural })),
  ];
  const levelOptions = [
    { value: 'all', label: 'All levels' },
    ...RESOURCE_LEVELS.map((l) => ({ value: l.id, label: l.label })),
  ];

  const clearFilters = () => {
    setQuery('');
    setKind('all');
    setLevel('all');
    setTopic('all');
    if (path) selectPath('all');
  };

  const countText = `${filtered.length} ${filtered.length === 1 ? 'resource' : 'resources'}`;

  return (
    <>
      <SEO
        title="Resources | Amartya Finance Society"
        description="Explore finance learning paths, university courses and market data tools curated by Amartya Finance Society, IIT Madras BS Degree."
        canonicalPath="/resources"
      />

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <header className="relative px-[var(--gutter)] pb-[clamp(32px,5vw,72px)] pt-[clamp(112px,11vw,164px)]">
        <div className="grid grid-cols-1 items-end gap-y-5 md:grid-cols-12 md:gap-x-10">
          <div className="min-w-0 md:col-span-7 lg:col-span-8">
            <MaskLines
              as="h1"
              lines={['Resources']}
              className="t-display text-[clamp(52px,9.5vw,176px)] leading-[0.95] text-ink"
            />
          </div>

          <div className="min-w-0 md:col-span-5 lg:col-span-4">
            <p className="t-body max-w-[34rem] text-graphite">
              Free learning material curated by Amartya. Follow a learning path or browse by topic.
            </p>
            {state === 'ready' && resourcesData.every((item) => item.free) && (
              <p className="mt-3 text-[15px] leading-relaxed text-ink">
                Everything here is free, with optional upgrades on some tools.
              </p>
            )}
          </div>
        </div>
      </header>

      {/* ── Library ──────────────────────────────────────────────── */}
      <section aria-label="Resource library" className="px-[var(--gutter)] pb-[clamp(64px,8vw,112px)]">
        <div
          role="search"
          aria-label="Filter resources"
          className="grid grid-cols-2 items-end gap-x-[clamp(16px,2vw,32px)] gap-y-4 md:grid-cols-12 [&_label]:mb-1"
        >
          <Select
            id={`${uid}-path`}
            label="Learning path"
            value={path?.slug ?? 'all'}
            options={[
              { value: 'all', label: 'All resources' },
              ...learningPaths.map((p) => ({ value: p.slug, label: p.name })),
            ]}
            onChange={selectPath}
            className="col-span-2 md:col-span-6 xl:col-span-3"
          />
          <div className="col-span-2 min-w-0 md:col-span-6 xl:col-span-3">
            <label htmlFor={`${uid}-search`} className="block text-[13px] leading-snug text-mute">
              Search resources
            </label>
            <input
              id={`${uid}-search`}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Valuation, Shiller, India…"
              autoComplete="off"
              className="block min-h-[48px] w-full rounded-none border-0 border-b border-line bg-transparent px-0 py-3 text-[16px] text-ink transition-[border-color,box-shadow] duration-300 placeholder:text-mute hover:border-ink/40 focus:border-green focus:shadow-[0_1px_0_0_var(--color-green)] focus:outline-none"
            />
          </div>
          <Select
            id={`${uid}-type`}
            label="Type"
            value={kind}
            options={kindOptions}
            onChange={(v) => setKind(v as KindFilter)}
            className="md:col-span-4 xl:col-span-2"
          />
          <Select
            id={`${uid}-level`}
            label="Level"
            value={level}
            options={levelOptions}
            onChange={(v) => setLevel(v as LevelFilter)}
            className="md:col-span-4 xl:col-span-2 max-md:[&_[role=listbox]]:left-auto"
          />
          <Select
            id={`${uid}-topic`}
            label="Topic"
            value={topic}
            options={topicOptions}
            onChange={setTopic}
            className="col-span-2 md:col-span-4 xl:col-span-2"
          />
        </div>

        <div className="flex min-h-[44px] items-center justify-between gap-4 pt-3">
          <p className="t-label text-graphite" role="status">
            {state === 'ready' && countText}
          </p>
          {!isDefault && filtered.length > 0 && (
            <button type="button" className={`${quietButton} text-[13px]`} onClick={clearFilters}>
              <span className="link-under">Clear filters</span>
            </button>
          )}
        </div>

        <div className="mt-[clamp(24px,3vw,44px)] flex flex-col gap-[clamp(56px,7vw,100px)]">
          {state !== 'ready' ? (
            <p role="status">{state === 'loading' ? <CatalogLoading name="resources" /> : 'Resources are temporarily unavailable. Please try again.'}</p>
          ) : filtered.length === 0 ? (
            <div className="py-[clamp(40px,6vw,96px)]">
              <h2 className="t-display text-[clamp(28px,3.2vw,48px)] leading-[1.05] text-ink">
                Nothing matches those filters.
              </h2>
              <p className="t-body mt-4 max-w-[34rem] text-graphite">
                Try a broader word, another topic, or a different type or level.
              </p>
              <div className="mt-6">
                <button type="button" className={quietButton} onClick={clearFilters}>
                  <span className="link-under">Clear filters</span>
                </button>
              </div>
            </div>
          ) : path ? (
            <Group id={`${uid}-path-name`} title={path.name} blurb={path.preparation}>
              {filtered.map((item) => (
                <ResourceCard key={item.id} item={item} TopicLink={TopicLink} step={steps.indexOf(item.id) + 1} />
              ))}
            </Group>
          ) : (
            <>
              {featured.length > 0 && (
                <Group
                  id={`${uid}-start`}
                  title="Start here"
                  blurb="New to finance? Begin with these, then branch out by type below."
                >
                  {featured.map((item) => (
                    <ResourceCard key={item.id} item={item} TopicLink={TopicLink} />
                  ))}
                </Group>
              )}
              {groups.map((g) => (
                <Group key={g.id} id={`${uid}-${g.id}`} title={g.plural} blurb={g.blurb}>
                  {g.items.map((item) => (
                    <ResourceCard key={item.id} item={item} TopicLink={TopicLink} />
                  ))}
                </Group>
              ))}
            </>
          )}
        </div>
      </section>
    </>
  );
}
