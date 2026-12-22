import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { pickFeatured } from '@/components/resources/meta';
import { ResourcesSection } from '@/components/sections/ResourcesSection';
import { featuredResources } from '@/content/featuredResources';
import { learningPaths } from '@/content/learningPaths';
import { adminResourceRows } from '@/pages/Admin/contentRows';
import { mergeResources, resourceFromRow, resourceSnapshot } from '@/lib/content';
import ResourcesPage from './index';
import { resourcesData } from '@/content/resources';

function renderLibrary(url = '/resources') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <ResourcesPage />
    </MemoryRouter>
  );
}

const typeSelect = () => screen.getByRole('combobox', { name: 'Type' });
const levelSelect = () => screen.getByRole('combobox', { name: 'Level' });
const searchBox = () => screen.getByRole('searchbox', { name: 'Search resources' });
const topicSelect = () => screen.getByRole('combobox', { name: 'Topic' });

/** Open a filter dropdown and click one of its options. */
function choose(combobox: HTMLElement, option: RegExp) {
  fireEvent.click(combobox);
  fireEvent.click(screen.getByRole('option', { name: option }));
}

/** Titles of every resource card currently rendered (card titles are h3 links). */
const cardTitles = () =>
  screen
    .queryAllByRole('heading', { level: 3 })
    .map((h) => h.textContent?.replace(' (opens in new tab)', ''));

const titlesWhere = (pred: (r: (typeof resourcesData)[number]) => boolean) =>
  resourcesData.filter(pred).map((r) => r.title).sort();

describe('Home resource picks', () => {
  it('renders the three bundled library features in order without live data', () => {
    expect(resourcesData.filter((item) => item.featured)).toEqual(featuredResources);
    render(<MemoryRouter><ResourcesSection /></MemoryRouter>);
    expect(cardTitles()).toEqual([
      'Financial Markets (ECON 252)',
      'Finance Theory I (15.401)',
      'Zerodha Varsity',
    ]);
  });

  const library = adminResourceRows([]);
  const featured = library.filter((row) => row.featured);

  it('matches the full library when live rows promote, edit, or demote resources', () => {
    const promoted = { ...library[0], featured: true };
    const edited = { ...featured[0], title: 'Updated course' };
    const demoted = featured.map((item) => ({ ...item, featured: false }));
    for (const live of [[promoted, edited], [demoted[0]], demoted, [library[0], ...demoted]]) {
      expect(pickFeatured(mergeResources(live, featuredResources)))
        .toEqual(pickFeatured(mergeResources(live, resourcesData)));
    }
    expect(pickFeatured(mergeResources([promoted, edited], featuredResources)))
      .toEqual([resourceFromRow(promoted), resourceFromRow(edited), featuredResources[1]]);
  });

  it('fills a hidden featured slot from a partial library and retains it for admin edits only', async () => {
    const hidden = { ...featured[0], hidden: true };
    const snapshot = await resourceSnapshot([hidden]);
    const picks = pickFeatured(mergeResources(snapshot.rows, snapshot.fallback ?? featuredResources));
    expect(picks).toEqual([featuredResources[1], featuredResources[2], resourcesData[0]]);
    expect(mergeResources([hidden], resourcesData).some(item => item.id === hidden.id)).toBe(false);
    const admin = adminResourceRows([hidden]);
    expect(admin).toHaveLength(resourcesData.length);
    expect(admin[0]).toMatchObject({ id: hidden.id, hidden: true, bundled: true });
  });

  it('keeps visibility decisions without needing extra data when enough rows are visible', async () => {
    const rows = library.map(item => ({ ...item, hidden: !!item.featured }));
    expect((await resourceSnapshot(rows)).fallback).toBeUndefined();
    expect(pickFeatured(mergeResources(rows, featuredResources))).toEqual(pickFeatured(mergeResources(rows, resourcesData)));
    expect(mergeResources(library.map(item => ({ ...item, hidden: true })), resourcesData)).toEqual([]);
  });
});

describe('ResourcesPage', () => {
  it('resolves every step in each path to a distinct library item', () => {
    expect(new Set(resourcesData.map((item) => item.id)).size).toBe(resourcesData.length);
    expect(new Set(resourcesData.map((item) => item.url)).size).toBe(resourcesData.length);
    for (const path of learningPaths) {
      expect(new Set(path.steps).size).toBe(path.steps.length);
      for (const id of path.steps) {
        expect(resourcesData.find((item) => item.id === id)?.url).toMatch(/^https:\/\//);
      }
    }
  });

  it('opens a linked path in order and keeps original step numbers while filtering', () => {
    renderLibrary('/resources?path=fintech');
    const chooser = screen.getByRole('combobox', { name: 'Learning path' });
    expect(chooser).toHaveTextContent('Fintech');
    expect(cardTitles()).toEqual([
      'Finance and capital markets',
      'FinTech: Shaping the Financial World (15.S08)',
      'Blockchain and Money (15.S12)',
    ]);
    choose(levelSelect(), /^Advanced$/);
    expect(cardTitles()).toEqual(['Blockchain and Money (15.S12)']);
    expect(screen.getByText('Step 03')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(cardTitles()).toHaveLength(resourcesData.length);
    choose(chooser, /^Equity Research$/);
    expect(screen.getByRole('heading', { name: 'Equity Research' })).toBeInTheDocument();
    expect(cardTitles()[0]).toBe('Your Guide to Financial Statements');
  });

  it('keeps the resource link usable if its cover fails', () => {
    renderLibrary();
    const cover = screen.getByRole('img', { name: 'Zerodha Varsity cover' });
    fireEvent.error(cover);
    expect(cover).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Zerodha Varsity/ })).toHaveAttribute('href', 'https://zerodha.com/varsity/');
  });

  it('renders the H1 heading and intro', () => {
    renderLibrary();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Resources');
    expect(screen.getByText(/^Free learning material curated by Amartya\./)).toBeInTheDocument();
    expect(screen.getByText(/Everything here is free/)).toBeInTheDocument();
  });

  it('lists every resource once, with featured items under Start here', () => {
    renderLibrary();

    expect(typeSelect()).toHaveTextContent(/^All types$/);
    expect(levelSelect()).toHaveTextContent(/^All levels$/);

    const titles = cardTitles();
    expect(titles).toHaveLength(resourcesData.length);
    expect(new Set(titles).size).toBe(resourcesData.length);

    const startHere = screen.getByRole('region', { name: 'Start here' });
    const varsity = within(startHere).getByRole('link', { name: /Zerodha Varsity/ });
    expect(varsity).toHaveAttribute('href', 'https://zerodha.com/varsity/');
    expect(varsity).toHaveAttribute('target', '_blank');
    expect(varsity).toHaveAccessibleName(/^Zerodha Varsity\s?\(opens in new tab\)$/);

    // One link per card, plus one Wikipedia link per topic.
    const topicLinks = resourcesData.reduce((n, r) => n + r.topics.length, 0);
    expect(screen.getAllByRole('link')).toHaveLength(resourcesData.length + topicLinks);
    expect(screen.getAllByRole('link', { name: /on Wikipedia/ })).toHaveLength(topicLinks);

    expect(screen.getByRole('heading', { level: 2, name: 'Playlists' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Courses' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Tools' })).toBeInTheDocument();
  });

  it('only offers types that have items (no Books while there are none)', () => {
    renderLibrary();
    expect(resourcesData.some((r) => r.kind === 'book')).toBe(false);

    fireEvent.click(typeSelect());
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'All types',
      'Playlists',
      'Courses',
      'Reading',
      'Tools',
    ]);
    fireEvent.keyDown(typeSelect(), { key: 'Escape' });
    expect(screen.queryByRole('heading', { level: 2, name: 'Books' })).not.toBeInTheDocument();

    fireEvent.click(levelSelect());
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual([
      'All levels',
      'Beginner',
      'Intermediate',
      'Advanced',
    ]);
  });

  it('shows only courses when Type is set to Courses', () => {
    renderLibrary();

    choose(typeSelect(), /^Courses$/);
    expect(typeSelect()).toHaveTextContent(/^Courses$/);

    expect(cardTitles().sort()).toEqual(titlesWhere((r) => r.kind === 'course'));
    expect(screen.queryByRole('region', { name: 'Start here' })).not.toBeInTheDocument();
    expect(screen.queryByText('Zerodha Varsity')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Courses' })).toBeInTheDocument();
  });

  it('filters by topic, together with the other filters', () => {
    renderLibrary();

    expect(topicSelect()).toHaveTextContent(/^All topics$/);
    choose(topicSelect(), /^Private equity$/);

    expect(topicSelect()).toHaveTextContent(/^Private equity$/);
    expect(cardTitles().sort()).toEqual(titlesWhere((r) => r.topics.includes('Private equity')));

    choose(topicSelect(), /^Quant$/);
    choose(levelSelect(), /^Advanced$/);
    const expected = titlesWhere((r) => r.level === 'advanced' && r.topics.includes('Quant'));
    expect(expected.length).toBeGreaterThan(0);
    expect(cardTitles().sort()).toEqual(expected);

    choose(topicSelect(), /^All topics$/);
    expect(cardTitles().sort()).toEqual(titlesWhere((r) => r.level === 'advanced'));
  });

  it('links each topic to its Wikipedia article', () => {
    renderLibrary();
    const [pe] = screen.getAllByRole('link', { name: /^Private equity\s?on Wikipedia/ });
    expect(pe).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Private_equity');
    expect(pe).toHaveAttribute('target', '_blank');
  });

  it('narrows results with search', () => {
    renderLibrary();

    fireEvent.change(searchBox(), { target: { value: 'shiller' } });

    expect(cardTitles()).toEqual(['Financial Markets (ECON 252)']);
  });

  it('shows a no-match state that can clear filters', () => {
    renderLibrary();

    choose(typeSelect(), /^Tools$/);
    choose(topicSelect(), /^Accounting$/);
    fireEvent.change(searchBox(), { target: { value: 'zzzz no such thing' } });

    expect(screen.getByText('Nothing matches those filters.')).toBeInTheDocument();
    expect(cardTitles()).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(searchBox()).toHaveValue('');
    expect(typeSelect()).toHaveTextContent(/^All types$/);
    expect(topicSelect()).toHaveTextContent(/^All topics$/);
    expect(cardTitles()).toHaveLength(resourcesData.length);
  });
});
