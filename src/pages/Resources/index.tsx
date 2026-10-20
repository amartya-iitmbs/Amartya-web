import { useState, useMemo } from 'react';
import { ArrowUpRight, FileText, Video, Database, Code2, Link2 } from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip, ChipRow } from '@/components/ui/Chip';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchField } from '@/components/ui/SearchField';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import {
  resourcesData,
  type Resource,
  type ResourceCategory,
  type ResourceLevel,
  type ResourceType,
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

function TypeIcon({ type }: { type: ResourceType }) {
  const cls = 'h-3.5 w-3.5 text-teal-700';
  switch (type) {
    case 'video':
      return <Video className={cls} aria-hidden="true" />;
    case 'dataset':
      return <Database className={cls} aria-hidden="true" />;
    case 'notebook':
      return <Code2 className={cls} aria-hidden="true" />;
    case 'slides':
    case 'notes':
    case 'pdf':
      return <FileText className={cls} aria-hidden="true" />;
    default:
      return <Link2 className={cls} aria-hidden="true" />;
  }
}

export default function ResourcesPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | ResourceCategory>('All');
  const [level, setLevel] = useState<'all' | ResourceLevel>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resourcesData.filter((item: Resource) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesLevel = level === 'all' || item.level === level;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesLevel && matchesQuery;
    });
  }, [query, category, level]);

  const isEmptyLibrary = resourcesData.length === 0;

  return (
    <>
      <SEO
        title="Resources | Amartya Finance Society"
        description="Free finance learning resources curated by Amartya, IITM BS."
        canonicalPath="/resources"
      />

      <PageHeader
        title="Resources"
        intro="Free learning material curated by Amartya — notes, models, datasets and reading, organised by topic and level."
      />

      <Container as="section">
        <div className="pb-24 md:pb-32 -mt-8">
          {!isEmptyLibrary && (
            <div className="flex flex-col gap-5">
              <SearchField
                value={query}
                onChange={setQuery}
                placeholder="Search notes, models, datasets…"
                label="Search resources"
                className="max-w-xl"
              />
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <ChipRow>
                  {CATEGORIES.map((c) => (
                    <Chip
                      key={c}
                      active={category === c}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </Chip>
                  ))}
                </ChipRow>
                <ChipRow label="Level">
                  {LEVELS.map((l) => (
                    <Chip
                      key={l.id}
                      active={level === l.id}
                      onClick={() => setLevel(l.id)}
                    >
                      {l.label}
                    </Chip>
                  ))}
                </ChipRow>
              </div>
            </div>
          )}

          <div className={isEmptyLibrary ? '' : 'mt-12'} data-reveal-group>
            {isEmptyLibrary ? (
              <EmptyState
                mark="ledger"
                title="The library is being built."
                body="We're organising study decks, statement models, valuation templates and reading lists. Join the community to get them as soon as they land."
              >
                <Button href={siteConfig.contacts.whatsappCommunityUrl} size="md">
                  Join the community
                </Button>
              </EmptyState>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item) => (
                  <Card
                    key={item.id}
                    as="article"
                    interactive
                    className="flex flex-col p-6"
                    data-reveal
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>
                        <TypeIcon type={item.type} />
                        {item.category}
                      </Badge>
                      <Badge variant={item.level === 'advanced' ? 'brand' : 'accent'}>
                        {item.level}
                      </Badge>
                    </div>

                    <h2 className="mt-4 font-display text-[1.25rem] leading-snug text-default">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="no-underline text-inherit hover:text-teal-700"
                      >
                        {item.title}
                      </a>
                    </h2>

                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
                      {item.description}
                    </p>

                    {item.tags.length > 0 && (
                      <p className="mt-4 text-[13px] text-subtle-ink">
                        {item.tags.join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto pt-6">
                      <a
                        href={item.url}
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
                  </Card>
                ))}
              </div>
            ) : (
              <EmptyState
                mark="sparkline"
                title="Nothing matches that search."
                body="Try a different word, or clear the filters to see the whole library."
              >
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setQuery('');
                    setCategory('All');
                    setLevel('all');
                  }}
                >
                  Clear filters
                </Button>
              </EmptyState>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}
