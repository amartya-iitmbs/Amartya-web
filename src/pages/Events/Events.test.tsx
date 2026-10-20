import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import EventsPage from './index';

describe('EventsPage', () => {
  it('renders page heading and subtitle', () => {
    render(<EventsPage />);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent('Events');
    expect(
      screen.getByText(/Workshops, bootcamps, competitions/i)
    ).toBeInTheDocument();
  });

  it('renders the Upcoming empty state by default', () => {
    render(<EventsPage />);

    expect(
      screen.getByText('The next season is being planned.')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Join the community/i })
    ).toBeInTheDocument();
  });

  it('shows the Winter Finance Bootcamp when the Past filter is selected', () => {
    render(<EventsPage />);

    fireEvent.click(screen.getByRole('tab', { name: /^Past/ }));

    expect(screen.getByText('Winter Finance Bootcamp')).toBeInTheDocument();
    expect(
      screen.getByText(/A comprehensive introduction to finance for IITM BS students/i)
    ).toBeInTheDocument();
    expect(screen.getByText('2 Jan – 5 Feb 2026')).toBeInTheDocument();
  });

  it('filters by event kind', () => {
    render(<EventsPage />);

    fireEvent.click(screen.getByRole('tab', { name: /^Past/ }));
    expect(screen.getByText('Winter Finance Bootcamp')).toBeInTheDocument();

    // A kind with no events falls through to the no-match empty state.
    fireEvent.change(screen.getByLabelText('Filter by kind'), {
      target: { value: 'competition' },
    });
    expect(
      screen.getByText('Nothing matches those filters.')
    ).toBeInTheDocument();
  });
});
