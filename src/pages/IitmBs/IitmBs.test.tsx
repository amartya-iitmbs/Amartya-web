import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import IitmBsPage from './index';
import { IITM_STUDENT_PORTAL_URL } from '@/content/iitmLinks';

describe('IitmBsPage', () => {
  it('renders H1 for BS Corner', () => {
    render(
      <BrowserRouter>
        <IitmBsPage />
      </BrowserRouter>
    );

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('BS Corner');
  });

  it('renders the student portal card with the correct link', () => {
    render(
      <BrowserRouter>
        <IitmBsPage />
      </BrowserRouter>
    );

    expect(screen.getByText('IITM BS Student Portal Login')).toBeInTheDocument();
    expect(screen.getByText('ds.study.iitm.ac.in')).toBeInTheDocument();

    const portalLink = screen.getByRole('link', { name: /Open portal/i });
    expect(portalLink).toHaveAttribute('href', IITM_STUDENT_PORTAL_URL);
  });

  it('renders search bar and category filter controls', () => {
    render(
      <BrowserRouter>
        <IitmBsPage />
      </BrowserRouter>
    );

    expect(screen.getByLabelText('Search links')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'All Links' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Portals & LMS' })
    ).toBeInTheDocument();
  });

  it('shows a no-match state for a search with no results', () => {
    render(
      <BrowserRouter>
        <IitmBsPage />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByLabelText('Search links'), {
      target: { value: 'zzzznomatch' },
    });

    expect(screen.getByText('No links match that search.')).toBeInTheDocument();
  });
});
