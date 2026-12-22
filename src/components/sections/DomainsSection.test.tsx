import { describe, it, expect } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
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

  it('turns the wheel when a scroll starts on it and lets the page scroll on at the ends', () => {
    renderDomains();
    const coin = screen.getByRole('heading', { level: 3 });
    const pressed = () => screen.getAllByRole('button', { pressed: true }).at(-1);
    let time = 0;
    const scroll = (target: Element, deltaY: number, after = 500) => {
      const event = new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true });
      Object.defineProperty(event, 'timeStamp', { value: (time += after) });
      act(() => { target.dispatchEvent(event); });
      return event.defaultPrevented;
    };
    expect(scroll(coin, -100)).toBe(false); // already on the first domain
    expect(scroll(document.body, 100)).toBe(false);
    expect(scroll(coin, 100, 50)).toBe(false); // a scroll that began elsewhere passes through
    expect(pressed()).toHaveTextContent('Financial Markets');
    expect(scroll(coin, 100)).toBe(true);
    expect(pressed()).toHaveTextContent('02');
    for (let i = 0; i < 4; i++) scroll(coin, 100);
    expect(pressed()).toHaveTextContent('06');
    expect(scroll(coin, 100, 40)).toBe(false); // same gesture continues down the page
    expect(scroll(document.body, 100, 40)).toBe(false);
    expect(scroll(coin, 100)).toBe(false);
    expect(scroll(coin, -100)).toBe(true);
    expect(pressed()).toHaveTextContent('05');
  });
});
