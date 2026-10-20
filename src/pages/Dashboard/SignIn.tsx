import { useState } from 'react';
import { Link } from 'react-router';
import { Info, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { SEO } from '@/lib/seo';

function GoogleMark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.47.9 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

export default function SignIn() {
  const { signInWithGoogle, previewMode } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch {
      setError('Sign-in is not available yet. Try again once it is connected.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <SEO
        title="Sign in | Amartya"
        description="Member sign-in for the Amartya Finance Society dashboard."
        noindex
      />

      <main
        className="min-h-screen flex items-center justify-center px-5 py-16"
        style={{ background: 'var(--bg-sky)' }}
      >
        <div className="w-full max-w-[26rem]">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-[14px] font-medium text-muted hover:text-default"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to the site
          </Link>

          <div className="rounded-[1.75rem] border border-hairline bg-paper/95 p-8 shadow-[0_18px_50px_-20px_rgb(11_46_51_/_0.22)] backdrop-blur-sm sm:p-10">
            <img
              src="/favicon.svg"
              alt=""
              width="44"
              height="44"
              className="h-11 w-11 rounded-xl"
            />

            <h1 className="mt-6 font-display text-[1.75rem] leading-snug text-default">
              Member sign-in
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
              Sign in to see your sessions, the bootcamp schedule and the
              society&rsquo;s resources.
            </p>

            <button
              type="button"
              onClick={handleSignIn}
              disabled={busy}
              className="mt-8 flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl border border-hairline bg-paper px-5 py-3.5 text-[15px] font-semibold text-default shadow-[0_1px_2px_rgb(11_46_51_/_0.05),0_4px_10px_-4px_rgb(11_46_51_/_0.08)] transition-all duration-200 hover:border-teal-500/50 active:translate-y-[1px] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <GoogleMark className="h-[18px] w-[18px]" />
              {busy ? 'Signing in…' : 'Continue with Google'}
            </button>

            {error && (
              <p role="alert" className="mt-4 text-[13px] text-danger-600">
                {error}
              </p>
            )}

            {previewMode && (
              <p className="mt-6 flex items-start gap-2.5 rounded-xl bg-mist px-4 py-3 text-[13px] leading-relaxed text-muted">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                  aria-hidden="true"
                />
                <span>
                  Preview mode: Google sign-in is not connected yet, so this
                  opens the dashboard with your own join-form details and sends
                  nothing anywhere.
                </span>
              </p>
            )}

            <p className="mt-6 text-[13px] leading-relaxed text-subtle-ink">
              Use your official IITM BS student email (<code className="font-mono text-[12px]">@ds</code>, <code className="font-mono text-[12px]">@es</code>, <code className="font-mono text-[12px]">@mg</code>, or <code className="font-mono text-[12px]">@study.iitm.ac.in</code>).
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
