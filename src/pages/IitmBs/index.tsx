import { useState, useMemo } from 'react';
import {
  GraduationCap,
  ExternalLink,
  Copy,
  Check,
  Lock,
  PlusCircle,
} from 'lucide-react';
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
import { iitmBsLinks, IITM_CATEGORIES, type IitmBsLink } from '@/content/iitmLinks';

/** Portals the directory is ready to list once their URLs are confirmed. */
const PLANNED = [
  { name: 'IITM BS Discourse forum', domain: 'discourse.study.iitm.ac.in' },
  { name: 'Exam & hall ticket portal', domain: 'exam.study.iitm.ac.in' },
  { name: 'Academic calendar & grading policy', domain: 'study.iitm.ac.in' },
];

export default function IitmBsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return iitmBsLinks.filter((link) => {
      const matchesCategory = category === 'all' || link.category === category;
      const matchesQuery =
        !q ||
        link.title.toLowerCase().includes(q) ||
        link.description.toLowerCase().includes(q) ||
        link.domain.toLowerCase().includes(q) ||
        link.highlights.some((h) => h.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  async function handleCopy(url: string, id: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* clipboard blocked — the link is still visible and clickable */
    }
  }

  return (
    <>
      <SEO
        title="BS Corner | Amartya Finance Society"
        description="A curated directory of official IIT Madras BS Degree portals, academic tools and student resources."
        canonicalPath="/bs-corner"
      />

      <PageHeader
        title="BS Corner"
        intro="A curated directory of the official IIT Madras BS Degree portals, academic tools and student resources — all verified, all in one place."
      />

      <Container as="section">
        <div className="pb-24 md:pb-32 -mt-8">
          {/* Filters */}
          <div className="flex flex-col gap-5">
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search portals, tools, keywords…"
              label="Search links"
              className="max-w-xl"
            />
            <ChipRow>
              {IITM_CATEGORIES.map((c) => (
                <Chip
                  key={c.id}
                  active={category === c.id}
                  onClick={() => setCategory(c.id)}
                >
                  {c.label}
                </Chip>
              ))}
            </ChipRow>
          </div>

          {/* Links */}
          <div className="mt-12" data-reveal-group>
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {filtered.map((link: IitmBsLink) => (
                  <Card
                    key={link.id}
                    as="article"
                    tone="paper"
                    interactive
                    className="flex flex-col p-7 sm:p-8"
                    data-reveal
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-teal-700">
                        <GraduationCap className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="accent">{link.badge}</Badge>
                          {link.isOfficial && <Badge>SSO required</Badge>}
                        </div>
                        <p className="mt-2 flex items-center gap-1.5 text-[13px] text-subtle-ink">
                          <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          {link.domain}
                        </p>
                      </div>
                    </div>

                    <h2 className="mt-5 font-display text-[1.375rem] leading-snug text-default">
                      {link.title}
                    </h2>

                    <p className="mt-3 text-[15px] leading-relaxed text-muted">
                      {link.description}
                    </p>

                    {link.highlights.length > 0 && (
                      <ul
                        className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2"
                        role="list"
                      >
                        {link.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-[14px] text-default"
                          >
                            <Check
                              className="mt-1 h-3.5 w-3.5 shrink-0 text-teal-700"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                      <Button href={link.url} size="md">
                        Open portal
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="md"
                        onClick={() => handleCopy(link.url, link.id)}
                      >
                        {copiedId === link.id ? (
                          <>
                            <Check
                              className="h-4 w-4 text-teal-700"
                              aria-hidden="true"
                            />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            Copy link
                          </>
                        )}
                      </Button>
                    </div>
                  </Card>
                ))}

                {/* What's queued to be added */}
                <Card
                  as="article"
                  tone="recessed"
                  className="flex flex-col p-7 sm:p-8"
                  data-reveal
                >
                  <h2 className="font-display text-[1.375rem] leading-snug text-default">
                    More portals are being added
                  </h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">
                    This directory is built to hold the full set of BS Degree
                    resources. These are next, once their URLs are confirmed.
                  </p>

                  <ul className="mt-5 flex flex-col gap-2.5" role="list">
                    {PLANNED.map((p) => (
                      <li
                        key={p.domain}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-paper px-4 py-3"
                      >
                        <span className="text-[14px] font-medium text-default">
                          {p.name}
                        </span>
                        <span className="text-[13px] text-subtle-ink">
                          {p.domain}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-7">
                    <Button
                      href={`mailto:${siteConfig.contacts.email}?subject=Suggest%20a%20link%20for%20BS%20Corner`}
                      variant="secondary"
                      size="md"
                    >
                      <PlusCircle className="h-4 w-4" aria-hidden="true" />
                      Suggest a link
                    </Button>
                  </div>
                </Card>
              </div>
            ) : (
              <EmptyState
                mark="ledger"
                title="No links match that search."
                body="Try a different keyword, or clear the filters to see the whole directory."
              >
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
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
