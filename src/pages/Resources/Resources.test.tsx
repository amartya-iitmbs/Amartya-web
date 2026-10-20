import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import ResourcesPage from './index';

describe('ResourcesPage', () => {
  it('renders H1 heading and description', () => {
    render(
      <BrowserRouter>
        <ResourcesPage />
      </BrowserRouter>
    );

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Resources');
    expect(
      screen.getByText(/Free learning material curated by Amartya/i)
    ).toBeInTheDocument();
  });

  it('renders the empty state while the library has no resources', () => {
    render(
      <BrowserRouter>
        <ResourcesPage />
      </BrowserRouter>
    );

    expect(screen.getByText('The library is being built.')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Join the community/i })
    ).toBeInTheDocument();
  });

  it('hides the search and filter controls while the library is empty', () => {
    render(
      <BrowserRouter>
        <ResourcesPage />
      </BrowserRouter>
    );

    expect(screen.queryByLabelText('Search resources')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Fundamentals' })
    ).not.toBeInTheDocument();
  });
});
