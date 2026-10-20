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

/** Official 12 Student Houses of IIT Madras BS Degree program */
export const IITM_HOUSES = [
  'Bandipur',
  'Corbett',
  'Gir',
  'Kanha',
  'Kaziranga',
  'Nallamala',
  'Namdapha',
  'Nilgiri',
  'Pichavaram',
  'Saranda',
  'Sundarbans',
  'Wayanad',
  'Not assigned yet',
] as const;

export const FINANCE_INTERESTS = [
  'Equity Markets & Trading',
  'Quantitative Finance & Algorithmic Trading',
  'Investment Banking & Private Equity',
  'Corporate Finance & Valuation',
  'Personal Finance & Wealth Management',
  'Fintech & Web3 / Crypto',
  'Economics & Macro Policy',
  'Venture Capital & Startups',
] as const;

export const RESIDENTIAL_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Delhi (NCT)',
  'Jammu and Kashmir',
  'Ladakh',
  'Chandigarh',
  'Puducherry',
  'Other / Outside India',
] as const;

export interface SocietyRegistration {
  fullName: string;
  studentId: string;
  email: string;
  contact: string;
  level: IitmLevel | '';
  residentialState: string;
  house: string;
  financeInterests: string[];
  suggestions: string;
  codeOfConduct: boolean;
  program?: IitmProgram | '';
  consent: boolean;
}

export const EMPTY_REGISTRATION: SocietyRegistration = {
  fullName: '',
  studentId: '',
  email: '',
  contact: '',
  level: '',
  residentialState: '',
  house: '',
  financeInterests: [],
  suggestions: '',
  codeOfConduct: false,
  program: '',
  consent: false,
};
