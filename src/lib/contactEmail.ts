import type { ContactTopic } from '@/content/contact';

export type ContactValues = Record<string, string>;

export interface ContactEmail {
  to: string;
  subject: string;
  body: string;
}

/** Required fields that are still empty, keyed by field id. */
export function validateContact(
  topic: ContactTopic,
  values: ContactValues
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of topic.fields) {
    if (field.required && !values[field.id]?.trim()) {
      errors[field.id] =
        field.type === 'select' ? 'Choose an option.' : 'This field is required.';
    }
  }
  return errors;
}

export function buildContactEmail(
  topic: ContactTopic,
  values: ContactValues,
  to: string
): ContactEmail {
  const tail = values[topic.subjectField]?.trim();
  const subject = tail ? `${topic.subject}: ${tail}` : topic.subject;

  const parts: string[] = [];
  for (const field of topic.fields) {
    const value = values[field.id]?.trim();
    if (!value) continue;
    parts.push(
      field.type === 'textarea' ? `${field.label}:\n${value}` : `${field.label}: ${value}`
    );
  }
  parts.push('Sent from the Amartya website');

  return { to, subject, body: parts.join('\n\n') };
}

export function toMailtoUrl({ to, subject, body }: ContactEmail): string {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function toGmailUrl({ to, subject, body }: ContactEmail): string {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to, su: subject, body });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
