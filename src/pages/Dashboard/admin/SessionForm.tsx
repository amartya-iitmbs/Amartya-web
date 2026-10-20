import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/FormField';
import {
  fromIstIso,
  isHttpUrl,
  saveSession,
  toIstIso,
  type EventMode,
  type StoredEvent,
  type StoredSession,
} from '@/lib/adminData';
import { MODES, messageOf } from './shared';
import { Notice } from './AdminUi';

interface Draft {
  eventId: string;
  title: string;
  startsAt: string;
  durationMinutes: string;
  mode: EventMode;
  speaker: string;
  joinUrl: string;
  recapUrl: string;
  summary: string;
}

type Errors = Partial<Record<keyof Draft, string>>;

function draftFrom(initial: StoredSession | null, events: StoredEvent[]): Draft {
  if (initial) {
    return {
      eventId: initial.eventId,
      title: initial.title,
      startsAt: fromIstIso(initial.startsAt),
      durationMinutes: String(initial.durationMinutes),
      mode: initial.mode,
      speaker: initial.speaker ?? '',
      joinUrl: initial.joinUrl ?? '',
      recapUrl: initial.recapUrl ?? '',
      summary: initial.summary ?? '',
    };
  }
  return {
    eventId: events[0]?.id ?? '',
    title: '',
    startsAt: '',
    durationMinutes: '60',
    mode: 'online',
    speaker: '',
    joinUrl: '',
    recapUrl: '',
    summary: '',
  };
}

export function SessionForm({
  initial,
  events,
  onSaved,
  onCancel,
}: {
  initial: StoredSession | null;
  events: StoredEvent[];
  onSaved: (session: StoredSession, edited: boolean) => void;
  onCancel: () => void;
}) {
  const uid = useId();
  const [draft, setDraft] = useState<Draft>(() => draftFrom(initial, events));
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

    const minutes = Number(draft.durationMinutes);
    const found: Errors = {};
    if (!draft.eventId) found.eventId = 'Choose the event this belongs to.';
    if (!draft.title.trim()) found.title = 'Give the session a title.';
    if (!draft.startsAt) found.startsAt = 'Choose a date and time.';
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 720) {
      found.durationMinutes = 'Enter 5 to 720 minutes.';
    }
    if (draft.joinUrl.trim() && !isHttpUrl(draft.joinUrl.trim())) {
      found.joinUrl = 'Use a full link starting with https://';
    }
    if (draft.recapUrl.trim() && !isHttpUrl(draft.recapUrl.trim())) {
      found.recapUrl = 'Use a full link starting with https://';
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    setSaving(true);
    try {
      const saved = await saveSession(
        {
          eventId: draft.eventId,
          title: draft.title,
          summary: draft.summary,
          startsAt: toIstIso(draft.startsAt),
          durationMinutes: minutes,
          mode: draft.mode,
          speaker: draft.speaker,
          joinUrl: draft.joinUrl,
          recapUrl: draft.recapUrl,
        },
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
      aria-label={initial ? 'Edit session' : 'New session'}
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field id={`${uid}-eventId`} label="Event" error={errors.eventId} className="sm:col-span-2">
          <SelectInput
            id={`${uid}-eventId`}
            value={draft.eventId}
            onChange={(e) => set('eventId', e.target.value)}
            invalid={Boolean(errors.eventId)}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </SelectInput>
        </Field>

        <Field id={`${uid}-title`} label="Session title" error={errors.title} className="sm:col-span-2">
          <TextInput
            id={`${uid}-title`}
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
            invalid={Boolean(errors.title)}
            placeholder="Week 1: Time value of money"
          />
        </Field>

        <Field id={`${uid}-startsAt`} label="Date and time (IST)" error={errors.startsAt}>
          <TextInput
            id={`${uid}-startsAt`}
            type="datetime-local"
            value={draft.startsAt}
            onChange={(e) => set('startsAt', e.target.value)}
            invalid={Boolean(errors.startsAt)}
          />
        </Field>

        <Field id={`${uid}-durationMinutes`} label="Duration (minutes)" error={errors.durationMinutes}>
          <TextInput
            id={`${uid}-durationMinutes`}
            type="number"
            min={5}
            max={720}
            value={draft.durationMinutes}
            onChange={(e) => set('durationMinutes', e.target.value)}
            invalid={Boolean(errors.durationMinutes)}
          />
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

        <Field id={`${uid}-speaker`} label="Speaker" optional>
          <TextInput
            id={`${uid}-speaker`}
            value={draft.speaker}
            onChange={(e) => set('speaker', e.target.value)}
          />
        </Field>

        <Field id={`${uid}-joinUrl`} label="Join link" optional error={errors.joinUrl} className="sm:col-span-2">
          <TextInput
            id={`${uid}-joinUrl`}
            type="url"
            value={draft.joinUrl}
            onChange={(e) => set('joinUrl', e.target.value)}
            invalid={Boolean(errors.joinUrl)}
            placeholder="https://meet.google.com/…"
          />
        </Field>

        <Field id={`${uid}-recapUrl`} label="Recap or recording link" optional error={errors.recapUrl} className="sm:col-span-2">
          <TextInput
            id={`${uid}-recapUrl`}
            type="url"
            value={draft.recapUrl}
            onChange={(e) => set('recapUrl', e.target.value)}
            invalid={Boolean(errors.recapUrl)}
            placeholder="Add this after the session has run"
          />
        </Field>

        <Field id={`${uid}-summary`} label="Summary" optional className="sm:col-span-2">
          <TextArea
            id={`${uid}-summary`}
            rows={2}
            value={draft.summary}
            onChange={(e) => set('summary', e.target.value)}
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
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Create session'}
        </Button>
        <Button type="button" variant="ghost" size="md" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
