import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '@/components/ui/Button';
import type { SettingRow } from '@/lib/content';
import type { Load, Run } from './adminApi';
import { SETTINGS, validateSetting } from './model';
import { LoadState, TextField } from './fields';

type Status = { tone: 'ok' | 'error'; text: string } | null;

export function SettingsEditor({ state, run, onRetry }: { state: Load<SettingRow>; run: Run; onRetry: () => void }) {
  if (state.status !== 'ready') return <LoadState state={state} what="site settings" onRetry={onRetry} />;
  return <SettingsForm rows={state.rows} run={run} />;
}

function SettingsForm({ rows, run }: { rows: SettingRow[]; run: Run }) {
  const formRef = useRef<HTMLFormElement>(null);
  const saved: Record<string, string> = Object.fromEntries(
    SETTINGS.map((s) => [s.key, rows.find((r) => r.key === s.key)?.value ?? s.fallback])
  );
  const [values, setValues] = useState<Record<string, string>>(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>(null);
  const [saving, setSaving] = useState(false);

  const changed = SETTINGS.filter((s) => values[s.key].trim() !== saved[s.key].trim()).map((s) => s.key);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || changed.length === 0) return;
    const errs: Record<string, string> = {};
    for (const key of changed) {
      const err = validateSetting(key, values[key]);
      if (err) errs[key] = err;
    }
    if (Object.keys(errs).length) {
      flushSync(() => {
        setErrors(errs);
        setStatus({ tone: 'error', text: 'Some fields need attention.' });
      });
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }

    setErrors({});
    setStatus(null);
    setSaving(true);
    const failed: Record<string, string> = {};
    let done = 0;
    for (const key of changed) {
      const result = await run({ action: 'save', table: 'site_settings', row: { key, value: values[key].trim() } });
      if (result.ok) {
        done++;
        continue;
      }
      failed[key] = result.error;
      if (result.expired) break;
    }
    setSaving(false);
    setErrors(failed);
    if (Object.keys(failed).length) {
      setStatus({
        tone: 'error',
        text: done ? `Saved ${done} of ${changed.length}. The rest need attention.` : 'Nothing was saved.',
      });
    } else {
      setValues((v) => Object.fromEntries(Object.entries(v).map(([k, val]) => [k, val.trim()])));
      setStatus({ tone: 'ok', text: done === 1 ? 'Saved 1 change.' : `Saved ${done} changes.` });
    }
  };

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-labelledby="settings-title" className="max-w-2xl">
      <h2 id="settings-title" className="text-[17px] font-medium text-ink">
        Site settings
      </h2>
      <p className="mt-2 text-[14px] text-graphite">
        Contact details, links and homepage numbers. Only changed values are saved.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-y-7">
        {SETTINGS.map((s) => (
          <TextField
            key={s.key}
            id={`setting-${s.key}`}
            label={s.label}
            type={s.type}
            inputMode={s.type === 'text' ? undefined : s.type}
            value={values[s.key]}
            onChange={(v) => {
              setValues((prev) => ({ ...prev, [s.key]: v }));
              setStatus(null);
              setErrors((prev) => {
                if (!prev[s.key]) return prev;
                const next = { ...prev };
                delete next[s.key];
                return next;
              });
            }}
            error={errors[s.key]}
            hint={
              changed.includes(s.key) ? (
                <>
                  <span className="text-green">Changed.</span> {s.hint}
                </>
              ) : (
                s.hint
              )
            }
          />
        ))}
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <div aria-live="polite" className="empty:hidden">
          {status && (
            <p className={`mb-4 text-[14px] ${status.tone === 'ok' ? 'text-green' : 'text-danger'}`}>{status.text}</p>
          )}
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          {changed.length > 0 && !saving && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setValues(saved);
                setErrors({});
                setStatus(null);
              }}
            >
              Discard changes
            </Button>
          )}
          <Button type="submit" size="sm" disabled={saving || changed.length === 0}>
            {saving ? 'Saving…' : changed.length > 1 ? `Save ${changed.length} changes` : 'Save changes'}
          </Button>
        </div>
      </div>
    </form>
  );
}
