// Clean portal URL (DS SSO), kept for backward reference. The links below were
// stripped of `_gl`, `utm_*` and other tracking params.
export const IITM_STUDENT_PORTAL_URL = 'https://ds.study.iitm.ac.in/auth/login';

export type IitmProgram = 'ds' | 'es' | 'mg' | 'ae';
export type IitmItemType = 'portal' | 'doc';
export type IitmIcon =
  | 'book'
  | 'exam'
  | 'chart'
  | 'doc'
  | 'doc-check'
  | 'calendar'
  | 'forum'
  | 'ticket';

export interface IitmResource {
  id: string;
  /** Which programmes this card belongs to (Looker Studio is shared). */
  programs: IitmProgram[];
  type: IitmItemType;
  title: string;
  /** Short pill shown beside the title. */
  badge?: string;
  description: string;
  url: string;
  icon: IitmIcon;
  /** True until the owner supplies the real link. */
  pending?: boolean;
}

export const PROGRAMS: { id: IitmProgram; label: string }[] = [
  { id: 'ds', label: 'Data Science' },
  { id: 'es', label: 'Electronic Systems' },
  { id: 'mg', label: 'Management' },
  { id: 'ae', label: 'Aerospace' },
];

/**
 * BS Corner directory. DS and ES links are live; Management and Aerospace are
 * structural placeholders until the owner supplies their portals and documents.
 */
export const iitmResources: IitmResource[] = [
  // ─── Data Science ───
  {
    id: 'ds-study-portal',
    programs: ['ds'],
    type: 'portal',
    title: 'Official Study Portal',
    badge: 'Core portal',
    description:
      'Access your DS course content, live lectures, assignments and curriculum updates.',
    url: 'https://ds.study.iitm.ac.in/auth/login',
    icon: 'book',
  },
  {
    id: 'ds-oppe',
    programs: ['ds'],
    type: 'portal',
    title: 'OPPE Exam Link',
    badge: 'Exams',
    description:
      'Online Proctored Programming Exam portal for active exam sessions and schedules.',
    url: 'https://study.iitm.ac.in/ds/exam.html',
    icon: 'exam',
  },
  {
    id: 'looker',
    programs: ['ds', 'es'],
    type: 'portal',
    title: 'Looker Studio',
    badge: 'Student data',
    description:
      'Official dashboard for your student data, records and course stats.',
    url: 'https://datastudio.google.com/u/0/reporting/d02dac13-665b-49cc-8d51-0451268a6a3e/page/p_cj44rizltd?s=k3kRC9kDo54',
    icon: 'chart',
  },
  {
    id: 'ds-handbook',
    programs: ['ds'],
    type: 'doc',
    title: 'DS Student Handbook',
    description:
      'Official handbook covering DS programme policies, requirements and codes.',
    url: 'https://docs.google.com/document/d/e/2PACX-1vRxGnnDCVAO3KX2CGtMIcJQuDrAasVk2JHbDxkjsGrTP5ShhZK8N6ZSPX89lexKx86QPAUswSzGLsOA/pub',
    icon: 'doc',
  },
  {
    id: 'ds-grading',
    programs: ['ds'],
    type: 'doc',
    title: 'DS Grading Document',
    description:
      'Detailed grading criteria, passing standards and mark calculations.',
    url: 'https://docs.google.com/document/d/e/2PACX-1vSUvKzH7yIXNVwUgRYSIT8M0x1jhFSkslEtj9UPo3dtWI_sJ38Hh_PzbBygpF0vIOo8K7lTy-uYkqdu/pub',
    icon: 'doc-check',
  },

  // ─── Electronic Systems ───
  {
    id: 'es-study-portal',
    programs: ['es'],
    type: 'portal',
    title: 'Official Study Portal',
    badge: 'Core portal',
    description:
      'Access your ES course content, live lectures, assignments and curriculum updates.',
    url: 'https://es.study.iitm.ac.in/auth/login',
    icon: 'book',
  },
  {
    id: 'es-handbook',
    programs: ['es'],
    type: 'doc',
    title: 'ES Student Handbook',
    description:
      'Official handbook outlining Electronic Systems programme regulations and policies.',
    url: 'https://docs.google.com/document/d/e/2PACX-1vSD1ldcEz7GatzyEJyMkQMZmSyf4INBZ8AlD3b8SV8jksl7HgYyKqOsR5QjuVYz8A/pub',
    icon: 'doc',
  },
  {
    id: 'es-grading',
    programs: ['es'],
    type: 'doc',
    title: 'ES Grading Document',
    description:
      'Detailed course grading schemes, credit requirements and scores for Electronic Systems.',
    url: 'https://docs.google.com/document/d/e/2PACX-1vQ3pPCN6fxAelt7xlPtP20KFgm3cMF_OOIY71J1zWV7y2b25ItrhdKhhREUgo1YSLywdcQjse9ZEYv5/pub',
    icon: 'doc-check',
  },

  // ─── Management & Aerospace: links coming soon ───
];
