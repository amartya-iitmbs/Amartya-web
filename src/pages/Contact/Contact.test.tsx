import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import ContactPage from './index';
import ContactTopicPage from './TopicPage';
import { buildContactEmail, validateContact } from '@/lib/contactEmail';
import { contactTopics } from '@/content/contact';

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact/:topic" element={<ContactTopicPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Contact hub', () => {
  it('lists the four contact options', () => {
    renderAt('/contact');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Get in touch');
    expect(screen.getByText('Collaborate')).toBeInTheDocument();
    expect(screen.getByText('Join the society')).toBeInTheDocument();
    expect(screen.getByText('Propose an event')).toBeInTheDocument();
    expect(screen.getByText('Suggestion')).toBeInTheDocument();
  });

  it('renders a topic page with its form fields', () => {
    renderAt('/contact/propose-event');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Propose an event');
    expect(screen.getByLabelText(/Event title/i)).toBeInTheDocument();
  });

  it('flags required fields that are empty', () => {
    renderAt('/contact/suggestion');
    fireEvent.click(screen.getByRole('button', { name: /Open in email app/i }));
    expect(screen.getByText('Your suggestion').closest('div')).toBeTruthy();
    expect(screen.getAllByText(/required|Choose an option/i).length).toBeGreaterThan(0);
  });
});

describe('contact email builder', () => {
  const collaborate = contactTopics[0];

  it('requires the topic fields', () => {
    const errors = validateContact(collaborate, {});
    expect(Object.keys(errors).length).toBeGreaterThan(0);
  });

  it('puts the subject field into the subject line and labels the body', () => {
    const email = buildContactEmail(
      collaborate,
      { name: 'Asha', organisation: 'Fin Club', type: 'Joint event', idea: 'A workshop' },
      'finance.society@study.iitm.ac.in'
    );
    expect(email.to).toBe('finance.society@study.iitm.ac.in');
    expect(email.subject).toBe('Collaboration: Fin Club');
    expect(email.body).toContain('Your name: Asha');
    expect(email.body).toContain('What do you have in mind?');
  });
});
