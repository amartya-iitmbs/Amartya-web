import type { EventRow, ResourceRow, SettingRow } from '@/lib/content';
import { adminRequest } from './adminApi';

export async function loadRows(table: 'events'): Promise<EventRow[]>;
export async function loadRows(table: 'resources'): Promise<ResourceRow[]>;
export async function loadRows(table: 'site_settings'): Promise<SettingRow[]>;
export async function loadRows(table: 'events' | 'resources' | 'site_settings') {
  const result = await adminRequest('POST', { action: 'list', table });
  if (!result.ok || !Array.isArray(result.rows)) {
    throw new Error(result.error || 'Could not load editor records.');
  }
  return result.rows as EventRow[] | ResourceRow[] | SettingRow[];
}
