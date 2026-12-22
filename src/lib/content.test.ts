import { describe, expect, it } from 'vitest';
import { adminEventRows } from '@/pages/Admin/contentRows';
import { bundledEvents, contactsFromRows, mergeEvents, statsFromRows, type EventRow } from './content';

const oldSeed: EventRow = {
  slug: 'winter-finance-bootcamp-2026', title: 'Winter Finance Bootcamp', kind: 'bootcamp',
  start_date: '2025-01-02', end_date: '2025-02-05', mode: 'online', summary: 'Original seed',
  banner_src: null, banner_alt: null, banner_width: null, banner_height: null,
  links: [], registration_url: null, featured: true,
};

describe('live content reconciliation', () => {
  it('keeps the verified archive when the database is empty or has an older seed', () => {
    expect(mergeEvents([])).toEqual(bundledEvents);
    expect(mergeEvents([oldSeed])).toEqual(bundledEvents);
  });

  it('preserves detailed schedules while accepting updates and new slugs', () => {
    const update = { ...oldSeed, start_date: '2026-01-02', end_date: '2026-02-05', summary: 'Revised' };
    const result = mergeEvents([update, { ...update, slug: 'new-session' }]);
    expect(result).toHaveLength(bundledEvents.length + 1);
    const winter = result.find((e) => e.slug === oldSeed.slug);
    expect(winter?.summary).toBe('Revised');
    expect(winter?.schedule).toHaveLength(6);
    expect(winter?.links.length).toBeGreaterThan(0);
  });

  it('lists every website event in the admin, with database rows taking priority', () => {
    const rows = adminEventRows([{ ...oldSeed, id: 'db-1' }, { ...oldSeed, id: 'db-2', slug: 'new-session', start_date: '2027-01-01', end_date: null }]);
    expect(rows).toHaveLength(bundledEvents.length + 1);
    expect(rows[0]).toMatchObject({ id: 'db-2', slug: 'new-session' });
    expect(rows[0].bundled).toBeUndefined();
    // The mistimed seed keeps its database id but opens with the verified details
    expect(rows.find((r) => r.slug === oldSeed.slug)).toMatchObject({ id: 'db-1', start_date: '2026-01-02', bundled: true });
    expect(rows.at(-1)?.start_date).toBeNull();
  });

  it('lets a complete database row clear fields and hide an event', () => {
    const row = adminEventRows([]).find((r) => r.slug === 'karthik-rangappa-qa')!;
    const edited = { ...row, id: 'x', venue: null, speakers: [], links: [] };
    const event = mergeEvents([edited]).find((e) => e.slug === row.slug);
    expect(event).toMatchObject({ collaborators: ['Zerodha Varsity'], links: [], startTime: '16:00' });
    expect(event?.venue).toBeUndefined();
    expect(event?.speakers).toBeUndefined();
    expect(mergeEvents([{ ...edited, hidden: true }])).toHaveLength(bundledEvents.length - 1);
  });

  it('gives the same events whether they come from the files or the database', () => {
    const fromDatabase = mergeEvents(adminEventRows([]).map((r) => ({ ...r, id: r.slug })));
    const plain = (list: unknown) => JSON.parse(JSON.stringify(list));
    const bySlug = (list: { slug: string }[]) => Object.fromEntries(list.map((e) => [e.slug, { featured: false, ...e }]));
    expect(plain(bySlug(fromDatabase))).toEqual(plain(bySlug(bundledEvents)));
  });

  it('reads homepage numbers from settings and ignores malformed ones', () => {
    const stats = statsFromRows([{ key: 'stat_members', value: '300+' }, { key: 'stat_cohorts', value: 'many' }]);
    expect(stats[0]).toMatchObject({ numericValue: 300, suffix: '+' });
    expect(stats[1].numericValue).toBe(12);
  });

  it('does not expose old public invites', () => {
    expect(contactsFromRows([{ key: 'whatsapp_url', value: 'https://example.org' }]))
      .not.toHaveProperty('whatsappCommunityUrl');
  });
});
