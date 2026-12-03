import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import EventsPage from './index';

const whenSelect = () => screen.getByRole('combobox', { name: 'When' });
const kindSelect = () => screen.getByRole('combobox', { name: 'Kind' });

/** Open a filter dropdown and click one of its options. */
function choose(combobox: HTMLElement, option: RegExp) {
  fireEvent.click(combobox);
  fireEvent.click(screen.getByRole('option', { name: option }));
}

describe('EventsPage', () => {
  it('renders page heading and subtitle', () => {
    render(<EventsPage />);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveTextContent('Events');
    expect(
      screen.getByText(/Workshops, bootcamps, competitions/i)
    ).toBeInTheDocument();
  });

  it('shows all events by default', () => {
    render(<EventsPage />);

    // Both filters default to "All", so every event is listed up front.
    expect(whenSelect()).toHaveTextContent(/^All$/);
    expect(kindSelect()).toHaveTextContent(/^All kinds$/);
    expect(screen.getByText('Winter Finance Bootcamp')).toBeInTheDocument();
    expect(screen.getByText('2 Jan – 5 Feb 2025')).toBeInTheDocument();
  });

  it('lists timeframe and kind options with human labels', () => {
    render(<EventsPage />);

    fireEvent.click(whenSelect());
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(
      expect.arrayContaining([expect.stringMatching(/^All/), expect.stringMatching(/^Upcoming/), expect.stringMatching(/^Past/)])
    );
    fireEvent.keyDown(whenSelect(), { key: 'Escape' });

    fireEvent.click(kindSelect());
    expect(screen.getByRole('option', { name: 'Speaker session' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Case study' })).toBeInTheDocument();
  });

  it('shows the Winter Finance Bootcamp when the Past filter is selected', () => {
    render(<EventsPage />);

    choose(whenSelect(), /^Past/);

    expect(whenSelect()).toHaveTextContent(/^Past$/);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByText('Winter Finance Bootcamp')).toBeInTheDocument();
    expect(
      screen.getByText(/A comprehensive introduction to finance for IITM BS students/i)
    ).toBeInTheDocument();
    expect(screen.getByText('2 Jan – 5 Feb 2025')).toBeInTheDocument();
  });

  it('filters by event kind and can clear filters', () => {
    render(<EventsPage />);

    choose(whenSelect(), /^Past/);
    expect(screen.getByText('Winter Finance Bootcamp')).toBeInTheDocument();

    // A kind with no events falls through to the no-match empty state.
    choose(kindSelect(), /^Competition/);
    expect(kindSelect()).toHaveTextContent(/^Competition$/);
    expect(screen.getByText('Nothing matches those filters.')).toBeInTheDocument();
    expect(screen.queryByText('Winter Finance Bootcamp')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(whenSelect()).toHaveTextContent(/^All$/);
    expect(kindSelect()).toHaveTextContent(/^All kinds$/);
    expect(screen.getByText('Winter Finance Bootcamp')).toBeInTheDocument();
  });
});
