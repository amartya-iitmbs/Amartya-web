import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import ResourcesPage from './index';
import { resourcesData } from '@/content/resources';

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

describe('ResourcesPage', () => {
  it('renders the H1 heading and intro', () => {
    render(<ResourcesPage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Resources');
    expect(screen.getByText(/^Free learning material curated by Amartya\./)).toBeInTheDocument();
    expect(screen.getByText(/Everything here is free/)).toBeInTheDocument();
  });

  it('lists every resource once, with featured items under Start here', () => {
    render(<ResourcesPage />);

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
    render(<ResourcesPage />);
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
    render(<ResourcesPage />);

    choose(typeSelect(), /^Courses$/);
    expect(typeSelect()).toHaveTextContent(/^Courses$/);

    expect(cardTitles().sort()).toEqual(titlesWhere((r) => r.kind === 'course'));
    expect(screen.queryByRole('region', { name: 'Start here' })).not.toBeInTheDocument();
    expect(screen.queryByText('Zerodha Varsity')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Courses' })).toBeInTheDocument();
  });

  it('filters by topic, together with the other filters', () => {
    render(<ResourcesPage />);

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
    render(<ResourcesPage />);
    const [pe] = screen.getAllByRole('link', { name: /^Private equity\s?on Wikipedia/ });
    expect(pe).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Private_equity');
    expect(pe).toHaveAttribute('target', '_blank');
  });

  it('narrows results with search', () => {
    render(<ResourcesPage />);

    fireEvent.change(searchBox(), { target: { value: 'shiller' } });

    expect(cardTitles()).toEqual(['Financial Markets (ECON 252)']);
  });

  it('shows a no-match state that can clear filters', () => {
    render(<ResourcesPage />);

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
