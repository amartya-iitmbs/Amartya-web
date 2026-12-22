import { act, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { SocialSection } from './SocialSection';

it('keeps profile links available and only accepts measurements from the official frame', () => {
  render(<SocialSection />);
  const profile = screen.getByRole('link', { name: /View profile on Instagram/ });
  const frame = screen.getByTitle('Amartya Finance Society on Instagram') as HTMLIFrameElement;
  expect(frame.src).toBe('https://www.instagram.com/amartya_iitmbs/embed/');
  expect(frame).toHaveAttribute('loading', 'lazy');
  expect(frame).toHaveAttribute('inert');
  const origin = 'https://www.instagram.com';
  function measure(height: number, from = origin, source = frame.contentWindow) {
    const data = JSON.stringify({ type: 'MEASURE', details: { height } });
    act(() => { window.dispatchEvent(new MessageEvent('message', { data, origin: from, source })); });
  }
  measure(434, 'https://example.com');
  measure(434, origin, window);
  measure(99999);
  expect(profile).toBeVisible();
  measure(434);
  expect(frame).toHaveAttribute('height', '434');
  expect(frame).not.toHaveAttribute('inert');
  expect(profile).not.toBeInTheDocument();
  measure(583);
  expect(frame).toHaveAttribute('height', '583');
  expect(screen.getByRole('link', { name: 'Follow on Instagram' })).toHaveAttribute('href', 'https://www.instagram.com/amartya_iitmbs/');
  expect(screen.getByRole('link', { name: 'Connect on LinkedIn' })).toBeVisible();
});
