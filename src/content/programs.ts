/** IIT Madras BS Degree academic levels, in the order a student moves through them. */
export const IITM_LEVELS = [
  'Foundation',
  'Diploma',
  'BSc Degree',
  'BS Degree',
] as const;

export type IitmLevel = (typeof IITM_LEVELS)[number];

/** The programmes a student can belong to. */
export const IITM_PROGRAMS = [
  'Data Science & Applications',
  'Electronic Systems',
  'Management',
  'Aerospace',
] as const;

export type IitmProgram = (typeof IITM_PROGRAMS)[number];

export interface SocietyRegistration {
  fullName: string;
  studentId: string;
  email: string;
  level: IitmLevel | '';
  program: IitmProgram | '';
  consent: boolean;
}

export const EMPTY_REGISTRATION: SocietyRegistration = {
  fullName: '',
  studentId: '',
  email: '',
  level: '',
  program: '',
  consent: false,
};
