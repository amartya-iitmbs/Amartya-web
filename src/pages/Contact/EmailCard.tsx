import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';

/** The society address with a one-click copy, for people who skip the form. */
export function EmailCard({ email, className = '' }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the address is still a mailto link */
    }
  }

  return (
    <div
      className={`rounded-2xl border border-hairline bg-paper p-5 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)] ${className}`}
    >
      <p className="text-[13px] font-medium text-muted">Prefer to write directly?</p>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
        <a
          href={`mailto:${email}`}
          className="inline-flex items-center gap-2 break-all text-[15px] font-semibold text-link hover:text-teal-500"
        >
          <Mail className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
          {email}
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 text-[13px] font-medium text-muted transition-colors hover:border-teal-500/50 hover:text-default"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
    </div>
  );
}
