import { BookOpen, ChartLine, GraduationCap, Newspaper, SquarePlay, type LucideIcon } from 'lucide-react';
import type { Resource, ResourceKind, ResourceLevel } from '@/content/resources';

/* Shared labels for the resources library (Resources page + home teaser). */

export interface KindMeta {
  id: ResourceKind;
  label: string;
  plural: string;
  blurb: string;
  /** Bottom call to action on a card. */
  action: string;
  icon: LucideIcon;
}

export const RESOURCE_KINDS: KindMeta[] = [
  {
    id: 'playlist',
    label: 'Playlist',
    plural: 'Playlists',
    blurb: 'Video series you can work through at your own pace.',
    action: 'Watch playlist',
    icon: SquarePlay,
  },
  {
    id: 'course',
    label: 'Course',
    plural: 'Courses',
    blurb: 'Full university and open courses, with lectures and notes.',
    action: 'Open course',
    icon: GraduationCap,
  },
  {
    id: 'book',
    label: 'Book',
    plural: 'Books',
    blurb: 'Free textbooks you can read online.',
    action: 'Read book',
    icon: BookOpen,
  },
  {
    id: 'reading',
    label: 'Reading',
    plural: 'Reading',
    blurb: 'Guides, letters and references to dip into.',
    action: 'Read',
    icon: Newspaper,
  },
  {
    id: 'tool',
    label: 'Tool',
    plural: 'Tools',
    blurb: 'Data and screeners for putting ideas to work.',
    action: 'Open tool',
    icon: ChartLine,
  },
];

export const KIND_META = Object.fromEntries(RESOURCE_KINDS.map((k) => [k.id, k])) as Record<
  ResourceKind,
  KindMeta
>;

export const RESOURCE_LEVELS: { id: ResourceLevel; label: string }[] = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

export const LEVEL_LABEL = Object.fromEntries(RESOURCE_LEVELS.map((l) => [l.id, l.label])) as Record<
  ResourceLevel,
  string
>;

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** Featured items first, topped up from the start of the list, `count` in all. */
export function pickFeatured(items: Resource[], count = 3): Resource[] {
  const picked = items.filter((r) => r.featured).slice(0, count);
  for (const r of items) {
    if (picked.length >= count) break;
    if (!picked.includes(r)) picked.push(r);
  }
  return picked;
}
