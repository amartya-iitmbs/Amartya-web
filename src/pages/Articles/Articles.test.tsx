import { describe, it, expect, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import * as content from '@/content/articles';
import { newsletter } from '@/config/newsletter';
import { ArticlePreview } from '@/components/articles/ArticlePreview';
import { NewsletterSection } from '@/components/sections/NewsletterSection';
import ArticlesPage from './index';

const { articlesData } = content;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ArticlesPage', () => {
  it('renders an H1, description and newest-first canonical publication links', () => {
    render(<ArticlesPage />, { wrapper: BrowserRouter });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Market Pulse');
    expect(document.title).toBe('Market Pulse | Amartya Finance Society');
    expect(screen.getByRole('link', { name: /Subscribe to Market Pulse/ })).toHaveAttribute('href', newsletter.subscribe);
    expect(screen.getByRole('link', { name: /Substack archive/ })).toHaveAttribute('href', newsletter.archive);
    expect(screen.getByText(/Market Pulse is Amartya’s newsletter/)).toBeInTheDocument();
    const items = screen.getAllByRole('article');
    expect(items).toHaveLength(articlesData.length);
    expect(items.length).toBeGreaterThanOrEqual(3);
    const dates = items.map((item) => item.querySelector('time')?.dateTime);
    expect(dates).toEqual([...dates].sort().reverse());
    items.forEach((item, index) => {
      const article = articlesData[index];
      expect(within(item).getByRole('heading')).toHaveTextContent(article.title);
      expect(within(item).getByRole('link')).toHaveAttribute('href', article.url);
    });
  });

  it('filters by actual topics and clears the filter', () => {
    render(<ArticlesPage />, { wrapper: BrowserRouter });
    expect(screen.queryByRole('button', { name: 'Market Pulse' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Interest rates' }));
    expect(screen.getAllByRole('article')).toHaveLength(articlesData.filter((a) => a.tags.includes('Interest rates')).length);
    expect(screen.getByRole('heading', { name: /Market Pulse drops every weekend/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All articles' }));
    expect(screen.getAllByRole('article')).toHaveLength(articlesData.length);
  });

  it('shows an official archive fallback and hides filters for an empty library', () => {
    vi.spyOn(content, 'articlesData', 'get').mockReturnValue([]);
    render(<ArticlesPage />, { wrapper: BrowserRouter });
    expect(screen.getByRole('link', { name: /Substack archive/ })).toHaveAttribute('href', newsletter.archive);
    expect(screen.queryByRole('group', { name: 'Filter by topic' })).not.toBeInTheDocument();
  });

  it('keeps an article accessible if its cover cannot load', () => {
    const post = articlesData.find((a) => a.thumbnail?.alt)!;
    render(<ArticlePreview article={post} />);
    const cover = screen.getByRole('img');
    fireEvent.error(cover);
    expect(cover).not.toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', post.url);
  });

  it('keeps the homepage anchor and routes readers to one archive without repeating articles', () => {
    render(<NewsletterSection />, { wrapper: BrowserRouter });
    const newsletterSection = screen.getByRole('region', { name: 'Market Pulse' });
    expect(newsletterSection).toHaveAttribute('id', 'newsletter');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Read articles' })).toHaveAttribute('href', '/articles');
    expect(screen.getByRole('link', { name: /Subscribe to Market Pulse/ })).toHaveAttribute('href', newsletter.subscribe);
  });
});
