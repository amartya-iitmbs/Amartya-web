import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  /** Society role. Everyone is a participant until staff roles come from the backend. */
  role: 'participant' | 'mentor' | 'editor' | 'owner';
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  /** True when no real identity provider is configured yet. */
  previewMode: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => void;
}

const STORAGE_KEY = 'amartya.session.v1';
const REGISTRATION_KEY = 'amartya.registration.v1';

/**
 * Set VITE_SUPABASE_URL + VITE_SUPABASE_PUBLISHABLE_KEY to switch this from
 * preview mode to real Google OAuth. See docs/dashboard-backend.md §2.
 */
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;

const AuthContext = createContext<AuthState | null>(null);

function readStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

/** Reuse the join-form details when they exist, so the session is the member's own. */
function userFromRegistration(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(REGISTRATION_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as {
      fullName?: string;
      email?: string;
      studentId?: string;
    };
    if (!r.fullName || !r.email) return null;
    return {
      id: r.studentId ?? r.email,
      name: r.fullName,
      email: r.email,
      role: 'participant',
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const previewMode = !SUPABASE_URL;

  useEffect(() => {
    setUser(readStoredUser());
    setLoading(false);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!previewMode) {
      // Real implementation once Supabase is configured:
      //   const { supabase } = await import('@/lib/supabase');
      //   await supabase.auth.signInWithOAuth({
      //     provider: 'google',
      //     options: { redirectTo: `${window.location.origin}/dashboard` },
      //   });
      throw new Error('Supabase is configured but the OAuth call is not wired yet.');
    }

    // Preview mode: no identity provider, so the session comes from the member's
    // own join-form details. Nothing is sent anywhere.
    const next =
      userFromRegistration() ?? {
        id: 'preview-member',
        name: 'Preview member',
        email: 'preview@study.iitm.ac.in',
        role: 'participant' as const,
      };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* private mode — the session lasts for this tab only */
    }
    setUser(next);
  }, [previewMode]);

  const signOut = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, previewMode, signInWithGoogle, signOut }),
    [user, loading, previewMode, signInWithGoogle, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
