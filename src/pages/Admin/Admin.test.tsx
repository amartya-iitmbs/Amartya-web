import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { EventRow, ResourceRow, SettingRow } from '@/lib/content';
import AdminPage from './index';

const EVENTS: EventRow[] = [
  {
    id: '11111111-2222-3333-4444-555555555555',
    slug: 'winter-finance-bootcamp',
    title: 'Winter Finance Bootcamp',
    kind: 'bootcamp',
    summary: 'A comprehensive introduction to finance.',
    start_date: '2025-01-02',
    end_date: '2025-02-05',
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
}));

vi.mock('@/lib/content', () => ({
  loadRows: content.loadRows,
  refreshContent: content.refreshContent,
  contentIsLive: true,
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
    expect(screen.getByText('supabase/migrations/0004_content.sql')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lock' })).toBeInTheDocument();
  });

  it('opens an event in the editor with its fields filled in', async () => {
    await openConsole();
    fireEvent.click(screen.getByRole('button', { name: /Winter Finance Bootcamp/ }));

    expect(screen.getByLabelText(/^Title/)).toHaveValue('Winter Finance Bootcamp');
    expect(screen.getByLabelText(/^Slug/)).toHaveValue('winter-finance-bootcamp');
    expect(screen.getByRole('combobox', { name: 'Kind' })).toHaveTextContent('Bootcamp');
    expect(screen.getByRole('combobox', { name: 'Mode' })).toHaveTextContent('Online');
    expect(screen.getByLabelText(/^Start date/)).toHaveValue('2025-01-02');
    expect(screen.getByLabelText('End date')).toHaveValue('2025-02-05');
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
    fireEvent.change(screen.getByLabelText('Registration link'), { target: { value: 'https://forms.example.org/r' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add link' }));
    fireEvent.change(screen.getByLabelText('Link 1 label'), { target: { value: 'Slides' } });
    fireEvent.change(screen.getByLabelText('Link 1 URL'), { target: { value: 'https://example.org/slides' } });

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(saves()).toHaveLength(1));
    expect(saves()[0].body).toEqual({
      action: 'save',
      table: 'events',
      row: {
        slug: 'options-and-futures-101',
        title: 'Options & Futures 101',
        kind: 'speaker-session',
        summary: '',
        start_date: '2026-03-14',
        end_date: null,
        mode: 'online',
        banner_src: null,
        banner_alt: null,
        banner_width: null,
        banner_height: null,
        links: [{ label: 'Slides', url: 'https://example.org/slides' }],
        registration_url: 'https://forms.example.org/r',
        featured: false,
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
      })
    );
  });
});
