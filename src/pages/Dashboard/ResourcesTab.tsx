import { useState, useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DashboardShell } from './DashboardShell';
import { Panel, PanelEmpty } from './Panel';
import { Button } from '@/components/ui/Button';
import { Chip, ChipRow } from '@/components/ui/Chip';
import { SearchField } from '@/components/ui/SearchField';
import { Badge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import {
  resourcesData,
  type ResourceCategory,
  type ResourceLevel,
} from '@/content/resources';

const CATEGORIES: ('All' | ResourceCategory)[] = [
  'All',
  'Fundamentals',
  'Valuation',
  'Markets',
  'Economics',
  'Data & Analytics',
  'Case Studies',
];

const LEVELS: { id: 'all' | ResourceLevel; label: string }[] = [
  { id: 'all', label: 'All levels' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

export default function ResourcesTab() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ResourceCategory>('All');
  const [level, setLevel] = useState<'all' | ResourceLevel>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resourcesData.filter((r) => {
      const matchesCategory = category === 'All' || r.category === category;
      const matchesLevel = level === 'all' || r.level === level;
      const matchesQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesLevel && matchesQuery;
    });
  }, [query, category, level]);

  const libraryEmpty = resourcesData.length === 0;

  return (
    <>
      <SEO
        title="Resources | Amartya"
        description="The society's shared library."
        noindex
      />

      <DashboardShell
        title="Resources"
        intro="The society's shared library — notes, models, datasets and reading, open to every member."
      >
        <div className="flex flex-col gap-6">
          {!libraryEmpty && (
            <div className="flex flex-col gap-4">
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder="Search the library…"
                label="Search resources"
                className="max-w-lg"
              />
              <ChipRow>
                {CATEGORIES.map((c) => (
                  <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
                    {c}
                  </Chip>
                ))}
              </ChipRow>
              <ChipRow label="Level">
                {LEVELS.map((l) => (
                  <Chip key={l.id} active={level === l.id} onClick={() => setLevel(l.id)}>
                    {l.label}
                  </Chip>
                ))}
              </ChipRow>
            </div>
          )}

          <Panel>
            {libraryEmpty ? (
              <PanelEmpty
                mark="ledger"
                title="The library is being built"
                body="Study decks, statement models, valuation templates and reading lists are being organised. Members get them here first."
              >
                <Button href={siteConfig.contacts.whatsappCommunityUrl} size="sm">
                  Get notified
                </Button>
              </PanelEmpty>
            ) : filtered.length > 0 ? (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2" role="list">
                {filtered.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-col rounded-xl border border-hairline p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{r.category}</Badge>
                      <Badge variant={r.level === 'advanced' ? 'brand' : 'accent'}>
                        {r.level}
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-[15.5px] font-semibold text-default">
                      {r.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-muted">
                      {r.description}
                    </p>
                    <div className="mt-auto pt-5">
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-link hover:text-teal-500"
                      >
                        Open resource
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                        <span className="sr-only">(opens in new tab)</span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <PanelEmpty
                mark="sparkline"
                title="Nothing matches that search"
                body="Try a different word, or clear the filters to see the whole library."
              >
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                    setLevel('all');
                  }}
                >
                  Clear filters
                </Button>
              </PanelEmpty>
            )}
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}
