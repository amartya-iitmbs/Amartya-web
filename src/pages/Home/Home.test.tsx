import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router';
import HomePage from './index';

describe('HomePage', () => {
  it('renders H1 and supporting description', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Where Wealth Becomes Wisdom');

    expect(
      screen.getByText(/student-led finance society of the IIT\s*Madras BS\s*Degree/i)
    ).toBeInTheDocument();
  });

  it('renders every home section in story order', () => {
    const { container } = render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    const ids = Array.from(container.querySelectorAll('section[id]')).map((s) => s.id);
    expect(ids).toEqual([
      'top',
      'philosophy',
      'impact',
      'domains',
      'events',
      'resources-teaser',
      'newsletter',
      'community',
      'collaborations',
      'join',
    ]);
  });

  it('uses only the official registration flow and keeps direct community links private', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    const form = screen.getByRole('link', { name: /Register in Google Forms/i });
    expect(form).toHaveAttribute('href', 'https://forms.gle/mD82hqvpjkRpgNWP9');
    expect(form).toHaveAttribute('target', '_blank');
    expect(document.querySelector('form, input[type="email"], a[href*="chat.whatsapp.com"]')).toBeNull();
    expect(
      screen.queryByRole('link', { name: /WhatsApp community/i })
    ).not.toBeInTheDocument();
  });
});
