import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { domains } from '@/content/domains';
import { DomainsSection } from './DomainsSection';

function renderDomains() {
  return render(
    <MemoryRouter>
      <DomainsSection />
    </MemoryRouter>
  );
}

describe('Domain discovery', () => {
  it('opens each named domain from the index and links to its resources', () => {
    renderDomains();
    for (const domain of domains) {
      fireEvent.click(screen.getByRole('button', { name: 'View all domains' }));
      fireEvent.click(screen.getByRole('button', { name: domain.name }));
      expect(screen.queryByRole('list', { name: 'Domain index' })).not.toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(domain.name);
      expect(screen.getByRole('link', { name: /Explore learning path/ })).toHaveAttribute(
        'href',
        '/resources?path=' + domain.path,
      );
      expect(screen.getByRole('region', { name: /Domains of study/ })).toHaveFocus();
    }
  });

  it('supports direct selection, arrow keys and wrapping to the first domain', () => {
    renderDomains();
    const select = screen.getByRole('button', { name: '04 Show Financial Research' });
    fireEvent.click(select);
    expect(select).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(select, { key: 'End' });
    const last = screen.getByRole('button', { name: '06 Show Economics & Policy' });
    expect(last).toHaveFocus();
    fireEvent.keyDown(last, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: '01 Show Financial Markets' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: /Previous domain/ }));
    expect(last).toHaveAttribute('aria-pressed', 'true');
  });
});
