import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { JoinSection } from './JoinSection';

it('only loads Google Forms on request and preserves the frame and fallback after closing', () => {
  const { container } = render(<JoinSection />);
  const link = screen.getByRole('link', { name: /Register in Google Forms/ });
  expect(link).toHaveAttribute('href', 'https://forms.gle/mD82hqvpjkRpgNWP9');
  expect(container.querySelector('iframe')).toBeNull();

  const details = container.querySelector('details')!;
  details.open = true;
  fireEvent(details, new Event('toggle'));
  const form = screen.getByTitle('Amartya Finance Society membership form');
  expect(form).toHaveAttribute('src', 'https://docs.google.com/forms/d/e/1FAIpQLSceYVGegZPvh-WYrw6iWGtUxCCCw1zci5qxCW1b63O2gK98sQ/viewform?embedded=true');
  expect(form).toHaveAttribute('loading', 'lazy');
  expect(form).toHaveAttribute('width', '640');
  expect(form).toHaveAttribute('height', '1200');
  details.open = false;
  fireEvent(details, new Event('toggle'));
  expect(form).toBeInTheDocument();
  expect(link).toBeVisible();
});
