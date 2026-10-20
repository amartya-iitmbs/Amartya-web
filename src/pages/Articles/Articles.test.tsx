import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import ArticlesPage from './index';

describe('ArticlesPage', () => {
  it('renders H1 heading and description', () => {
    render(
      <BrowserRouter>
        <ArticlesPage />
      </BrowserRouter>
    );

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Articles');
    expect(
      screen.getByText(
        'Research notes, explainers and commentary written by Amartya members.'
      )
    ).toBeInTheDocument();
  });

  it('renders the empty state when no articles are present', () => {
    render(
      <BrowserRouter>
        <ArticlesPage />
      </BrowserRouter>
    );

    expect(
      screen.getByText('The first pieces are being written.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Follow on Instagram/i })
    ).toBeInTheDocument();
  });

  it('hides the filter controls while the library is empty', () => {
    render(
      <BrowserRouter>
        <ArticlesPage />
      </BrowserRouter>
    );

    expect(
      screen.queryByRole('button', { name: /All platforms/i })
    ).not.toBeInTheDocument();
  });
});
