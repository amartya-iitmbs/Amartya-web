import type { SocietyRegistration } from '@/content/programs';

const STORAGE_KEY = 'amartya.registration.v1';

/**
 * Where completed registrations are sent.
 *
 * Until the backend exists this is unset, and `submitRegistration` keeps the
 * record in the browser only so the member still gets their links. Set
 * `VITE_REGISTRATION_ENDPOINT` (a Supabase Edge Function or RPC URL) to start
 * capturing submissions for real — no other change is needed here.
 */
const ENDPOINT = import.meta.env.VITE_REGISTRATION_ENDPOINT as string | undefined;

export type SubmitResult =
  | { ok: true; stored: 'remote' | 'local' }
  | { ok: false; error: string };

export interface RegistrationErrors {
  fullName?: string;
  studentId?: string;
  email?: string;
  level?: string;
  program?: string;
  consent?: string;
}

/** IITM student IDs look like 21f1001234 / 23F2000987. */
const STUDENT_ID_RE = /^[0-9]{2}[a-z][0-9]{7}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistration(
  values: SocietyRegistration
): RegistrationErrors {
  const errors: RegistrationErrors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Enter your full name.';
  }

  if (!values.studentId.trim()) {
    errors.studentId = 'Enter your student ID.';
  } else if (!STUDENT_ID_RE.test(values.studentId.trim())) {
    errors.studentId = 'That does not look like an IITM ID (e.g. 23f1001234).';
  }

  if (!values.email.trim()) {
    errors.email = 'Enter your email.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.level) errors.level = 'Choose your level.';
  if (!values.program) errors.program = 'Choose your programme.';
  if (!values.consent) errors.consent = 'Tick this so we can store your details.';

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
  level: string;
  program: string;
  consentAt: string;
}

/** The member's own stored join-form details, if they have registered. */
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

export async function submitRegistration(
  values: SocietyRegistration
): Promise<SubmitResult> {
  const payload = {
    fullName: values.fullName.trim(),
    studentId: values.studentId.trim().toLowerCase(),
    email: values.email.trim().toLowerCase(),
    level: values.level,
    program: values.program,
    consentAt: new Date().toISOString(),
  };

  if (ENDPOINT) {
    try {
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
    /* private mode — the member still gets their links this session */
  }
}
