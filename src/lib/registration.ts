import type { SocietyRegistration, IitmProgram } from '@/content/programs';

const STORAGE_KEY = 'amartya.registration.v1';

const ENDPOINT = import.meta.env.VITE_REGISTRATION_ENDPOINT as string | undefined;

export type SubmitResult =
  | { ok: true; stored: 'remote' | 'local' }
  | { ok: false; error: string };

export interface RegistrationErrors {
  fullName?: string;
  studentId?: string;
  email?: string;
  contact?: string;
  level?: string;
  residentialState?: string;
  house?: string;
  financeInterests?: string;
  suggestions?: string;
  codeOfConduct?: string;
  program?: string;
  consent?: string;
}

const EMAIL_STUDY_RE = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9.-]+\.)?study\.iitm\.ac\.in$/i;
const PHONE_RE = /^[0-9+ \-()]{10,16}$/;

export function validateRegistration(
  values: SocietyRegistration
): RegistrationErrors {
  const errors: RegistrationErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Enter your full name.';
  }

  if (!values.email.trim()) {
    errors.email = 'Enter your student email ID.';
  } else if (!EMAIL_STUDY_RE.test(values.email.trim())) {
    errors.email = 'Use your official IITM BS email (@ds, @es, @mg, or @study.iitm.ac.in).';
  }

  if (!values.contact.trim()) {
    errors.contact = 'Enter your WhatsApp contact number.';
  } else if (!PHONE_RE.test(values.contact.trim())) {
    errors.contact = 'Enter a valid 10-digit phone number.';
  }

  if (!values.level) {
    errors.level = 'Select your level (Foundation, Diploma, BSc, BS).';
  }

  if (!values.residentialState) {
    errors.residentialState = 'Select your residential state.';
  }

  if (!values.house) {
    errors.house = 'Select your IITM BS student house.';
  }

  if (!values.financeInterests || values.financeInterests.length === 0) {
    errors.financeInterests = 'Select at least one area of interest.';
  }

  if (!values.codeOfConduct) {
    errors.codeOfConduct = 'You must agree to the Code of Conduct to join.';
  }

  return errors;
}

export function hasRegistered(): boolean {
  try {
    return Boolean(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return false;
  }
}

export interface StoredRegistration {
  fullName: string;
  studentId: string;
  email: string;
  contact: string;
  level: string;
  residentialState: string;
  house: string;
  financeInterests: string[];
  suggestions: string;
  program: string;
  consentAt: string;
}

export function getRegistration(): StoredRegistration | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredRegistration) : null;
  } catch {
    return null;
  }
}

export function getRegisteredName(): string | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return (JSON.parse(raw) as { fullName?: string }).fullName ?? null;
  } catch {
    return null;
  }
}

function deriveProgramFromEmail(email: string): IitmProgram {
  const lower = email.toLowerCase();
  if (lower.includes('@es.')) return 'Electronic Systems';
  if (lower.includes('@mg.')) return 'Management';
  return 'Data Science & Applications';
}

export async function submitRegistration(
  values: SocietyRegistration
): Promise<SubmitResult> {
  const cleanEmail = values.email.trim().toLowerCase();
  const rollNumber = (values.studentId || cleanEmail.split('@')[0]).trim().toLowerCase();
  const program = values.program || deriveProgramFromEmail(cleanEmail);

  const payload = {
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    fullName: values.fullName.trim(),
    email: cleanEmail,
    studentId: rollNumber,
    contact: values.contact.trim(),
    level: values.level,
    year: values.level, // mapped to sheet's Year/Level column
    residentialState: values.residentialState,
    house: values.house,
    financeInterests: values.financeInterests,
    suggestions: values.suggestions?.trim() || '',
    codeOfConductAgreed: values.codeOfConduct ? 'Yes, I agree' : 'Yes',
    program,
    consentAt: new Date().toISOString(),
  };

  if (ENDPOINT) {
    const isAppsScript = ENDPOINT.includes('script.google.com');
    try {
      if (isAppsScript) {
        await fetch(ENDPOINT, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
        persist(payload);
        return { ok: true, stored: 'remote' };
      }

      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: 'We could not save that. Try again in a moment.' };
      }
      persist(payload);
      return { ok: true, stored: 'remote' };
    } catch {
      return { ok: false, error: 'Network problem. Check your connection and retry.' };
    }
  }

  persist(payload);
  return { ok: true, stored: 'local' };
}

function persist(payload: Record<string, unknown>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* private mode */
  }
}
