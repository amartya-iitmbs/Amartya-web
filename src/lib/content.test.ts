import { describe, expect, it } from 'vitest';
import { bundledEvents, contactsFromRows, mergeEvents, type EventRow } from './content';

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

  it('does not expose old public invites', () => {
    expect(contactsFromRows([{ key: 'whatsapp_url', value: 'https://example.org' }]))
      .not.toHaveProperty('whatsappCommunityUrl');
  });
});
