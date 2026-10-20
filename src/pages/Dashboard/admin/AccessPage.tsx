import { DashboardShell } from '../DashboardShell';
import { Panel, PanelEmpty } from '../Panel';
import { Badge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { isRemoteBackend, listStaff, type StaffRole } from '@/lib/adminData';
import { Notice } from './AdminUi';
import { useLoad } from './shared';

const ROLE_ORDER: StaffRole[] = ['owner', 'editor', 'mentor', 'viewer'];

const ROLE_NOTES: Record<StaffRole, string> = {
  owner: 'Full admin: content, members, activity log.',
  editor: 'Database access to create and edit events and sessions.',
  mentor: 'Database access to mark attendance.',
  viewer: 'Read-only database access to members.',
};

export default function AccessPage() {
  const { data, loading, error } = useLoad(listStaff);

  const staff = [...(data ?? [])].sort(
    (a, b) =>
      ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.email.localeCompare(b.email)
  );

  return (
    <>
      <SEO title="Access | Amartya" description="Owner admin." noindex />

      <DashboardShell
        title="Access"
        intro="Who has staff access to the dashboard. Only owners see the admin screens."
      >
        <div className="flex flex-col gap-6">
          {error && <Notice tone="error">{error}</Notice>}

          {!isRemoteBackend ? (
            <Panel>
              <PanelEmpty
                mark="ledger"
                title="Access is read from Supabase"
                body="Connect the database to see who holds staff roles."
              />
            </Panel>
          ) : (
            <Panel title="Staff">
              {staff.length > 0 ? (
                <ul className="flex flex-col gap-3" role="list">
                  {staff.map((s) => (
                    <li
                      key={s.userId}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline px-5 py-4"
                    >
                      <span className="min-w-0">
                        <span className="block text-[14.5px] font-semibold text-default">
                          {s.name || s.email}
                        </span>
                        {s.name && (
                          <span className="block text-[13px] text-muted">{s.email}</span>
                        )}
                        <span className="mt-1 block text-[13px] text-muted">
                          {ROLE_NOTES[s.role]}
                        </span>
                      </span>
                      <Badge variant={s.role === 'owner' ? 'brand' : 'accent'} className="capitalize">
                        {s.role}
                      </Badge>
                    </li>
                  ))}
                </ul>
              ) : (
                !loading && (
                  <PanelEmpty
                    mark="ledger"
                    title="No staff roles found"
                    body="Owners are created by supabase/migrations/0001_init.sql the first time they sign in."
                  />
                )
              )}
              <p className="mt-5 text-[13px] leading-relaxed text-muted">
                Roles are managed in the database, not from this screen, so a browser can never
                grant itself access.
              </p>
            </Panel>
          )}
        </div>
      </DashboardShell>
    </>
  );
}
