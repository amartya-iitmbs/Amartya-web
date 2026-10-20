import { useState } from 'react';
import {
  CalendarPlus,
  BookMarked,
  Users,
  ShieldOff,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { DashboardShell } from './DashboardShell';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';

// ─── Types ────────────────────────────────────────────────────────────────────

type EventKind = 'bootcamp' | 'workshop' | 'talk' | 'competition' | 'seminar';
type EventMode = 'online' | 'in-person' | 'hybrid';

interface DraftEvent {
  title: string;
  kind: EventKind;
  summary: string;
  starts_on: string;
  ends_on: string;
  mode: EventMode;
}

interface DraftSession {
  title: string;
  summary: string;
  starts_at: string;
  duration_minutes: string;
  mode: EventMode;
  join_url: string;
  recap_url: string;
  speaker: string;
}

// ─── Defaults ────────────────────────────────────────────────────────────────

const EMPTY_EVENT: DraftEvent = {
  title: '',
  kind: 'workshop',
  summary: '',
  starts_on: '',
  ends_on: '',
  mode: 'online',
};

const EMPTY_SESSION: DraftSession = {
  title: '',
  summary: '',
  starts_at: '',
  duration_minutes: '60',
  mode: 'online',
  join_url: '',
  recap_url: '',
  speaker: '',
};

// ─── Shared styles ────────────────────────────────────────────────────────────

const fieldBase =
  'w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-[14px] text-default placeholder:text-subtle-ink transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500';

const selectBase = `${fieldBase} appearance-none bg-[length:1rem] bg-[right_0.875rem_center] bg-no-repeat pr-9`;
const selectChevron =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%233d5a5e' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")";

// ─── Sub-components ───────────────────────────────────────────────────────────

function FieldLabel({ htmlFor, label }: { htmlFor: string; label: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium text-default">
      {label}
    </label>
  );
}

function Section({
  icon: Icon,
  title,
  children,
  defaultOpen = false,
}: {
  icon: typeof CalendarPlus;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-hairline bg-paper shadow-[0_1px_2px_rgb(11_46_51_/_0.05)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center gap-3 px-6 py-5 text-left"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-teal-700">
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <span className="flex-1 text-[15px] font-semibold text-default">{title}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
        )}
      </button>
      {open && <div className="border-t border-hairline px-6 pb-6 pt-5">{children}</div>}
    </div>
  );
}

// ─── Event form ───────────────────────────────────────────────────────────────

function CreateEventForm() {
  const [draft, setDraft] = useState<DraftEvent>(EMPTY_EVENT);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof DraftEvent>(k: K, v: DraftEvent[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title || !draft.starts_on) return;
    try {
      const stored = JSON.parse(
        window.localStorage.getItem('amartya.admin.events') || '[]'
      ) as DraftEvent[];
      stored.push({ ...draft });
      window.localStorage.setItem('amartya.admin.events', JSON.stringify(stored));
    } catch {
      /* private mode */
    }
    setSaved(true);
    setDraft(EMPTY_EVENT);
    setTimeout(() => setSaved(false), 3500);
  }

  return (
    <form onSubmit={handleSave} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="ev-title" label="Title" />
          <input
            id="ev-title"
            required
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="Winter Finance Bootcamp"
            className={fieldBase}
          />
        </div>

        <div>
          <FieldLabel htmlFor="ev-kind" label="Kind" />
          <select
            id="ev-kind"
            value={draft.kind}
            onChange={(e) => set('kind', e.target.value as EventKind)}
            className={selectBase}
            style={{ backgroundImage: selectChevron }}
          >
            <option value="bootcamp">Bootcamp</option>
            <option value="workshop">Workshop</option>
            <option value="talk">Talk</option>
            <option value="competition">Competition</option>
            <option value="seminar">Seminar</option>
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="ev-mode" label="Mode" />
          <select
            id="ev-mode"
            value={draft.mode}
            onChange={(e) => set('mode', e.target.value as EventMode)}
            className={selectBase}
            style={{ backgroundImage: selectChevron }}
          >
            <option value="online">Online</option>
            <option value="in-person">In-person</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="ev-start" label="Start date" />
          <input
            id="ev-start"
            type="date"
            required
            value={draft.starts_on}
            onChange={(e) => set('starts_on', e.target.value)}
            className={fieldBase}
          />
        </div>

        <div>
          <FieldLabel htmlFor="ev-end" label="End date (optional)" />
          <input
            id="ev-end"
            type="date"
            value={draft.ends_on}
            onChange={(e) => set('ends_on', e.target.value)}
            className={fieldBase}
          />
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="ev-summary" label="Summary" />
          <textarea
            id="ev-summary"
            rows={3}
            value={draft.summary}
            onChange={(e) => set('summary', e.target.value)}
            placeholder="Brief description shown on the Events page…"
            className={`${fieldBase} resize-none`}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <Button type="submit" size="md" disabled={!draft.title || !draft.starts_on}>
          Save event
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-teal-700">
            <Check className="h-4 w-4" aria-hidden="true" />
            Saved (preview — syncs to Supabase once connected)
          </span>
        )}
      </div>
    </form>
  );
}

// ─── Session form ─────────────────────────────────────────────────────────────

function CreateSessionForm() {
  const [draft, setDraft] = useState<DraftSession>(EMPTY_SESSION);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof DraftSession>(k: K, v: DraftSession[K]) {
    setDraft((d) => ({ ...d, [k]: v }));
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title || !draft.starts_at) return;
    try {
      const stored = JSON.parse(
        window.localStorage.getItem('amartya.admin.sessions') || '[]'
      ) as DraftSession[];
      stored.push({ ...draft });
      window.localStorage.setItem('amartya.admin.sessions', JSON.stringify(stored));
    } catch {
      /* private mode */
    }
    setSaved(true);
    setDraft(EMPTY_SESSION);
    setTimeout(() => setSaved(false), 3500);
  }

  return (
    <form onSubmit={handleSave} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="sess-title" label="Session title" />
          <input
            id="sess-title"
            required
            value={draft.title}
            onChange={(e) => set('title', e.target.value)}
            placeholder="Intro to DCF Valuation"
            className={fieldBase}
          />
        </div>

        <div>
          <FieldLabel htmlFor="sess-starts" label="Date & time (IST)" />
          <input
            id="sess-starts"
            type="datetime-local"
            required
            value={draft.starts_at}
            onChange={(e) => set('starts_at', e.target.value)}
            className={fieldBase}
          />
        </div>

        <div>
          <FieldLabel htmlFor="sess-duration" label="Duration (minutes)" />
          <input
            id="sess-duration"
            type="number"
            min="15"
            max="480"
            value={draft.duration_minutes}
            onChange={(e) => set('duration_minutes', e.target.value)}
            className={fieldBase}
          />
        </div>

        <div>
          <FieldLabel htmlFor="sess-mode" label="Mode" />
          <select
            id="sess-mode"
            value={draft.mode}
            onChange={(e) => set('mode', e.target.value as EventMode)}
            className={selectBase}
            style={{ backgroundImage: selectChevron }}
          >
            <option value="online">Online</option>
            <option value="in-person">In-person</option>
            <option value="hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <FieldLabel htmlFor="sess-speaker" label="Speaker (optional)" />
          <input
            id="sess-speaker"
            value={draft.speaker}
            onChange={(e) => set('speaker', e.target.value)}
            placeholder="Name · Designation"
            className={fieldBase}
          />
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="sess-join" label="Join URL (optional)" />
          <input
            id="sess-join"
            type="url"
            value={draft.join_url}
            onChange={(e) => set('join_url', e.target.value)}
            placeholder="https://meet.google.com/…"
            className={fieldBase}
          />
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="sess-recap" label="Recap / recording URL (optional)" />
          <input
            id="sess-recap"
            type="url"
            value={draft.recap_url}
            onChange={(e) => set('recap_url', e.target.value)}
            placeholder="https://drive.google.com/…"
            className={fieldBase}
          />
        </div>

        <div className="sm:col-span-2">
          <FieldLabel htmlFor="sess-summary" label="Summary (optional)" />
          <textarea
            id="sess-summary"
            rows={2}
            value={draft.summary}
            onChange={(e) => set('summary', e.target.value)}
            placeholder="What will be covered…"
            className={`${fieldBase} resize-none`}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-4">
        <Button type="submit" size="md" disabled={!draft.title || !draft.starts_at}>
          Save session
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-teal-700">
            <Check className="h-4 w-4" aria-hidden="true" />
            Saved (preview — syncs to Supabase once connected)
          </span>
        )}
      </div>
    </form>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AdminTab() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'owner' || user?.role === 'editor';

  if (!isAdmin) {
    return (
      <DashboardShell title="Admin">
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-700">
            <ShieldOff className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="max-w-[36ch] text-[15px] text-muted">
            This area is restricted to Amartya editors and owners.
          </p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="Admin"
      intro={`Signed in as ${user.role}. Create and manage society content below.`}
    >
      <div className="flex flex-col gap-5">
        {/* Notice for preview mode */}
        <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-[13px] text-orange-800">
          <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>Preview mode:</strong> new items are saved to your browser only until
            Supabase is connected. Follow{' '}
            <code className="rounded bg-orange-100 px-1 font-mono text-[12px]">
              docs/dashboard-backend.md
            </code>{' '}
            §1–3 to connect the database and they will persist for all members.
          </span>
        </div>

        <Section icon={CalendarPlus} title="Create event or bootcamp" defaultOpen>
          <CreateEventForm />
        </Section>

        <Section icon={BookMarked} title="Create session">
          <CreateSessionForm />
        </Section>
      </div>
    </DashboardShell>
  );
}
