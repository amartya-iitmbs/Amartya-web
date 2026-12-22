import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { EventRow, ResourceRow, SettingRow } from '@/lib/content';
import * as adminApi from './adminApi';
import AdminPage from './index';

const revision = '2026-12-18T09:10:00.123456+00:00';
const EVENTS: EventRow[] = [
  {
    id: '11111111-2222-3333-4444-555555555555',
    slug: 'winter-finance-bootcamp',
    title: 'Winter Finance Bootcamp',
    kind: 'bootcamp',
    summary: 'A comprehensive introduction to finance.',
    start_date: '2026-01-02',
    end_date: '2026-02-05',
    mode: 'online',
    banner_src: '/assets/images/wfb.png',
    banner_alt: 'Bootcamp banner',
    banner_width: 1200,
    banner_height: 675,
    links: [{ label: 'View schedule', url: 'https://example.org/schedule' }],
    registration_url: null,
    featured: true,
  },
  {
    id: '66666666-7777-8888-9999-000000000000',
    updated_at: revision,
    slug: 'valuation-workshop',
    title: 'Valuation Workshop',
    kind: 'workshop',
    summary: '',
    start_date: '2024-09-10',
    end_date: null,
    mode: 'offline',
    banner_src: null,
    banner_alt: null,
    banner_width: null,
    banner_height: null,
    links: [],
    registration_url: null,
    featured: false,
  },
];

const RESOURCES: ResourceRow[] = [
  {
    id: 'khan-academy-finance',
    updated_at: revision,
    title: 'Finance and capital markets',
    provider: 'Khan Academy',
    kind: 'playlist',
    level: 'beginner',
    url: 'https://www.khanacademy.org/economics-finance-domain/core-finance',
    description: 'Short video lessons.',
    topics: ['Foundations'],
    image_src: null,
    image_alt: null,
    featured: false,
    sort_order: 0,
  },
];

const SETTINGS: SettingRow[] = [{ key: 'contact_email', value: 'hello@example.org' }];

const content = vi.hoisted(() => ({
  loadRows: vi.fn(),
  refreshContent: vi.fn(async () => undefined),
  databaseIsCurrent: vi.fn(async () => true),
}));

vi.mock('./contentRows', () => ({ loadRows: content.loadRows }));
vi.mock('@/lib/content', () => ({
  refreshContent: content.refreshContent,
  contentIsLive: true,
  databaseIsCurrent: content.databaseIsCurrent,
}));

type Call = { method: string; body: Record<string, unknown> | null };
let calls: Call[] = [];

function mockServer(onPost?: (body: Record<string, unknown>) => { status: number; body: unknown }) {
  const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : null;
    calls.push({ method, body });
    const reply =
      method === 'GET'
        ? { status: 200, body: { authenticated: true } }
        : method === 'POST' && body?.action && onPost
          ? onPost(body)
          : { status: 200, body: { ok: true, rows: [] } };
    return new Response(JSON.stringify(reply.body), {
      status: reply.status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
}

const saves = () => calls.filter((c) => c.method === 'POST' && c.body?.action === 'save');

async function openConsole() {
  render(<AdminPage />);
  await screen.findByRole('heading', { level: 1, name: 'Admin' });
  await screen.findByRole('tab', { name: /Events\s*2/ });
}

beforeEach(() => {
  calls = [];
  content.loadRows.mockImplementation(async (table: string) =>
    table === 'events' ? EVENTS : table === 'resources' ? RESOURCES : SETTINGS
  );
  content.refreshContent.mockClear();
  mockServer();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Admin console', () => {
  it('renders the three tabs with row counts once unlocked', async () => {
    await openConsole();
    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.textContent)).toEqual(['Events2', 'Resources1', 'Site settings1']);
    expect(screen.getByRole('tab', { name: /Events/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Edit what the website shows.')).toBeInTheDocument();

    // Arrow keys move between tabs
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: /Resources/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: /Resources/ })).toBeVisible();
  });

  it('shows the setup notice when the content tables cannot be read', async () => {
    content.loadRows.mockRejectedValue(new Error('events: 404'));
    render(<AdminPage />);
    expect(await screen.findByText('Site content can’t be read yet')).toBeInTheDocument();
    expect(screen.getByText('supabase/migrations/0006_sync_content.sql')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lock' })).toBeInTheDocument();
  });

  it('opens an event in the editor with its fields filled in', async () => {
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Winter Finance Bootcamp/ }));

    expect(screen.getByLabelText(/^Title/)).toHaveValue('Winter Finance Bootcamp');
    expect(screen.getByLabelText(/^Slug/)).toHaveValue('winter-finance-bootcamp');
    expect(screen.getByRole('combobox', { name: 'Kind' })).toHaveTextContent('Bootcamp');
    expect(screen.getByRole('combobox', { name: 'Mode' })).toHaveTextContent('Online');
    expect(screen.getByLabelText(/^Start date/)).toHaveValue('2026-01-02');
    expect(screen.getByLabelText('End date')).toHaveValue('2026-02-05');
    expect(screen.getByLabelText('Link 1 URL')).toHaveValue('https://example.org/schedule');
    expect(screen.getByLabelText('Featured')).toBeChecked();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('blocks saving with an empty title and shows the error inline', async () => {
    mockServer(() => ({ status: 200, body: { ok: true, rows: [] } }));
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Winter Finance Bootcamp/ }));

    const title = screen.getByLabelText(/^Title/);
    fireEvent.change(title, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Title is required.')).toBeInTheDocument();
    expect(title).toHaveAttribute('aria-invalid', 'true');
    expect(saves()).toHaveLength(0);
  });

  it('posts a valid new event with the server’s field names', async () => {
    mockServer((body) => {
      const created = { ...(body.row as EventRow), id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee' };
      content.loadRows.mockImplementation(async (table: string) =>
        table === 'events' ? [created, ...EVENTS] : table === 'resources' ? RESOURCES : SETTINGS
      );
      return { status: 200, body: { ok: true, rows: [created] } };
    });
    await openConsole();

    fireEvent.click(screen.getByRole('button', { name: 'New event' }));
    fireEvent.change(screen.getByLabelText(/^Title/), { target: { value: 'Options & Futures 101' } });
    expect(screen.getByLabelText(/^Slug/)).toHaveValue('options-and-futures-101');

    fireEvent.click(screen.getByRole('combobox', { name: 'Kind' }));
    fireEvent.click(screen.getByRole('option', { name: /Speaker session/ }));
    fireEvent.change(screen.getByLabelText(/^Start date/), { target: { value: '2026-03-14' } });
    fireEvent.change(screen.getByLabelText('Start time (IST)'), { target: { value: '18:00' } });
    fireEvent.change(screen.getByLabelText('Venue or platform'), { target: { value: 'Google Meet' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add speaker' }));
    fireEvent.change(screen.getByLabelText('Speaker 1 name'), { target: { value: 'Asha Rao' } });
    fireEvent.change(screen.getByLabelText('Speaker 1 role'), { target: { value: 'Options trader' } });
    fireEvent.change(screen.getByLabelText('Registration link'), { target: { value: 'https://forms.example.org/r' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add link' }));
    fireEvent.change(screen.getByLabelText('Link 1 label'), { target: { value: 'Slides' } });
    fireEvent.change(screen.getByLabelText('Link 1 URL'), { target: { value: 'https://example.org/slides' } });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(saves()).toHaveLength(1));
    expect(saves()[0].body).toEqual({
      action: 'save',
      table: 'events',
      expectedUpdatedAt: null,
      row: {
        slug: 'options-and-futures-101',
        title: 'Options & Futures 101',
        kind: 'speaker-session',
        summary: '',
        start_date: '2026-03-14',
        end_date: null,
        start_time: '18:00',
        end_time: null,
        mode: 'online',
        venue: 'Google Meet',
        speakers: [{ name: 'Asha Rao', role: 'Options trader' }],
        highlights: null,
        banner_src: null,
        banner_alt: null,
        banner_width: null,
        banner_height: null,
        links: [{ label: 'Slides', url: 'https://example.org/slides' }],
        registration_url: 'https://forms.example.org/r',
        featured: false,
        hidden: false,
      },
    });
    await waitFor(() => expect(content.refreshContent).toHaveBeenCalled());
    expect(await screen.findByText(/Saved\./)).toBeInTheDocument();
    // The new event is now selected for further edits, and the list count updated
    expect(screen.getByRole('heading', { level: 2, name: 'Options & Futures 101' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Events\s*3/ })).toBeInTheDocument();
  });

  it('includes the id when updating an existing event', async () => {
    mockServer((body) => ({ status: 200, body: { ok: true, rows: [body.row] } }));
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Valuation Workshop/ }));
    fireEvent.change(screen.getByLabelText(/^Title/), { target: { value: 'Valuation Workshop II' } });
    // Existing slugs don't follow the title
    expect(screen.getByLabelText(/^Slug/)).toHaveValue('valuation-workshop');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(saves()).toHaveLength(1));
    expect(saves()[0].body).toMatchObject({
      table: 'events',
      row: { id: EVENTS[1].id, title: 'Valuation Workshop II', slug: 'valuation-workshop', mode: 'offline' },
    });
  });

  it('adds a code-only event to the database when it is first saved, and hides instead of deleting', async () => {
    const siteOnly: EventRow = {
      ...EVENTS[1], id: undefined, slug: 'club-talk', title: 'Club Talk', kind: 'orientation', start_date: null, mode: null, bundled: true,
    };
    const id = 'cccccccc-bbbb-cccc-dddd-eeeeeeeeeeee';
    content.loadRows.mockImplementation(async (table: string) =>
      table === 'events' ? [EVENTS[0], siteOnly] : table === 'resources' ? RESOURCES : SETTINGS
    );
    mockServer((body) => {
      const saved = { ...(body.row as EventRow), id, bundled: true };
      content.loadRows.mockImplementation(async (table: string) =>
        table === 'events' ? [EVENTS[0], saved] : table === 'resources' ? RESOURCES : SETTINGS
      );
      return { status: 200, body: { ok: true, rows: [saved] } };
    });
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Club Talk/ }));
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Show on the website'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(saves()).toHaveLength(1));
    const row = saves()[0].body?.row as EventRow;
    expect(row).toMatchObject({ slug: 'club-talk', start_date: null, mode: null, hidden: true });
    expect(row).not.toHaveProperty('id');
    expect(row).not.toHaveProperty('bundled');
    expect(await screen.findByText(/Saved\./)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Club Talk.*Hidden/ })).toBeInTheDocument();
  });

  it('blocks a new event that takes the slug of a bundled event with no database id', async () => {
    const bundled = { ...EVENTS[1], id: undefined, bundled: true, start_date: null };
    content.loadRows.mockResolvedValueOnce([EVENTS[0], bundled]);
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: 'New event' }));
    fireEvent.change(screen.getByLabelText(/^Title/), { target: { value: bundled.title } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Another event already uses this slug.')).toBeInTheDocument();
    expect(screen.getByText('Start date is required.')).toBeInTheDocument();
    expect(saves()).toHaveLength(0);
  });

  it('keeps a bundled event selected and protected after its first save if the refresh fails', async () => {
    const bundled = { ...EVENTS[1], id: undefined, slug: 'new', bundled: true };
    content.loadRows.mockResolvedValueOnce([EVENTS[0], bundled]);
    mockServer(() => {
      content.loadRows.mockRejectedValueOnce(new Error('Refresh failed'));
      return { status: 200, body: { ok: true, rows: [{ id: EVENTS[1].id }] } };
    });
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Valuation Workshop/ }));
    expect(screen.getByLabelText(/^Slug/)).toHaveAttribute('readonly');
    fireEvent.change(screen.getByLabelText(/^Title/), { target: { value: 'Valuation Lab' } });
    fireEvent.click(screen.getByLabelText('Show on the website'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: /Valuation Lab.*Hidden/ })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('tab', { name: /Events\s*2/ })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Slug/)).toHaveValue('new');
    expect(screen.getByLabelText(/^Slug/)).toHaveAttribute('readonly');
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Show on the website'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(saves()).toHaveLength(2));
    expect(saves()[1].body?.row).toMatchObject({ id: EVENTS[1].id, slug: 'new', hidden: false });
    expect(saves()[1].body?.row).not.toHaveProperty('originalSlug');
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('keeps bundled resources editable but protected when their refresh fails', async () => {
    content.loadRows.mockResolvedValueOnce(EVENTS).mockResolvedValueOnce([{ ...RESOURCES[0], bundled: true }]);
    mockServer((body) => {
      content.loadRows.mockRejectedValueOnce(new Error('Refresh failed'));
      return { status: 200, body: { ok: true, rows: [body.row] } };
    });
    await openConsole();
    fireEvent.click(screen.getByRole('tab', { name: /Resources/ }));
    fireEvent.click(screen.getByRole('button', { name: /Finance and capital markets/ }));
    expect(screen.getByLabelText(/^Id/)).toHaveAttribute('readonly');
    fireEvent.change(screen.getByLabelText(/^Title/), { target: { value: 'Finance Basics' } });
    fireEvent.click(screen.getByLabelText('Show on the website'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('button', { name: /Finance Basics.*hidden/ })).toHaveAttribute('aria-current', 'true');
    expect(saves()[0].body?.expectedUpdatedAt).toBe(revision);
    expect(saves()[0].body?.row).toMatchObject({ id: RESOURCES[0].id, hidden: true });
    expect(saves()[0].body?.row).not.toHaveProperty('bundled');
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('blocks saving or leaving the event while an image uploads, then submits the new image', async () => {
    const image = { url: 'https://example.org/poster.webp', width: 900, height: 1200 };
    let finish!: (value: typeof image) => void;
    vi.spyOn(adminApi, 'uploadImage').mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Winter Finance Bootcamp/ }));
    fireEvent.change(screen.getByLabelText('Upload image'), { target: { files: [new File(['x'], 'poster.png')] } });
    const save = screen.getByRole('button', { name: 'Save' });
    expect(save).toBeDisabled();
    expect(screen.getByRole('button', { name: /Valuation Workshop/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Back to list' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByLabelText('Or paste an image link')).toHaveAttribute('readonly');
    fireEvent.submit(screen.getByRole('form', { name: 'Winter Finance Bootcamp' }));
    expect(saves()).toHaveLength(0);
    await act(async () => finish(image));
    expect(save).toBeEnabled();
    fireEvent.click(save);
    await waitFor(() => expect(saves()[0]?.body?.row).toMatchObject({
      banner_src: image.url, banner_width: image.width, banner_height: image.height,
    }));
  });

  it('keeps the existing image and restores editing if an upload fails', async () => {
    vi.spyOn(adminApi, 'uploadImage').mockRejectedValueOnce(new Error('Image upload failed'));
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Winter Finance Bootcamp/ }));
    fireEvent.change(screen.getByLabelText('Upload image'), { target: { files: [new File(['x'], 'poster.png')] } });
    expect(await screen.findByText('Image upload failed')).toBeInTheDocument();
    expect(screen.getByLabelText('Or paste an image link')).toHaveValue(EVENTS[0].banner_src);
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
    expect(screen.getByLabelText('Upload image')).toBeEnabled();
    expect(saves()).toHaveLength(0);
  });

  it('prevents a new upload or selection while a previous save is refreshing', async () => {
    await openConsole();
    let finish!: (rows: EventRow[]) => void;
    content.loadRows.mockReturnValueOnce(new Promise<EventRow[]>((resolve) => { finish = resolve; }));
    fireEvent.click(screen.getByRole('button', { name: /Winter Finance Bootcamp/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByLabelText('Upload image')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'New event' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Valuation Workshop/ })).toBeDisabled();
    await act(async () => finish(EVENTS));
    expect(await screen.findByText('Saved.')).toBeInTheDocument();
    expect(screen.getByLabelText('Upload image')).toBeEnabled();
    expect(screen.getByRole('button', { name: /Valuation Workshop/ })).toBeEnabled();
  });

  it('uploads an event image and lets it be removed again', async () => {
    const url = 'https://x.supabase.co/storage/v1/object/public/event-images/a.webp';
    vi.stubGlobal('createImageBitmap', async () => ({ width: 3200, height: 4000, close() {} }));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage() {} } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/webp;base64,UklGRg==');
    mockServer((body) => (body.action === 'upload' ? { status: 200, body: { ok: true, url } } : { status: 200, body: { ok: true, rows: [EVENTS[1]] } }));
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(EVENTS[1].title) }));
    fireEvent.change(screen.getByLabelText('Upload image'), { target: { files: [new File(['x'], 'poster.png', { type: 'image/png' })] } });
    await waitFor(() => expect(screen.getByLabelText('Or paste an image link')).toHaveValue(url));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(saves().at(-1)?.body?.row).toMatchObject({ banner_src: url, banner_width: 1280, banner_height: 1600 }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove image' }));
    expect(screen.getByLabelText('Or paste an image link')).toHaveValue('');
  });

  it('says what is missing before anything can be saved', async () => {
    content.databaseIsCurrent.mockResolvedValueOnce(false);
    await openConsole();
    const notice = await screen.findByText('Finish the setup to save changes');
    expect(notice.parentElement).toHaveTextContent('0006_sync_content.sql');
    expect(notice.parentElement).not.toHaveTextContent('SUPABASE_SECRET_KEY');
  });

  it('returns to the locked screen when the session has expired', async () => {
    mockServer(() => ({ status: 401, body: { error: 'Your admin session has ended. Unlock again.' } }));
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Valuation Workshop/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByLabelText('Passkey')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Your admin session has ended.');
  });

  it('confirms before deleting an event', async () => {
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Valuation Workshop/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveTextContent('Delete ‘Valuation Workshop’? This can’t be undone.');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete event' }));

    await waitFor(() =>
      expect(calls.find((c) => c.body?.action === 'delete')?.body).toEqual({
        action: 'delete',
        table: 'events',
        id: EVENTS[1].id,
        expectedUpdatedAt: revision,
      })
    );
  });
});
