import { useId, useMemo, useState, type ReactNode } from 'react';
import { MaskLines } from '@/components/fx/primitives';
import { Select } from '@/components/ui/Select';
import { ResourceCard } from '@/components/resources/ResourceCard';
import { KIND_META, LEVEL_LABEL, RESOURCE_KINDS, RESOURCE_LEVELS } from '@/components/resources/meta';
import { SEO } from '@/lib/seo';
import { useResources } from '@/lib/content';
import type { Resource, ResourceKind, ResourceLevel } from '@/content/resources';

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
  'grid grid-cols-1 gap-x-[clamp(20px,2.6vw,40px)] gap-y-[clamp(48px,5vw,72px)] md:grid-cols-2 lg:grid-cols-3';

const quietButton =
  'link-under inline-flex min-h-[44px] cursor-pointer items-center text-[14px] font-medium tracking-[-0.01em] text-ink hover:text-green';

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
  const resourcesData = useResources();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<KindFilter>('all');
  const [level, setLevel] = useState<LevelFilter>('all');
  const [topic, setTopic] = useState('all');
  const uid = useId();

  const q = query.trim().toLowerCase();
  const isDefault = !q && kind === 'all' && level === 'all' && topic === 'all';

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

  const filtered = useMemo(
    () =>
      resourcesData.filter(
        (item) =>
          (kind === 'all' || item.kind === kind) &&
          (level === 'all' || item.level === level) &&
          (topic === 'all' || item.topics.includes(topic)) &&
          matchesQuery(item, q)
      ),
    [resourcesData, kind, level, topic, q]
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
  };

  const countText = `${filtered.length} ${filtered.length === 1 ? 'resource' : 'resources'}`;

  return (
    <>
      <SEO
        title="Resources | Amartya Finance Society"
        description="Free finance learning resources curated by Amartya, IITM BS."
        canonicalPath="/resources"
      />

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <header className="relative px-[var(--gutter)] pb-[clamp(48px,6vw,88px)] pt-[clamp(120px,14vw,184px)]">
        <div className="grid grid-cols-1 items-end gap-y-10 md:grid-cols-12 md:gap-x-10">
          <div className="min-w-0 md:col-span-7 lg:col-span-8">
            <MaskLines
              as="h1"
              lines={['Resources']}
              className="t-display text-[clamp(48px,9.5vw,176px)] leading-[0.95] text-ink"
            />
          </div>

          <div className="min-w-0 md:col-span-5 lg:col-span-4">
            <p className="t-body max-w-[34rem] text-graphite">
              Free learning material curated by Amartya. The best courses, playlists, reading and
              tools we could find, grouped by type and topic.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-ink">Everything here is free to use.</p>
          </div>
        </div>
      </header>

      {/* ── Library ──────────────────────────────────────────────── */}
      <section aria-label="Resource library" className="px-[var(--gutter)] pb-[clamp(96px,14vw,200px)]">
        <div
          role="search"
          aria-label="Filter resources"
          className="grid grid-cols-1 items-end gap-x-[clamp(16px,3vw,40px)] gap-y-6 sm:grid-cols-2 md:grid-cols-12"
        >
          <div className="min-w-0 sm:col-span-2 md:col-span-12 lg:col-span-4">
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
              className="block min-h-[48px] w-full rounded-none border-0 border-b border-line bg-transparent px-0 py-3 text-[16px] text-ink transition-[border-color,box-shadow] duration-300 placeholder:text-mute-2 hover:border-ink/40 focus:border-green focus:shadow-[0_1px_0_0_var(--color-green)] focus:outline-none"
            />
          </div>
          <Select
            id={`${uid}-type`}
            label="Type"
            value={kind}
            options={kindOptions}
            onChange={(v) => setKind(v as KindFilter)}
            className="min-w-0 md:col-span-4 lg:col-span-3"
          />
          <Select
            id={`${uid}-topic`}
            label="Topic"
            value={topic}
            options={topicOptions}
            onChange={setTopic}
            className="min-w-0 md:col-span-4 lg:col-span-3"
          />
          <Select
            id={`${uid}-level`}
            label="Level"
            value={level}
            options={levelOptions}
            onChange={(v) => setLevel(v as LevelFilter)}
            className="min-w-0 sm:col-span-2 md:col-span-4 lg:col-span-2"
          />
        </div>

        {!isDefault && filtered.length > 0 && (
          <div className="flex min-h-[44px] items-center justify-end pt-3">
            <button type="button" className={`${quietButton} text-[13px]`} onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}
        <p className="sr-only" aria-live="polite">
          {countText} shown
        </p>

        <div className="mt-[clamp(40px,5vw,72px)] flex flex-col gap-[clamp(72px,9vw,140px)]">
          {filtered.length === 0 ? (
            <div className="py-[clamp(40px,6vw,96px)]">
              <h2 className="t-display text-[clamp(28px,3.2vw,48px)] leading-[1.05] text-ink">
                Nothing matches those filters.
              </h2>
              <p className="t-body mt-4 max-w-[34rem] text-graphite">
                Try a broader word, another topic, or a different type or level.
              </p>
              <div className="mt-6">
                <button type="button" className={quietButton} onClick={clearFilters}>
                  Clear filters
                </button>
              </div>
            </div>
          ) : (
            <>
              {featured.length > 0 && (
                <Group
                  id={`${uid}-start`}
                  title="Start here"
                  blurb="New to finance? Begin with these, then branch out by type below."
                >
                  {featured.map((item) => (
                    <ResourceCard key={item.id} item={item} />
                  ))}
                </Group>
              )}
              {groups.map((g) => (
                <Group key={g.id} id={`${uid}-${g.id}`} title={g.plural} blurb={g.blurb}>
                  {g.items.map((item) => (
                    <ResourceCard key={item.id} item={item} />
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
