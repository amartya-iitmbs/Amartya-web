import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ImageOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { previewable } from './model';
import type { Load } from './adminApi';

/* Shared form pieces for the admin editors — same hairline language as the
   passkey field and <Select>: sentence-case label, ruled input, green focus. */

const inputClass = (error?: string, readOnly?: boolean) =>
  `w-full min-w-0 rounded-none border-0 border-b bg-transparent px-0 py-3 text-[16px] text-ink placeholder:text-mute-2 transition-[border-color,box-shadow] duration-300 focus:outline-none ${
    error
      ? 'border-danger focus:shadow-[0_1px_0_0_var(--color-danger)]'
      : 'border-line hover:border-ink/40 focus:border-green focus:shadow-[0_1px_0_0_var(--color-green)]'
  } ${readOnly ? 'cursor-default text-graphite hover:border-line focus:border-line focus:shadow-none' : ''}`;

const describedBy = (id: string, error?: string, hint?: ReactNode, extra?: string) =>
  [error ? `${id}-error` : '', hint ? `${id}-hint` : '', extra ?? ''].filter(Boolean).join(' ') || undefined;

function FieldFoot({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-[13px] leading-snug text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13px] leading-snug text-danger">
          {error}
        </p>
      )}
    </>
  );
}

export interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  type?: 'text' | 'url' | 'email' | 'date' | 'time' | 'number';
  placeholder?: string;
  readOnly?: boolean;
  required?: boolean;
  inputMode?: 'numeric' | 'url' | 'email' | 'text';
  className?: string;
  min?: string;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  type = 'text',
  placeholder,
  readOnly,
  required,
  inputMode,
  className = '',
  min,
}: TextFieldProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="t-label block text-mute">
        {label}
        {required && (
          <span aria-hidden="true" className="text-green">
            {' *'}
          </span>
        )}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        onChange={readOnly ? undefined : (e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        aria-readonly={readOnly || undefined}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        placeholder={placeholder}
        inputMode={inputMode}
        spellCheck={type === 'text' ? undefined : false}
        className={inputClass(error, readOnly)}
      />
      <FieldFoot id={id} error={error} hint={hint} />
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  max,
  rows = 4,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  max?: number;
  rows?: number;
}) {
  const over = max !== undefined && value.trim().length > max;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="t-label block text-mute">
          {label}
        </label>
        {max !== undefined && (
          <span
            id={`${id}-count`}
            className={`text-[12px] tabular-nums ${over ? 'text-danger' : 'text-mute'}`}
          >
            {value.trim().length}/{max}
          </span>
        )}
      </div>
      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error || over ? true : undefined}
        aria-describedby={describedBy(id, error, hint, max !== undefined ? `${id}-count` : undefined)}
        className={`${inputClass(error)} block resize-y leading-relaxed`}
      />
      <FieldFoot id={id} error={error} hint={hint} />
    </div>
  );
}

export function CheckboxField({
  id,
  label,
  checked,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex min-h-[44px] cursor-pointer items-center gap-3 text-[15px] text-ink">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className="h-[18px] w-[18px] shrink-0 cursor-pointer rounded-[2px] accent-[var(--color-green)]"
        />
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-1 pl-[30px] text-[13px] text-mute">
          {hint}
        </p>
      )}
    </div>
  );
}

/** A titled group of fields inside an editor. */
export function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-line pt-6">
      <legend className="float-left mb-5 w-full text-[15px] font-medium text-ink">{title}</legend>
      <div className="clear-left grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

/** Live preview of an image URL; says so plainly when it can't be loaded. */
export function ImagePreview({ src, alt, ratio = '16 / 10' }: { src: string; alt: string; ratio?: string }) {
  const url = previewable(src);
  const [failed, setFailed] = useState<string | null>(null);
  const broken = url !== '' && failed === url;

  return (
    <div
      className="relative flex w-full max-w-[420px] items-center justify-center overflow-hidden rounded-[4px] border border-line bg-paper-2"
      style={{ aspectRatio: ratio }}
    >
      {url && !broken ? (
        <img
          key={url}
          src={url}
          alt={alt || 'Image preview'}
          onError={() => setFailed(url)}
          className="h-full w-full object-cover"
        />
      ) : (
        <p className="flex items-center gap-2 px-4 text-center text-[13px] text-mute">
          <ImageOff className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          {broken ? 'This image couldn’t be loaded. Check the link.' : 'No image yet'}
        </p>
      )}
    </div>
  );
}

/** Calm, bordered notice (setup hints, load problems). */
export function Notice({ title, children, tone = 'info' }: { title: string; children?: ReactNode; tone?: 'info' | 'error' }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={`rounded-[4px] border border-l-2 px-5 py-4 ${
        tone === 'error' ? 'border-line border-l-danger' : 'border-line border-l-green bg-mint-2'
      }`}
    >
      <p className="text-[15px] font-medium text-ink">{title}</p>
      {children && <div className="mt-1.5 text-[14px] leading-relaxed text-graphite">{children}</div>}
    </div>
  );
}

/**
 * List + editor. Side-by-side from lg up; on smaller screens the editor
 * replaces the list while something is open, with a Back button.
 */
export function MasterDetail({
  open,
  selection,
  busy = false,
  list,
  editor,
  placeholder,
  onBack,
}: {
  open: boolean;
  busy?: boolean;
  /** Changes whenever a different item is opened; moves focus to the editor heading. */
  selection: string | null;
  list: ReactNode;
  editor: ReactNode;
  placeholder: string;
  onBack: () => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!open || !el) return;
    // The list (and the button that was pressed) may have just disappeared on small screens.
    el.querySelector<HTMLElement>('h2[tabindex="-1"]')?.focus({ preventScroll: true });
    if (window.matchMedia?.('(max-width: 1023px)').matches || el.getBoundingClientRect().top < 0) {
      el.scrollIntoView?.({ block: 'start' });
    }
  }, [open, selection]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
      <div className={`min-w-0 ${open ? 'hidden lg:block' : ''}`}>{list}</div>
      <div ref={editorRef} className={`min-w-0 scroll-mt-6 ${open ? '' : 'hidden lg:block'}`}>
        {open ? (
          <>
            <button
              type="button"
              onClick={onBack}
              disabled={busy}
              className="mb-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] text-graphite transition-colors hover:text-ink lg:hidden"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Back to list
            </button>
            {editor}
          </>
        ) : (
          <div className="flex min-h-[240px] items-center justify-center rounded-[4px] border border-dashed border-line px-6 text-center text-[14px] text-mute">
            {placeholder}
          </div>
        )}
      </div>
    </div>
  );
}

/** Save · Cancel · Delete row, plus the inline result of the last action. */
export function EditorActions({
  saving,
  deleting,
  uploading = false,
  canDelete,
  onCancel,
  onDelete,
  status,
}: {
  saving: boolean;
  deleting: boolean;
  uploading?: boolean;
  canDelete: boolean;
  onCancel: () => void;
  onDelete: () => void;
  status: { tone: 'ok' | 'error'; text: string } | null;
}) {
  const busy = saving || deleting || uploading;
  return (
    <div className="border-t border-line pt-6">
      <div aria-live="polite" className="empty:hidden">
        {status && (
          <p className={`mb-4 text-[14px] ${status.tone === 'ok' ? 'text-green' : 'text-danger'}`}>{status.text}</p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {canDelete && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            disabled={busy}
            className="text-danger hover:text-danger sm:mr-auto"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        )}
        <div className="flex flex-col-reverse gap-3 sm:ml-auto sm:flex-row">
          <Button variant="outline" size="sm" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={busy} aria-disabled={busy || undefined}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Modal confirmation. Focus starts on Cancel, Escape cancels, Tab stays inside. */
export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
      return;
    }
    if (e.key !== 'Tab') return;
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-4 sm:items-center"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        aria-describedby="admin-confirm-body"
        onKeyDown={onKeyDown}
        className="w-full max-w-md rounded-[4px] border border-line bg-paper p-6 shadow-[0_24px_60px_-24px_rgba(10,12,11,0.45)]"
      >
        <h2 id="admin-confirm-title" className="text-[17px] font-medium leading-snug text-ink [overflow-wrap:anywhere]">
          {title}
        </h2>
        <p id="admin-confirm-body" className="mt-2 text-[14px] text-graphite">
          {body}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            className="min-h-[40px] cursor-pointer rounded-full border border-ink/25 px-5 text-[12.5px] font-medium text-ink transition-colors hover:border-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[40px] cursor-pointer rounded-full border border-danger bg-danger px-5 text-[12.5px] font-medium text-paper transition-opacity hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Loading / failed placeholder shared by the three panels. */
export function LoadState({ state, what, onRetry }: { state: Load<unknown>; what: string; onRetry: () => void }) {
  if (state.status === 'loading') {
    return (
      <p role="status" className="py-10 text-[14px] text-mute">
        Loading {what}…
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="flex flex-wrap items-center gap-4 rounded-[4px] border border-dashed border-line px-5 py-6">
        <p className="text-[14px] text-graphite">The {what} couldn’t be loaded.</p>
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  return null;
}
