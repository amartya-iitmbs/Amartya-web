import { Users, Lightbulb, MessageSquare, UserPlus, type LucideIcon } from 'lucide-react';

export type ContactFieldType = 'text' | 'textarea' | 'select';

export interface ContactField {
  id: string;
  label: string;
  type: ContactFieldType;
  required?: boolean;
  placeholder?: string;
  options?: readonly string[];
  /** Spans the full width of the form grid. */
  wide?: boolean;
}

export interface ContactOption {
  label: string;
  blurb: string;
  path: string;
  icon: LucideIcon;
}

export interface ContactTopic extends ContactOption {
  slug: 'collaborate' | 'propose-event' | 'suggestion';
  /** Page heading and intro. */
  title: string;
  intro: string;
  /** Subject line prefix; `subjectField` is appended when filled. */
  subject: string;
  subjectField: string;
  fields: ContactField[];
  tips: string[];
}

export const contactTopics: ContactTopic[] = [
  {
    slug: 'collaborate',
    path: '/contact/collaborate',
    label: 'Collaborate',
    blurb: 'Partnerships and joint projects',
    icon: Users,
    title: 'Collaborate with Amartya',
    intro:
      'A joint event, a research piece, a community partnership. Tell us who you are and what you would like to build together.',
    subject: 'Collaboration',
    subjectField: 'organisation',
    fields: [
      { id: 'name', label: 'Your name', type: 'text', required: true },
      {
        id: 'organisation',
        label: 'Organisation or community',
        type: 'text',
        required: true,
        placeholder: 'Company, club, collective, or just you',
      },
      {
        id: 'type',
        label: 'Kind of collaboration',
        type: 'select',
        required: true,
        options: ['Joint event', 'Research or content', 'Community partnership', 'Sponsorship', 'Something else'],
      },
      { id: 'link', label: 'Website or profile', type: 'text', placeholder: 'https://' },
      {
        id: 'idea',
        label: 'What do you have in mind?',
        type: 'textarea',
        required: true,
        wide: true,
      },
    ],
    tips: [
      'Say who you are and what you would like to build together.',
      'Mention any dates that matter.',
      'A link to your work or community helps us understand the fit.',
    ],
  },
  {
    slug: 'propose-event',
    path: '/contact/propose-event',
    label: 'Propose an event',
    blurb: 'Workshop, speaker or competition idea',
    icon: Lightbulb,
    title: 'Propose an event',
    intro:
      'Have a workshop, speaker session or competition in mind? Pitch it to the core team.',
    subject: 'Event proposal',
    subjectField: 'title',
    fields: [
      { id: 'name', label: 'Your name', type: 'text', required: true },
      {
        id: 'studentId',
        label: 'Student ID',
        type: 'text',
        placeholder: 'If you are an IITM BS student',
      },
      {
        id: 'title',
        label: 'Event title',
        type: 'text',
        required: true,
        wide: true,
      },
      {
        id: 'format',
        label: 'Format',
        type: 'select',
        required: true,
        options: ['Workshop', 'Speaker session', 'Competition', 'Case study', 'Bootcamp', 'Something else'],
      },
      {
        id: 'mode',
        label: 'Mode',
        type: 'select',
        required: true,
        options: ['Online', 'In person', 'Hybrid'],
      },
      {
        id: 'timeframe',
        label: 'Preferred timing',
        type: 'text',
        placeholder: 'e.g. March, weekends',
        wide: true,
      },
      {
        id: 'details',
        label: 'What is it, and who is it for?',
        type: 'textarea',
        required: true,
        wide: true,
      },
      {
        id: 'host',
        label: 'Speaker or host details',
        type: 'textarea',
        wide: true,
      },
    ],
    tips: [
      'A clear title and format make a proposal easy to weigh.',
      'Rough dates are fine. Tell us what is flexible.',
      'Say who it is for and what they will take away.',
    ],
  },
  {
    slug: 'suggestion',
    path: '/contact/suggestion',
    label: 'Suggestion',
    blurb: 'Feedback for the core team',
    icon: MessageSquare,
    title: 'Share a suggestion',
    intro:
      'Tell us what to add, fix or do differently, whether it is about events, BS Corner, the website or the community.',
    subject: 'Suggestion',
    subjectField: 'about',
    fields: [
      { id: 'name', label: 'Your name', type: 'text' },
      {
        id: 'about',
        label: 'About',
        type: 'select',
        required: true,
        options: ['Events', 'BS Corner', 'The website', 'The community', 'Something else'],
      },
      {
        id: 'suggestion',
        label: 'Your suggestion',
        type: 'textarea',
        required: true,
        wide: true,
      },
    ],
    tips: [
      'Be specific: what you saw, and what you would change.',
      'Name is optional. Leave it blank to stay anonymous.',
    ],
  },
];

export const joinOption: ContactOption = {
  label: 'Join the society',
  blurb: 'Fill the one-time member form',
  path: '/#join',
  icon: UserPlus,
};

/** Everything under the navbar's Contact menu, in display order. */
export const contactOptions: ContactOption[] = [
  contactTopics[0],
  joinOption,
  contactTopics[1],
  contactTopics[2],
];

export function findContactTopic(slug: string | undefined): ContactTopic | undefined {
  return contactTopics.find((t) => t.slug === slug);
}
