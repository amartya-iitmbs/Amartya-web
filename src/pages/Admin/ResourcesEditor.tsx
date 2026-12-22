import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import {
  BookOpen,
  ChartLine,
  GraduationCap,
  Newspaper,
  Plus,
  SquarePlay,
  Star,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SearchField } from '@/components/ui/SearchField';
import { Select } from '@/components/ui/Select';
import type { ResourceKind } from '@/content/resources';
import type { ResourceRow } from '@/lib/content';
import type { Load, Run } from './adminApi';
import {
  LIMITS,
  RESOURCE_KINDS,
  RESOURCE_LEVELS,
  labelOf,
  previewable,
  resourceDraft,
  resourceRowFromDraft,
  slugify,
  splitTopics,
  validateResource,
  type Errors,
  type ResourceDraft,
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

const KIND_ICON: Record<ResourceKind, LucideIcon> = {
  playlist: SquarePlay,
  course: GraduationCap,
  book: BookOpen,
  reading: Newspaper,
  tool: ChartLine,
};

function Thumb({ row }: { row: ResourceRow }) {
  const src = previewable(row.image_src ?? '');
  const [failed, setFailed] = useState(false);
  const Icon = KIND_ICON[row.kind] ?? BookOpen;
  return (
    <span className="flex h-10 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[3px] border border-line bg-paper-2">
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <Icon className="h-4 w-4 text-mute" strokeWidth={1.5} aria-hidden="true" />
      )}
    </span>
  );
}

export function ResourcesEditor({
  state,
  run,
  onRetry,
}: {
  state: Load<ResourceRow>;
  run: Run;
  onRetry: () => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [flash, setFlash] = useState<Status>(null);
  const [listNote, setListNote] = useState('');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<ResourceKind | 'all'>('all');

  if (state.status !== 'ready') return <LoadState state={state} what="resources" onRetry={onRetry} />;

  const rows = state.rows;
  const row = !isNew && selected ? rows.find((r) => r.id === selected) : undefined;
  const open = isNew || Boolean(row);
  const selection = isNew ? '#new' : selected;

  const select = (id: string | null, creating = false) => {
    setSelected(id);
    setIsNew(creating);
    setFlash(null);
    setListNote('');
  };

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) =>
      (kind === 'all' || r.kind === kind) &&
      (!q || [r.title, r.provider, r.id, ...(r.topics ?? [])].some((s) => s.toLowerCase().includes(q)))
  );

  const kindOptions = [
    { value: 'all', label: 'All types', meta: String(rows.length) },
    ...RESOURCE_KINDS.map((k) => ({
      value: k.value,
      label: k.label,
      meta: String(rows.filter((r) => r.kind === k.value).length),
    })),
  ];

  const list = (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[17px] font-medium text-ink">Resources</h2>
        <Button size="sm" onClick={() => select(null, true)}>
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          New resource
        </Button>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_11rem] lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_10rem]">
        <SearchField value={query} onChange={setQuery} placeholder="Search resources" label="Search resources" />
        <Select
          id="resource-filter-kind"
          label="Filter by type"
          hideLabel
          value={kind}
          options={kindOptions}
          onChange={(v) => setKind(v as ResourceKind | 'all')}
        />
      </div>
      <p aria-live="polite" className="mt-3 text-[14px] text-green empty:hidden">
        {listNote}
      </p>
      {rows.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6 text-[14px] text-mute">No resources yet. Add the first one.</p>
      ) : visible.length === 0 ? (
        <p className="mt-6 border-t border-line pt-6 text-[14px] text-mute">Nothing matches this search.</p>
      ) : (
        <ul className="mt-4 border-b border-line" aria-label="Resources">
          {visible.map((r) => {
            const current = !isNew && r.id === selected;
            return (
              <li key={r.id} className="border-t border-line">
                <button
                  type="button"
                  onClick={() => select(r.id)}
                  aria-current={current ? 'true' : undefined}
                  className={`flex min-h-[64px] w-full cursor-pointer items-center gap-3 px-3 py-3 text-left transition-colors duration-200 ${
                    current ? 'bg-mint-2' : 'hover:bg-paper-2'
                  }`}
                >
                  <Thumb key={r.image_src ?? ''} row={r} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium leading-snug text-ink [overflow-wrap:anywhere]">
                      {r.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-mute">
                      {labelOf(RESOURCE_KINDS, r.kind)}, {r.provider}{r.hidden && ' (hidden)'}
                    </span>
                  </span>
                  {r.featured && (
                    <Star
                      className="h-3.5 w-3.5 shrink-0 fill-current text-green"
                      strokeWidth={1.5}
                      aria-label="Featured"
                      role="img"
                    />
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
      selection={selection}
      list={list}
      placeholder="Select a resource to edit, or add a new one."
      onBack={() => select(null)}
      editor={
        open && (
          <ResourceForm
            key={selection}
            row={row}
            rows={rows}
            run={run}
            initialStatus={flash}
            onCancel={() => select(null)}
            onSaved={(id) => {
              if (isNew) {
                setIsNew(false);
                setSelected(id);
                setFlash({ tone: 'ok', text: 'Saved.' });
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

function ResourceForm({
  row,
  rows,
  run,
  initialStatus,
  onCancel,
  onSaved,
  onDeleted,
}: {
  row?: ResourceRow;
  rows: ResourceRow[];
  run: Run;
  initialStatus: Status;
  onCancel: () => void;
  onSaved: (id: string) => void;
  onDeleted: (title: string) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState<ResourceDraft>(() => resourceDraft(row));
  const [idTouched, setIdTouched] = useState(Boolean(row));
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
    <K extends keyof ResourceDraft>(key: K) =>
    (value: ResourceDraft[K]) => {
      setDraft((d) => ({ ...d, [key]: value }));
      clearError(key);
    };

  const setTitle = (title: string) => {
    setDraft((d) => ({ ...d, title, id: isNew && !idTouched ? slugify(title) : d.id }));
    clearError('title', ...(isNew && !idTouched ? ['id'] : []));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving || deleting) return;
    const errs = validateResource(draft, rows);
    if (Object.keys(errs).length) {
      flushSync(() => {
        setErrors(errs);
        setStatus({ tone: 'error', text: 'Some fields need attention.' });
      });
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const payload = resourceRowFromDraft(draft);
    setErrors({});
    setStatus(null);
    setSaving(true);
    const result = await run({ action: 'save', table: 'resources', expectedUpdatedAt: row?.updated_at ?? null, row: payload });
    setSaving(false);
    if (!result.ok) {
      setStatus({ tone: 'error', text: result.error });
      return;
    }
    setStatus({ tone: 'ok', text: 'Saved.' });
    onSaved(payload.id);
  };

  const remove = async () => {
    if (!row || row.bundled || saving || deleting) return;
    setConfirming(false);
    setDeleting(true);
    setStatus(null);
    const result = await run({ action: 'delete', table: 'resources', expectedUpdatedAt: row?.updated_at ?? null, id: row.id });
    setDeleting(false);
    if (!result.ok) {
      setStatus({ tone: 'error', text: result.error });
      return;
    }
    onDeleted(row.title);
  };

  const topics = splitTopics(draft.topics);

  return (
    <form ref={formRef} onSubmit={submit} noValidate aria-labelledby="resource-form-title" className="space-y-8">
      <h2
        id="resource-form-title"
        tabIndex={-1}
        className="t-display text-[clamp(28px,3.2vw,40px)] outline-none [overflow-wrap:anywhere]">
        {isNew ? 'New resource' : row.title}
      </h2>

      <FieldGroup title="Details">
        <TextField
          id="resource-title"
          label="Title"
          required
          className="sm:col-span-2"
          value={draft.title}
          onChange={setTitle}
          error={errors.title}
        />
        <TextField
          id="resource-id"
          label="Id"
          required
          className="sm:col-span-2"
          value={draft.id}
          readOnly={!isNew}
          onChange={(v) => {
            setIdTouched(true);
            set('id')(v);
          }}
          error={errors.id}
          hint={
            isNew
              ? 'Suggested from the title. Lowercase letters, numbers and hyphens. It can’t be changed later.'
              : 'Ids are fixed once a resource is created.'
          }
        />
        <TextField
          id="resource-provider"
          label="Provider"
          required
          value={draft.provider}
          onChange={set('provider')}
          error={errors.provider}
          placeholder="Khan Academy"
        />
        <TextField
          id="resource-url"
          label="Link URL"
          type="url"
          inputMode="url"
          required
          value={draft.url}
          onChange={set('url')}
          error={errors.url}
          placeholder="https://"
        />
        <Select
          id="resource-kind"
          label="Type"
          value={draft.kind}
          options={RESOURCE_KINDS}
          onChange={(v) => set('kind')(v as ResourceDraft['kind'])}
          error={errors.kind}
        />
        <Select
          id="resource-level"
          label="Level"
          value={draft.level}
          options={RESOURCE_LEVELS}
          onChange={(v) => set('level')(v as ResourceDraft['level'])}
          error={errors.level}
        />
        <div className="sm:col-span-2">
          <TextAreaField
            id="resource-description"
            label="Description"
            value={draft.description}
            onChange={set('description')}
            error={errors.description}
            max={LIMITS.description}
            hint="One or two plain sentences."
          />
        </div>
        <TextField
          id="resource-topics"
          label="Topics"
          className="sm:col-span-2"
          value={draft.topics}
          onChange={set('topics')}
          error={errors.topics}
          placeholder="Valuation, Markets"
          hint={
            topics.length
              ? `${topics.length} of ${LIMITS.topics}: ${topics.join(' · ')}`
              : `Comma separated, up to ${LIMITS.topics}.`
          }
        />
        <TextField
          id="resource-order"
          label="Order"
          inputMode="numeric"
          value={draft.sort_order}
          onChange={set('sort_order')}
          error={errors.sort_order}
          hint="Lower numbers come first."
        />
        <div className="self-end">
          <CheckboxField
            id="resource-featured"
            label="Featured"
            checked={draft.featured}
            onChange={set('featured')}
            hint="Shown under “Start here”."
          />
        </div>
        <div className="self-end">
          <CheckboxField
            id="resource-visible"
            label="Show on the website"
            checked={!draft.hidden}
            onChange={(shown) => set('hidden')(!shown)}
            hint="Untick to take it off the site without losing it."
          />
        </div>
      </FieldGroup>

      <FieldGroup title="Poster">
        <TextField
          id="resource-image-src"
          label="Poster image URL"
          type="url"
          inputMode="url"
          className="sm:col-span-2"
          value={draft.image_src}
          onChange={set('image_src')}
          error={errors.image_src}
          hint="Use the page’s og:image or a YouTube thumbnail (https://i.ytimg.com/vi/VIDEO_ID/hqdefault.jpg)."
        />
        <div className="sm:col-span-2">
          <ImagePreview src={draft.image_src} alt={draft.image_alt} />
        </div>
        <TextField
          id="resource-image-alt"
          label="Alt text"
          className="sm:col-span-2"
          value={draft.image_alt}
          onChange={set('image_alt')}
          error={errors.image_alt}
          hint="Describe the image for people who can’t see it."
        />
      </FieldGroup>

      <EditorActions
        saving={saving}
        deleting={deleting}
        canDelete={!isNew && !row?.bundled}
        onCancel={onCancel}
        onDelete={() => setConfirming(true)}
        status={status}
      />

      {confirming && row && (
        <ConfirmDialog
          title={`Delete ‘${row.title}’? This can’t be undone.`}
          body="The resource will be removed from the website straight away."
          confirmLabel="Delete resource"
          onCancel={() => setConfirming(false)}
          onConfirm={() => void remove()}
        />
      )}
    </form>
  );
}
