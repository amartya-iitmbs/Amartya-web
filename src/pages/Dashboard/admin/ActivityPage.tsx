import { RefreshCw } from 'lucide-react';
import { DashboardShell } from '../DashboardShell';
import { Panel, PanelEmpty } from '../Panel';
import { Button } from '@/components/ui/Button';
import { SEO } from '@/lib/seo';
import { listAudit, type AuditEntry } from '@/lib/adminData';
import { Notice } from './AdminUi';
import { formatDateTime, useLoad } from './shared';

const loadAudit = () => listAudit(50);

const ACTIONS: Record<string, string> = {
  'event.create': 'Created event',
  'event.update': 'Edited event',
  'event.delete': 'Deleted event',
  'session.create': 'Created session',
  'session.update': 'Edited session',
  'session.delete': 'Deleted session',
  'members.export': 'Exported members',
};

function describe(entry: AuditEntry): string {
  const label = ACTIONS[entry.action] ?? entry.action;
  const title = entry.meta?.title;
  if (typeof title === 'string' && title) return `${label}: ${title}`;
  const count = entry.meta?.count;
  if (typeof count === 'number') return `${label} (${count})`;
  return label;
}

export default function ActivityPage() {
  const { data, loading, error, reload } = useLoad(loadAudit);
  const entries = data ?? [];

  return (
    <>
      <SEO title="Activity | Amartya" description="Owner admin." noindex />

      <DashboardShell
        title="Activity"
        intro="The 50 most recent changes made from the admin screens."
      >
        <div className="flex flex-col gap-6">
          {error && <Notice tone="error">{error}</Notice>}

          <Panel
            action={
              <Button size="sm" variant="secondary" onClick={reload}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh
              </Button>
            }
          >
            {entries.length > 0 ? (
              <ul className="flex flex-col" role="list">
                {entries.map((e) => (
                  <li
                    key={e.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-hairline py-3.5 last:border-0"
                  >
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-medium text-default">
                        {describe(e)}
                      </span>
                      <span className="block text-[13px] text-muted">{e.actor}</span>
                    </span>
                    <time dateTime={e.at} className="text-[13px] text-muted">
                      {formatDateTime(e.at)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              !loading && (
                <PanelEmpty
                  mark="sparkline"
                  title="Nothing logged yet"
                  body="Creating, editing or deleting events and sessions, and exporting members, shows up here."
                />
              )
            )}
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}
