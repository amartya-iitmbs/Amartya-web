import { useState, type ReactNode } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

export function Notice({
  tone = 'ok',
  children,
}: {
  tone?: 'ok' | 'error';
  children: ReactNode;
}) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 text-[14px] leading-relaxed ${
        tone === 'error'
          ? 'bg-danger-600/10 text-danger-600'
          : 'bg-mint-100 text-teal-700'
      }`}
    >
      {children}
    </p>
  );
}

export function StatTile({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-paper px-5 py-4 shadow-[0_1px_2px_rgb(11_46_51_/_0.05)]">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 font-display text-[1.75rem] leading-none text-default tabular-nums">
        {value}
      </p>
    </div>
  );
}

const rowButton =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50';

export function EditButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Edit ${label}`}
      className={`${rowButton} text-muted hover:border-teal-500/50 hover:text-default`}
    >
      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
      Edit
    </button>
  );
}

/** Two-step delete: the first click asks, the second confirms. */
export function DeleteButton({
  onConfirm,
  label,
}: {
  onConfirm: () => Promise<void>;
  label: string;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        aria-label={`Delete ${label}`}
        className={`${rowButton} text-muted hover:border-danger-600/50 hover:text-danger-600`}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        Delete
      </button>
    );
  }

  return (
    <span className="inline-flex items-center gap-2" role="group" aria-label={`Confirm delete ${label}`}>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await onConfirm();
          } finally {
            setBusy(false);
            setAsking(false);
          }
        }}
        className={`${rowButton} border-danger-600/50 text-danger-600 hover:bg-danger-600/10`}
      >
        {busy ? 'Deleting…' : 'Confirm delete'}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => setAsking(false)}
        className={`${rowButton} text-muted hover:text-default`}
      >
        Cancel
      </button>
    </span>
  );
}
