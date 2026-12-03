import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Plus, Star, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import type { EventRow } from '@/lib/content';
import type { Load, Run } from './adminApi';
import {
  EVENT_KINDS,
  EVENT_MODES,
  LIMITS,
  eventDraft,
  eventRowFromDraft,
  formatDates,
  labelOf,
  newLink,
  slugify,
  validateEvent,
  type Errors,
  type EventDraft,
} from './model';
import {
  CheckboxField,
  ConfirmDialog,
  EditorActions,
  FieldGroup,
  ImagePreview,
  LoadState,
  MasterDetail,
  TextAreaField,
  TextField,
} from './fields';

type Status = { tone: 'ok' | 'error'; text: string } | null;

export function EventsEditor({ state, run, onRetry }: { state: Load<EventRow>; run: Run; onRetry: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [flash, setFlash] = useState<Status>(null);
  const [listNote, setListNote] = useState('');

  if (state.status !== 'ready') return <LoadState state={state} what="events" onRetry={onRetry} />;

  const rows = state.rows;
  const row = selected && selected !== 'new' ? rows.find((r) => r.id === selected) : undefined;
  const open = selected === 'new' || Boolean(row);

  const select = (id: string | null) => {
    setSelected(id);
    setFlash(null);
    setListNote('');
  };

  const list = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[17px] font-medium text-ink">Events</h2>
        <Button size="sm" onClick={() => select('new')}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          New event
        </Button>
      </div>
      <p aria-live="polite" className="mt-3 text-[14px] text-green empty:hidden">
        {listNote}
      </p>
      {rows.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6 text-[14px] text-mute">No events yet. Create the first one.</p>
      ) : (
        <ul className="mt-5 border-b border-line" aria-label="Events">
          {rows.map((r) => {
            const current = r.id === selected;
            return (
              <li key={r.id ?? r.slug} className="border-t border-line">
                <button
                  type="button"
                  onClick={() => select(r.id ?? null)}
                  aria-current={current ? 'true' : undefined}
                  className={`flex min-h-[64px] w-full cursor-pointer items-start gap-3 px-3 py-3.5 text-left transition-colors duration-200 ${
                    current ? 'bg-mint-2' : 'hover:bg-paper-2'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-snug text-ink [overflow-wrap:anywhere]">
                      {r.title}
                    </span>
                    <span className="mt-1 block text-[13px] text-mute">
                      {formatDates(r.start_date, r.end_date)} · {labelOf(EVENT_KINDS, r.kind)}
                    </span>
                  </span>
                  {r.featured && (
                    <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-[12px] text-green">
                      <Star className="h-3.5 w-3.5 fill-current" strokeWidth={1.5} aria-hidden="true" />
                      Featured
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  return (
    <MasterDetail
      open={open}
      selection={selected}
      list={list}
      placeholder="Select an event to edit, or create a new one."
      onBack={() => select(null)}
      editor={
        open && (
          <EventForm
            key={selected ?? ''}
            row={row}
            rows={rows}
            run={run}
            initialStatus={flash}
            onCancel={() => select(null)}
            onSaved={(id) => {
              if (selected === 'new' && id) {
                setSelected(id);
                setFlash({ tone: 'ok', text: 'Saved. The event is live on the website.' });
              }
            }}
            onDeleted={(title) => {
              select(null);
              setListNote(`Deleted “${title}”.`);
            }}
          />
        )
      }
    />
  );
}

function EventForm({
  row,
  rows,
  run,
  initialStatus,
  onCancel,
  onSaved,
  onDeleted,
}: {
  row?: EventRow;
  rows: EventRow[];
  run: Run;
  initialStatus: Status;
  onCancel: () => void;
  onSaved: (id?: string) => void;
  onDeleted: (title: string) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<EventDraft>(() => eventDraft(row));
  const [slugTouched, setSlugTouched] = useState(Boolean(row));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>(initialStatus);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const isNew = !row;

  const clearError = (...keys: string[]) =>
    setErrors((e) => {
      if (!keys.some((k) => e[k])) return e;
      const next = { ...e };
      keys.forEach((k) => delete next[k]);
      return next;
    });

  const set =
    <K extends keyof EventDraft>(key: K) =>
    (value: EventDraft[K]) => {
      setDraft((d) => ({ ...d, [key]: value }));
      clearError(key);
    };

  const setTitle = (title: string) => {
    setDraft((d) => ({ ...d, title, slug: slugTouched ? d.slug : slugify(title) }));
    clearError('title', ...(slugTouched ? [] : ['slug']));
  };

  const setLink = (key: number, field: 'label' | 'url', value: string) => {
    setDraft((d) => ({ ...d, links: d.links.map((l) => (l.key === key ? { ...l, [field]: value } : l)) }));
    clearError(`link-${key}-${field}`, 'links');
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || deleting) return;
    const errs = validateEvent(draft, rows);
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
    const result = await run({ action: 'save', table: 'events', row: eventRowFromDraft(draft) });
    setSaving(false);
    if (!result.ok) {
      setStatus({ tone: 'error', text: result.error });
      return;
    }
    setStatus({ tone: 'ok', text: 'Saved. The website now shows this version.' });
    onSaved(typeof result.row?.id === 'string' ? result.row.id : undefined);
  };

  const remove = async () => {
    if (!row?.id) return;
    setConfirming(false);
    setDeleting(true);
    setStatus(null);
    const result = await run({ action: 'delete', table: 'events', id: row.id });
    setDeleting(false);
    if (!result.ok) {
      setStatus({ tone: 'error', text: result.error });
      return;
    }
    onDeleted(row.title);
  };

  const ratio =
    Number(draft.banner_width) > 0 && Number(draft.banner_height) > 0
      ? `${Number(draft.banner_width)} / ${Number(draft.banner_height)}`
      : '16 / 9';

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-labelledby="event-form-title" className="space-y-8">
      <h2
        id="event-form-title"
        tabIndex={-1}
        className="t-display text-[clamp(28px,3.2vw,40px)] outline-none [overflow-wrap:anywhere]">
        {isNew ? 'New event' : row.title}
      </h2>

      <FieldGroup title="Details">
        <TextField
          id="event-title"
          label="Title"
          required
          className="sm:col-span-2"
          value={draft.title}
          onChange={setTitle}
          error={errors.title}
        />
        <TextField
          id="event-slug"
          label="Slug"
          required
          className="sm:col-span-2"
          value={draft.slug}
          onChange={(v) => {
            setSlugTouched(true);
            set('slug')(v);
          }}
          error={errors.slug}
          hint={isNew ? 'Made from the title. Lowercase letters, numbers and hyphens.' : 'Changing it changes the event’s link.'}
        />
        <Select
          id="event-kind"
          label="Kind"
          value={draft.kind}
          options={EVENT_KINDS}
          onChange={(v) => set('kind')(v as EventDraft['kind'])}
          error={errors.kind}
        />
        <Select
          id="event-mode"
          label="Mode"
          value={draft.mode}
          options={EVENT_MODES}
          onChange={(v) => set('mode')(v as EventDraft['mode'])}
          error={errors.mode}
        />
        <TextField
          id="event-start"
          label="Start date"
          type="date"
          required
          value={draft.start_date}
          onChange={set('start_date')}
          error={errors.start_date}
        />
        <TextField
          id="event-end"
          label="End date"
          type="date"
          min={draft.start_date || undefined}
          value={draft.end_date}
          onChange={set('end_date')}
          error={errors.end_date}
          hint="Leave empty for a one-day event."
        />
        <div className="sm:col-span-2">
          <TextAreaField
            id="event-summary"
            label="Summary"
            value={draft.summary}
            onChange={set('summary')}
            error={errors.summary}
            max={LIMITS.summary}
          />
        </div>
        <div className="sm:col-span-2">
          <CheckboxField
            id="event-featured"
            label="Featured"
            checked={draft.featured}
            onChange={set('featured')}
            hint="Featured events are highlighted on the home and events pages."
          />
        </div>
      </FieldGroup>

      <FieldGroup title="Banner">
        <TextField
          id="event-banner-src"
          label="Banner image URL"
          type="url"
          inputMode="url"
          className="sm:col-span-2"
          value={draft.banner_src}
          onChange={set('banner_src')}
          error={errors.banner_src}
          hint="An https:// link, or a path on this site such as /assets/images/banner.png."
        />
        <div className="sm:col-span-2">
          <ImagePreview src={draft.banner_src} alt={draft.banner_alt} ratio={ratio} />
        </div>
        <TextField
          id="event-banner-alt"
          label="Alt text"
          className="sm:col-span-2"
          value={draft.banner_alt}
          onChange={set('banner_alt')}
          error={errors.banner_alt}
          hint="Describe the image for people who can’t see it."
        />
        <TextField
          id="event-banner-width"
          label="Width (px)"
          inputMode="numeric"
          value={draft.banner_width}
          onChange={set('banner_width')}
          error={errors.banner_width}
          placeholder="1200"
        />
        <TextField
          id="event-banner-height"
          label="Height (px)"
          inputMode="numeric"
          value={draft.banner_height}
          onChange={set('banner_height')}
          error={errors.banner_height}
          placeholder="675"
        />
      </FieldGroup>

      <FieldGroup title="Registration and links">
        <TextField
          id="event-registration"
          label="Registration link"
          type="url"
          inputMode="url"
          className="sm:col-span-2"
          value={draft.registration_url}
          onChange={set('registration_url')}
          error={errors.registration_url}
          placeholder="https://"
        />
        <div className="space-y-5 sm:col-span-2">
          <p className="t-label text-mute">
            Links <span className="text-mute-2">({draft.links.length}/{LIMITS.links})</span>
          </p>
          {draft.links.length === 0 && <p className="text-[14px] text-mute">No extra links.</p>}
          {draft.links.map((l, i) => (
            <div
              key={l.key}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-4 rounded-[4px] border border-line p-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_auto] sm:border-0 sm:p-0"
            >
              <TextField
                id={`event-link-${l.key}-label`}
                label={`Link ${i + 1} label`}
                value={l.label}
                onChange={(v) => setLink(l.key, 'label', v)}
                error={errors[`link-${l.key}-label`]}
                placeholder="View schedule"
              />
              <TextField
                id={`event-link-${l.key}-url`}
                label={`Link ${i + 1} URL`}
                type="url"
                inputMode="url"
                className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
                value={l.url}
                onChange={(v) => setLink(l.key, 'url', v)}
                error={errors[`link-${l.key}-url`]}
                placeholder="https://"
              />
              <button
                type="button"
                aria-label={`Remove link ${i + 1}`}
                onClick={() => setDraft((d) => ({ ...d, links: d.links.filter((x) => x.key !== l.key) }))}
                className="col-start-2 row-start-1 mt-5 flex h-10 w-10 cursor-pointer items-center justify-center self-start rounded-full text-mute transition-colors hover:bg-paper-2 hover:text-danger sm:col-start-auto sm:row-start-auto"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          ))}
          {errors.links && <p className="text-[13px] text-danger">{errors.links}</p>}
          <Button
            variant="secondary"
            size="sm"
            disabled={draft.links.length >= LIMITS.links}
            onClick={() => setDraft((d) => ({ ...d, links: [...d.links, newLink()] }))}
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Add link
          </Button>
        </div>
      </FieldGroup>

      <EditorActions
        saving={saving}
        deleting={deleting}
        canDelete={!isNew}
        onCancel={onCancel}
        onDelete={() => setConfirming(true)}
        status={status}
      />

      {confirming && row && (
        <ConfirmDialog
          title={`Delete ‘${row.title}’? This can’t be undone.`}
          body="The event will be removed from the website straight away."
          confirmLabel="Delete event"
          onCancel={() => setConfirming(false)}
          onConfirm={() => void remove()}
        />
      )}
    </form>
  );
}
