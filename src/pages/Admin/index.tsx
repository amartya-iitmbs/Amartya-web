import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SEO } from '@/lib/seo';
import { adminRequest } from './adminApi';
import { AdminConsole } from './AdminConsole';

/**
 * Super-Admin route (/admin).
 * Reachable solely via direct URL entry — zero links or buttons point here.
 * The key is checked on the server (api/admin.ts against ADMIN_KEY); the
 * browser only ever holds an HttpOnly session cookie. Renders outside RootLayout.
 * Once unlocked, <AdminConsole> edits events, resources and site settings.
 */

type AuthState = 'checking' | 'locked' | 'unlocked';

export default function AdminPage() {
  const [passkey, setPasskey] = useState('');
  const [auth, setAuth] = useState<AuthState>('checking');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const unlocked = auth === 'unlocked';

  // Resume an existing session (cookie) on load
  useEffect(() => {
    let alive = true;
    adminRequest('GET')
      .then((r) => {
        if (!alive) return;
        if (r.status === 503) setError(r.error ?? 'Admin access is not configured on the server.');
        setAuth(r.authenticated ? 'unlocked' : 'locked');
      })
      .catch(() => alive && setAuth('locked'));
    return () => {
      alive = false;
    };
  }, []);

  const lock = async () => {
    await adminRequest('DELETE').catch(() => undefined);
    setPasskey('');
    setAuth('locked');
  };

  // A save/delete answered 401: the cookie expired, so go back to the passkey screen.
  const expire = (message: string) => {
    setPasskey('');
    setError(message);
    setAuth('locked');
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passkey.trim()) {
      setError('Enter the super-admin key.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const r = await adminRequest('POST', { key: passkey.trim() });
      if (r.ok && r.authenticated) {
        setPasskey('');
        setAuth('unlocked');
      } else {
        setError(r.error ?? 'That key is not correct.');
      }
    } catch {
      setError('Could not reach the server. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="tex-grain min-h-screen bg-paper text-ink">
      <SEO
        title="Super Admin | Amartya Finance Society"
        description="Restricted super-admin workspace."
        noindex={true}
      />

      <div
        className={`relative z-10 px-[var(--gutter)] pb-20 ${
          unlocked ? 'pt-[clamp(28px,5vw,64px)]' : 'pt-[clamp(96px,12vw,140px)]'
        }`}
      >
        <div className={`mx-auto ${unlocked ? 'max-w-[1360px]' : 'max-w-4xl'}`}>
          {!unlocked ? (
            <div className="mx-auto max-w-md border-y border-line py-12">
              <p className="t-label flex items-center gap-3 text-mute">
                <Lock className="h-3.5 w-3.5 text-green" aria-hidden="true" />
                <span>Restricted</span>
              </p>
              <h1 className="t-display mt-5 text-[clamp(40px,6vw,64px)]">
                Super <em>Admin</em>
              </h1>
              <p className="t-body mt-4 text-graphite">
                Enter the super-admin key. It is checked on the server and never stored in this page.
              </p>
              <form onSubmit={handleUnlock} className="mt-10 space-y-6">
                <div>
                  <label htmlFor="admin-key" className="t-label block text-mute">
                    Passkey
                  </label>
                  <input
                    id="admin-key"
                    type="password"
                    value={passkey}
                    onChange={(e) => setPasskey(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? 'admin-key-error' : undefined}
                    className="w-full rounded-none border-0 border-b border-line bg-transparent px-0 py-3 text-[16px] text-ink placeholder:text-mute-2 transition-[border-color,box-shadow] duration-300 focus:border-green focus:shadow-[0_1px_0_0_var(--color-green)] focus:outline-none"
                    placeholder="Enter super-admin key"
                  />
                </div>
                {error && (
                  <p id="admin-key-error" role="alert" className="text-[13px] text-danger">
                    {error}
                  </p>
                )}
                <Button type="submit" className="w-full" disabled={busy || auth === 'checking'}>
                  {busy ? 'Checking…' : 'Unlock'}
                </Button>
              </form>
            </div>
          ) : (
            <AdminConsole onLock={() => void lock()} onExpired={expire} />
          )}
        </div>
      </div>
    </div>
  );
}
