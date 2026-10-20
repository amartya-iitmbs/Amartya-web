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
    expect(heading).toHaveTextContent('From curiosity to value');

    expect(
      screen.getByText(/student-led finance society of the IIT\s*Madras BS\s*Degree/i)
    ).toBeInTheDocument();
  });

  it('renders What we do 4 pillars', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    expect(screen.getByText('Research & analysis')).toBeInTheDocument();
    expect(screen.getByText('Learning & skill building')).toBeInTheDocument();
    expect(screen.getByText('Events & competitions')).toBeInTheDocument();
    expect(screen.getByText('Community & collaboration')).toBeInTheDocument();
  });

  it('gates the community links behind the join form', () => {
    render(
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    );

    // The form is shown, not the links.
    expect(screen.getByLabelText('Full name')).toBeInTheDocument();
    expect(screen.getByLabelText('Student ID')).toBeInTheDocument();
    expect(screen.getByLabelText('Level')).toBeInTheDocument();
    expect(screen.getByLabelText('Programme')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Get the links/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /WhatsApp community/i })
    ).not.toBeInTheDocument();
  });
});
