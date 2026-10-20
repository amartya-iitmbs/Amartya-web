import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/FormField';
import type { EventKind } from '@/content/events';
import { saveEvent, type EventMode, type StoredEvent } from '@/lib/adminData';
import { EVENT_KINDS, MODES, messageOf } from './shared';
import { Notice } from './AdminUi';

interface Draft {
  title: string;
  kind: EventKind;
  summary: string;
  startDate: string;
  endDate: string;
  mode: EventMode;
}

type Errors = Partial<Record<keyof Draft, string>>;

const BLANK: Draft = {
  title: '',
  kind: 'workshop',
  summary: '',
  startDate: '',
  endDate: '',
  mode: 'online',
};

export function EventForm({
  initial,
  onSaved,
  onCancel,
}: {
  initial: StoredEvent | null;
  onSaved: (event: StoredEvent, edited: boolean) => void;
  onCancel: () => void;
}) {
  const uid = useId();
  const [draft, setDraft] = useState<Draft>(
    initial
      ? {
          title: initial.title,
          kind: initial.kind,
          summary: initial.summary,
          startDate: initial.startDate,
          endDate: initial.endDate ?? '',
          mode: initial.mode,
        }
      : BLANK
  );
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    const found: Errors = {};
    if (!draft.title.trim()) found.title = 'Give the event a title.';
    if (!draft.startDate) found.startDate = 'Choose a start date.';
    if (draft.endDate && draft.startDate && draft.endDate < draft.startDate) {
      found.endDate = 'The end date is before the start date.';
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    setSaving(true);
    try {
      const saved = await saveEvent(
        { ...draft, endDate: draft.endDate || undefined },
        initial?.id
      );
      onSaved(saved, Boolean(initial));
    } catch (err) {
      setFormError(messageOf(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="mb-6 rounded-2xl border border-hairline bg-mist/60 p-5 sm:p-6"
      aria-label={initial ? 'Edit event' : 'New event'}
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id={`${uid}-title`} label="Title" error={errors.title} className="sm:col-span-2">
          <TextInput
            id={`${uid}-title`}
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
            invalid={Boolean(errors.title)}
            placeholder="Winter Finance Bootcamp"
          />
        </Field>

        <Field id={`${uid}-kind`} label="Kind">
          <SelectInput
            id={`${uid}-kind`}
            value={draft.kind}
            onChange={(e) => set('kind', e.target.value as EventKind)}
          >
            {EVENT_KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field id={`${uid}-mode`} label="Mode">
          <SelectInput
            id={`${uid}-mode`}
            value={draft.mode}
            onChange={(e) => set('mode', e.target.value as EventMode)}
          >
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field id={`${uid}-startDate`} label="Starts" error={errors.startDate}>
          <TextInput
            id={`${uid}-startDate`}
            type="date"
            value={draft.startDate}
            onChange={(e) => set('startDate', e.target.value)}
            invalid={Boolean(errors.startDate)}
          />
        </Field>

        <Field id={`${uid}-endDate`} label="Ends" optional error={errors.endDate}>
          <TextInput
            id={`${uid}-endDate`}
            type="date"
            value={draft.endDate}
            onChange={(e) => set('endDate', e.target.value)}
            invalid={Boolean(errors.endDate)}
          />
        </Field>

        <Field id={`${uid}-summary`} label="Summary" optional className="sm:col-span-2">
          <TextArea
            id={`${uid}-summary`}
            rows={3}
            value={draft.summary}
            onChange={(e) => set('summary', e.target.value)}
            placeholder="One or two sentences members will see."
          />
        </Field>
      </div>

      {formError && (
        <div className="mt-5">
          <Notice tone="error">{formError}</Notice>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="submit" size="md" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Create event'}
        </Button>
        <Button type="button" variant="ghost" size="md" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
