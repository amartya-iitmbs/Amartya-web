import type { Resource } from '../content/resources.ts';

/** Featured items first, topped up from the start of the list, `count` in all. */
export function pickFeatured(items: Resource[], count = 3): Resource[] {
  const picked = items.filter((r) => r.featured).slice(0, count);
  for (const r of items) {
    if (picked.length >= count) break;
    if (!picked.includes(r)) picked.push(r);
  }
  return picked;
}
