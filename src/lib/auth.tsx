import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  /**
   * Society role, read from the staff_roles table. Owners are seeded in the
   * database (supabase/migrations), never decided in the browser.
   */
  role: 'participant' | 'viewer' | 'mentor' | 'editor' | 'owner';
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

const AuthContext = createContext<AuthState | null>(null);

function readStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

/** Reuse the join-form details when they exist, so the preview session is the member's own. */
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

async function fetchUserRole(userId: string): Promise<AuthUser['role']> {
  if (!supabase) return 'participant';
  try {
    const { data, error } = await supabase
      .from('staff_roles')
      .select('role')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return 'participant';
    return (data.role as AuthUser['role']) || 'participant';
  } catch {
    return 'participant';
  }
}

function mapSupabaseUser(sbUser: User, role: AuthUser['role'] = 'participant'): AuthUser {
  const meta = sbUser.user_metadata || {};
  return {
    id: sbUser.id,
    name:
      (meta.full_name as string) ||
      (meta.name as string) ||
      sbUser.email?.split('@')[0] ||
      'Member',
    email: sbUser.email || '',
    avatarUrl: (meta.avatar_url as string) || (meta.picture as string),
    role,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const previewMode = !supabase;

  useEffect(() => {
    if (!supabase) {
      setUser(readStoredUser());
      setLoading(false);
      return;
    }

    let active = true;

    const syncUser = async (sbUser: User | null | undefined) => {
      if (!sbUser) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      const role = await fetchUserRole(sbUser.id);
      if (active) {
        setUser(mapSupabaseUser(sbUser, role));
        setLoading(false);
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (active) {
        syncUser(session?.user);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        syncUser(session?.user);
      }
    );

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      });
      if (error) {
        console.error('Google sign-in error:', error);
        throw error;
      }
      return;
    }

    // Preview mode (no Supabase) exists only for local development; the dev
    // session is an owner so the admin screens can be worked on. Production
    // builds always have Supabase and take the role from the database.
    const base = userFromRegistration() ?? {
      id: 'preview-member',
      name: 'Preview member',
      email: 'preview@study.iitm.ac.in',
      role: 'participant' as const,
    };
    const next: AuthUser = import.meta.env.DEV ? { ...base, role: 'owner' } : base;

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    setUser(next);
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Sign-out error:', err);
      }
    }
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
