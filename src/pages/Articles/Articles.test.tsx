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
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Articles');
    expect(screen.getByText(/Read Market Pulse and explore/)).toBeInTheDocument();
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
    fireEvent.click(screen.getByRole('button', { name: 'Market Pulse' }));
    expect(screen.getAllByRole('article')).toHaveLength(articlesData.filter((a) => a.tags.includes('Market Pulse')).length);
    expect(screen.getByRole('heading', { name: /Market Pulse drops every weekend/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'All articles' }));
    expect(screen.getAllByRole('article')).toHaveLength(articlesData.length);
  });

  it('shows an official archive fallback and hides filters for an empty library', () => {
    vi.spyOn(content, 'articlesData', 'get').mockReturnValue([]);
    render(<ArticlesPage />, { wrapper: BrowserRouter });
    expect(screen.getByRole('link', { name: /View all editions/ })).toHaveAttribute('href', newsletter.archive);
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

  it('shows the two latest posts and the official subscription page on the homepage', () => {
    render(<NewsletterSection />, { wrapper: BrowserRouter });
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Market Pulse');
    const latest = articlesData.filter((a) => a.platform === 'substack').slice(0, 2);
    const links = screen.getAllByRole('link', { name: /Read on Substack/ });
    expect(links.map((a) => a.getAttribute('href'))).toEqual(latest.map((a) => a.url));
    expect(screen.getByRole('link', { name: /Subscribe to Market Pulse/ })).toHaveAttribute('href', newsletter.subscribe);
    expect(screen.getByRole('link', { name: /View all editions/ })).toHaveAttribute('href', newsletter.archive);
  });
});
