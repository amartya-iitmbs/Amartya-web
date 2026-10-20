export interface IitmBsLink {
  id: string;
  title: string;
  category: 'all' | 'portals' | 'academics' | 'exams' | 'student-life';
  categoryLabel: string;
  description: string;
  url: string;
  isExternal: boolean;
  isOfficial: boolean;
  domain: string;
  badge: string;
  highlights: string[];
  isPrimary?: boolean;
}

export const IITM_STUDENT_PORTAL_URL =
  'https://ds.study.iitm.ac.in/auth/login?_gl=1*1w4yo3i*_gcl_aw*R0NMLjE3Nzk3MDczNjAuQ2p3S0NBanc1c19RQmhBZEVpd0FERF9nQmlKREZXOVlMa096akRnc2RqdkxpWGtjU09jM2tIS295Wlh0d1RsbkctcDNYWjlqT3hPZ3RSb0NjRDBRQXZEX0J3RQ..*_gcl_au*MTg0Mjc1MDYyNS4xNzc0MjUzMDA3';

export const iitmBsLinks: IitmBsLink[] = [
  {
    id: 'iitm-bs-student-portal',
    title: 'IITM BS Student Portal Login',
    category: 'portals',
    categoryLabel: 'Official Portals',
    description:
      'The primary single sign-on (SSO) gateway for IIT Madras BS Degree students in Data Science & Applications and Electronic Systems. Access course materials, video lectures, weekly graded assignments, exam schedules, and grade records.',
    url: IITM_STUDENT_PORTAL_URL,
    isExternal: true,
    isOfficial: true,
    domain: 'ds.study.iitm.ac.in',
    badge: 'Official Portal',
    highlights: [
      'Course Dashboard & Video Lectures',
      'Weekly Graded Assignments',
      'Quiz & In-person Exam Registrations',
      'Academic Progress & Grade Reports',
    ],
    isPrimary: true,
  },
];

export const IITM_CATEGORIES = [
  { id: 'all', label: 'All Links' },
  { id: 'portals', label: 'Portals & LMS' },
  { id: 'academics', label: 'Academics' },
  { id: 'exams', label: 'Exams & Quizzes' },
  { id: 'student-life', label: 'Student Life' },
] as const;
