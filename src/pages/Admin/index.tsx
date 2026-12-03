import { useState } from 'react';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SEO } from '@/lib/seo';
import { eventsData } from '@/content/events';
import { statsData } from '@/content/stats';
import { getRegistration } from '@/lib/registration';

/**
 * Super-Admin route (/admin).
 * Reachable solely via direct URL entry — zero links or buttons point here.
 * Runs locally without any dashboard backend. Renders outside RootLayout.
 */
export default function AdminPage() {
  const [passkey, setPasskey] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState('');

  const localReg = getRegistration();

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = import.meta.env.VITE_SUPERADMIN_KEY || 'amartya-admin';
    if (passkey.trim() === expected) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid super-admin key.');
    }
  };

  const stats = [
    { label: 'Events in Catalog', value: String(eventsData.length) },
    { label: 'Active Members', value: statsData.items[0]?.value ?? '260+' },
    { label: 'Local Registration', value: localReg ? '1' : '0' },
  ];

  return (
    <div className="tex-grain min-h-screen bg-white text-ink">
      <SEO
        title="Super Admin | Amartya Finance Society"
        description="Restricted super-admin workspace."
        noindex={true}
      />

      <div className="relative z-10 px-[var(--gutter)] pt-[clamp(96px,12vw,140px)] pb-20">
        <div className="mx-auto max-w-4xl">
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
                Direct route access only. Enter your passkey to view local society state.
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
                <Button type="submit" className="w-full">
                  Authenticate
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-14">
              <div className="flex flex-wrap items-end justify-between gap-6 border-b border-line pb-8">
                <div>
                  <p className="t-label text-green">Console</p>
                  <h1 className="t-display mt-4 text-[clamp(40px,6vw,72px)]">
                    Super Admin <em>Console</em>
                  </h1>
                  <p className="t-label mt-4 text-mute">
                    Static catalog overview · Local browser state
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setUnlocked(false)}>
                  Lock
                </Button>
              </div>

              <dl className="grid grid-cols-1 border-y border-line sm:grid-cols-3">
                {stats.map((s, i) => (
                  <div
                    key={s.label}
                    className={`py-8 sm:px-8 ${i > 0 ? 'border-t border-line sm:border-t-0 sm:border-l' : ''} ${i === 0 ? 'sm:pl-0' : ''}`}
                  >
                    <dt className="t-label text-mute">
                      <span className="text-green">({String(i + 1).padStart(2, '0')})</span> {s.label}
                    </dt>
                    <dd className="t-display mt-4 text-[clamp(44px,5vw,64px)] tabular-nums">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <section aria-labelledby="admin-events-heading">
                <h2 id="admin-events-heading" className="t-display text-[clamp(28px,3.2vw,40px)]">
                  Events <em>Registry</em>
                </h2>
                <ul className="mt-6 border-b border-line" role="list">
                  {eventsData.map((ev) => (
                    <li
                      key={ev.slug}
                      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line py-4"
                    >
                      <div className="min-w-0">
                        <p className="text-[15px] font-medium text-ink">{ev.title}</p>
                        <p className="mt-0.5 font-mono text-[12px] text-mute [overflow-wrap:anywhere]">
                          {ev.slug} · {ev.startDate}
                        </p>
                      </div>
                      <span className="t-label text-green">{ev.kind}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
