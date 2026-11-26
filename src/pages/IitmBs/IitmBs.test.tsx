import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import IitmBsPage from './index';
import { IITM_STUDENT_PORTAL_URL } from '@/content/iitmLinks';

function renderPage() {
  render(
    <BrowserRouter>
      <IitmBsPage />
    </BrowserRouter>
  );
}

describe('IitmBsPage', () => {
  it('renders H1 for BS Corner', () => {
    renderPage();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'BS Corner'
    );
  });

  it('renders both programme tabs and the two column headings', () => {
    renderPage();
    expect(screen.getByRole('tab', { name: /Data Science/i })).toBeInTheDocument();
    expect(
      screen.getByRole('tab', { name: /Electronic Systems/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Core academic portals')).toBeInTheDocument();
    expect(screen.getByText('Guides & policy docs')).toBeInTheDocument();
  });

  it('shows the DS study portal with the clean (tracking-free) link', () => {
    renderPage();
    expect(screen.getByText('Official Study Portal')).toBeInTheDocument();

    const openLinks = screen.getAllByRole('link', { name: /Open portal/i });
    const hrefs = openLinks.map((a) => a.getAttribute('href'));
    expect(hrefs).toContain(IITM_STUDENT_PORTAL_URL);
    // Tracking params must be stripped.
    hrefs.forEach((h) => expect(h).not.toMatch(/_gl=|utm_/));
  });

  it('switches the cards when the programme changes', () => {
    renderPage();
    // DS card is visible first.
    expect(screen.getByText('DS Student Handbook')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Electronic Systems/i }));
    expect(screen.getByText('ES Student Handbook')).toBeInTheDocument();
    expect(screen.queryByText('DS Student Handbook')).not.toBeInTheDocument();
  });

  it('has no search box (all links shown by default)', () => {
    renderPage();
    expect(screen.queryByLabelText('Search links')).not.toBeInTheDocument();
    // DS links are visible immediately, with no filtering step.
    expect(screen.getByText('Official Study Portal')).toBeInTheDocument();
  });
});
