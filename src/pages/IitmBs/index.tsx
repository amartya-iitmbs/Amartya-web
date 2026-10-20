import { useState, useMemo } from 'react';
import {
  BookOpen,
  ClipboardList,
  BarChart3,
  FileText,
  FileCheck2,
  Calendar,
  MessagesSquare,
  Ticket,
  ExternalLink,
  Copy,
  Check,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchField } from '@/components/ui/SearchField';
import { EmptyState } from '@/components/ui/EmptyState';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import {
  iitmResources,
  PROGRAMS,
  type IitmProgram,
  type IitmResource,
  type IitmIcon,
} from '@/content/iitmLinks';

const ICONS: Record<IitmIcon, typeof BookOpen> = {
  book: BookOpen,
  exam: ClipboardList,
  chart: BarChart3,
  doc: FileText,
  'doc-check': FileCheck2,
  calendar: Calendar,
  forum: MessagesSquare,
  ticket: Ticket,
};

export default function IitmBsPage() {
  const [program, setProgram] = useState<IitmProgram>('ds');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return iitmResources.filter((r) => {
      const inProgram = r.programs.includes(program);
      const inQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.badge?.toLowerCase().includes(q) ?? false);
      return inProgram && inQuery;
    });
  }, [program, query]);

  const portals = matches.filter((r) => r.type === 'portal');
  const docs = matches.filter((r) => r.type === 'doc');

  // Does this programme have any links at all (ignoring the search box)?
  const programHasLinks = iitmResources.some((r) => r.programs.includes(program));

  async function handleCopy(url: string, id: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* clipboard blocked — the link is still clickable */
    }
  }

  return (
    <>
      <SEO
        title="BS Corner | Amartya Finance Society"
        description="A curated directory of official IIT Madras BS Degree portals, academic tools and policy documents."
        canonicalPath="/bs-corner"
      />

      <PageHeader
        title="BS Corner"
        intro="Your study zone — every official IIT Madras BS Degree portal, tool and policy document, verified and in one place."
      >
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search portals, tools, keywords…"
          label="Search links"
          className="mx-auto max-w-xl"
        />
      </PageHeader>

      <Container as="section">
        <div className="pb-24 md:pb-32 -mt-10">
          {/* Programme toggle */}
          <div
            className="mx-auto mb-12 grid w-full max-w-2xl grid-cols-2 gap-1 rounded-[1.25rem] border border-hairline bg-paper p-1 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] sm:grid-cols-4 sm:rounded-full"
            role="tablist"
            aria-label="Choose programme"
          >
            {PROGRAMS.map((p) => {
              const active = program === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setProgram(p.id)}
                  className={`cursor-pointer rounded-full px-4 py-2.5 text-[13.5px] font-semibold transition-colors ${
                    active ? 'bg-ink-900 text-white' : 'text-muted hover:text-default'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {!programHasLinks ? (
            <EmptyState
              mark="curve"
              title="Links coming soon."
              body="We're gathering the official portals and documents for this programme. Switch to Data Science or Electronic Systems in the meantime."
            >
              <Button
                href={`mailto:${siteConfig.contacts.email}?subject=Links%20for%20this%20programme`}
                variant="secondary"
                size="md"
              >
                Help us add them
              </Button>
            </EmptyState>
          ) : portals.length === 0 && docs.length === 0 ? (
            <EmptyState
              mark="ledger"
              title="No links match that search."
              body="Try a different keyword, or switch programme to see its portals and documents."
            >
              <Button variant="secondary" size="md" onClick={() => setQuery('')}>
                Clear search
              </Button>
            </EmptyState>
          ) : (
            <div className="grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-2 lg:items-start">
              {/* Core academic portals */}
              <div data-reveal-group>
                <ColumnHeading dot="teal" label="Core academic portals" />
                <ul className="mt-6 flex flex-col gap-4" role="list">
                  {portals.map((r) => (
                    <PortalCard
                      key={r.id}
                      resource={r}
                      Icon={ICONS[r.icon]}
                      copied={copiedId === r.id}
                      onCopy={() => handleCopy(r.url, r.id)}
                    />
                  ))}
                  {portals.length === 0 && (
                    <PlaceholderNote text="Portal links for this programme are being added." />
                  )}
                </ul>
              </div>

              {/* Guides & policy docs */}
              <div data-reveal-group>
                <ColumnHeading dot="orange" label="Guides & policy docs" />
                <ul className="mt-6 flex flex-col gap-4" role="list">
                  {docs.map((r) => (
                    <DocCard key={r.id} resource={r} Icon={ICONS[r.icon]} />
                  ))}
                  {docs.length === 0 && (
                    <PlaceholderNote text="Policy documents for this programme are being added." />
                  )}
                </ul>
              </div>
            </div>
          )}

          {/* Suggest a link */}
          <div className="mt-16 flex flex-col items-center gap-4 rounded-[1.75rem] border border-hairline bg-mist/70 px-6 py-10 text-center">
            <h2 className="font-display text-[1.375rem] text-default">
              Missing an official link?
            </h2>
            <p className="max-w-[46ch] text-[15px] leading-relaxed text-muted">
              BS Corner is curated by students, for students. Tell us which
              portal or document you want added.
            </p>
            <Button
              href={`mailto:${siteConfig.contacts.email}?subject=Suggest%20a%20link%20for%20BS%20Corner`}
              variant="secondary"
              size="md"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Suggest a link
            </Button>
          </div>
        </div>
      </Container>
    </>
  );
}

function ColumnHeading({
  dot,
  label,
  className = '',
}: {
  dot: 'teal' | 'orange';
  label: string;
  className?: string;
}) {
  return (
    <h2
      className={`flex items-center gap-2.5 font-display text-[1.25rem] text-default ${className}`}
    >
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          dot === 'teal' ? 'bg-teal-500' : 'bg-orange-500'
        }`}
        aria-hidden="true"
      />
      {label}
    </h2>
  );
}

function PortalCard({
  resource,
  Icon,
  copied,
  onCopy,
}: {
  resource: IitmResource;
  Icon: typeof BookOpen;
  copied: boolean;
  onCopy: () => void;
}) {
  const live = !resource.pending;

  return (
    <li
      className="group relative flex items-start gap-4 rounded-2xl border border-hairline bg-paper p-5 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-500/40 hover:shadow-[0_14px_30px_-14px_rgb(11_46_51_/_0.18)]"
      data-reveal
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-teal-700">
        <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="font-display text-[1.125rem] leading-snug text-default">
            {resource.title}
          </h3>
          {resource.badge && (
            <span className="rounded-full bg-mint-100 px-2.5 py-0.5 text-[12px] font-medium text-teal-700">
              {resource.badge}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
          {resource.description}
        </p>

        {live ? (
          <div className="mt-3.5 flex flex-wrap items-center gap-4">
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-link hover:text-teal-500"
            >
              Open portal
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in new tab)</span>
            </a>
            <button
              type="button"
              onClick={onCopy}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[13.5px] font-medium text-subtle-ink hover:text-default"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy link
                </>
              )}
            </button>
          </div>
        ) : (
          <p className="mt-3.5 text-[13px] font-medium text-orange-700">
            Link coming soon
          </p>
        )}
      </div>
    </li>
  );
}

function DocCard({
  resource,
  Icon,
}: {
  resource: IitmResource;
  Icon: typeof BookOpen;
}) {
  const live = !resource.pending;
  const Wrapper = live ? 'a' : 'div';

  return (
    <li>
      <Wrapper
        {...(live
          ? {
              href: resource.url,
              target: '_blank',
              rel: 'noopener noreferrer',
            }
          : {})}
        className={`group flex flex-col rounded-2xl border border-hairline bg-paper p-6 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] no-underline transition-all duration-200 ${
          live
            ? 'hover:-translate-y-0.5 hover:border-orange-500/40 hover:shadow-[0_14px_30px_-14px_rgb(11_46_51_/_0.18)]'
            : ''
        }`}
        data-reveal
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/12 text-orange-700">
          <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-display text-[1.125rem] leading-snug text-default">
          {resource.title}
        </h3>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          {resource.description}
        </p>
        {live ? (
          <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold uppercase tracking-wide text-orange-700">
            View document
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
            <span className="sr-only">(opens in new tab)</span>
          </span>
        ) : (
          <span className="mt-4 text-[13px] font-medium text-orange-700">
            Document coming soon
          </span>
        )}
      </Wrapper>
    </li>
  );
}

function PlaceholderNote({ text }: { text: string }) {
  return (
    <li className="rounded-2xl border border-dashed border-hairline bg-mist/50 px-5 py-6 text-[14px] text-muted">
      {text}
    </li>
  );
}
