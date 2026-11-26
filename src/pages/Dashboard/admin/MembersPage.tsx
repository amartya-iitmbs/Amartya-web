import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DashboardShell } from '../DashboardShell';
import { Panel, PanelEmpty } from '../Panel';
import { Button } from '@/components/ui/Button';
import { SelectInput } from '@/components/ui/FormField';
import { SearchField } from '@/components/ui/SearchField';
import { SEO } from '@/lib/seo';
import { IITM_LEVELS, IITM_PROGRAMS } from '@/content/programs';
import { downloadCsv, toCsv } from '@/lib/csv';
import { isRemoteBackend, listMembers, logAudit, MEMBER_LIMIT } from '@/lib/adminData';
import { Notice, StatTile } from './AdminUi';
import { formatDay, useLoad } from './shared';

export default function MembersPage() {
  const { data, loading, error } = useLoad(listMembers);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [program, setProgram] = useState('');

  const members = useMemo(() => data?.members ?? [], [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter(
      (m) =>
        (!level || m.level === level) &&
        (!program || m.program === program) &&
        (!q ||
          m.fullName.toLowerCase().includes(q) ||
          m.studentId.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q))
    );
  }, [members, query, level, program]);

  function exportCsv() {
    const csv = toCsv(
      ['Name', 'Student ID', 'Email', 'Level', 'Programme', 'Joined'],
      filtered.map((m) => [
        m.fullName,
        m.studentId,
        m.email,
        m.level,
        m.program,
        m.joinedAt.slice(0, 10),
      ])
    );
    downloadCsv(`amartya-members-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    void logAudit({
      action: 'members.export',
      entity: 'profiles',
      meta: { count: filtered.length },
    });
  }

  const filtering = Boolean(query.trim() || level || program);

  return (
    <>
      <SEO title="Members | Amartya" description="Owner admin." noindex />

      <DashboardShell
        title="Members"
        intro="People who have signed in to the dashboard. Join-form responses live in the registrations sheet."
      >
        <div className="flex flex-col gap-6">
          {error && <Notice tone="error">{error}</Notice>}

          {!isRemoteBackend ? (
            <Panel>
              <PanelEmpty
                mark="ledger"
                title="Members appear once Supabase is connected"
                body="Each person who signs in with Google gets a profile. Connect the database to see them here."
              />
            </Panel>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <StatTile label="Members" value={loading ? '…' : members.length} />
                <StatTile label="Matching filters" value={loading ? '…' : filtered.length} />
              </div>

              <Panel
                action={
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={exportCsv}
                    disabled={filtered.length === 0}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Export CSV
                  </Button>
                }
              >
                <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-[1fr_12rem_16rem]">
                  <SearchField
                    value={query}
                    onChange={setQuery}
                    placeholder="Search name, student ID or email"
                    label="Search members"
                  />
                  <SelectInput
                    aria-label="Filter by level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="rounded-full py-2 text-[13.5px]"
                  >
                    <option value="">All levels</option>
                    {IITM_LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </SelectInput>
                  <SelectInput
                    aria-label="Filter by programme"
                    value={program}
                    onChange={(e) => setProgram(e.target.value)}
                    className="rounded-full py-2 text-[13.5px]"
                  >
                    <option value="">All programmes</option>
                    {IITM_PROGRAMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </SelectInput>
                </div>

                {filtered.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[40rem] text-left text-[14px]">
                      <caption className="sr-only">Members</caption>
                      <thead>
                        <tr className="border-b border-hairline text-[12px] uppercase tracking-wide text-subtle-ink">
                          <th scope="col" className="py-2.5 pr-4 font-medium">Name</th>
                          <th scope="col" className="py-2.5 pr-4 font-medium">Student ID</th>
                          <th scope="col" className="py-2.5 pr-4 font-medium">Level</th>
                          <th scope="col" className="py-2.5 pr-4 font-medium">Programme</th>
                          <th scope="col" className="py-2.5 font-medium">Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((m) => (
                          <tr key={m.id} className="border-b border-hairline last:border-0">
                            <td className="py-3 pr-4">
                              <span className="block font-medium text-default">{m.fullName}</span>
                              <span className="block text-[13px] text-muted">{m.email}</span>
                            </td>
                            <td className="py-3 pr-4 font-mono text-[13px] text-muted">
                              {m.studentId}
                            </td>
                            <td className="py-3 pr-4 text-muted">{m.level}</td>
                            <td className="py-3 pr-4 text-muted">{m.program}</td>
                            <td className="whitespace-nowrap py-3 text-muted">
                              {formatDay(m.joinedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  !loading && (
                    <PanelEmpty
                      mark="ledger"
                      title={filtering ? 'No members match those filters' : 'No members yet'}
                      body={
                        filtering
                          ? 'Try a different search, or clear the filters.'
                          : 'Members appear here after their first Google sign-in.'
                      }
                    />
                  )
                )}

                {data?.truncated && (
                  <p className="mt-4 text-[13px] text-muted">
                    Showing the {MEMBER_LIMIT} most recent members.
                  </p>
                )}
              </Panel>
            </>
          )}
        </div>
      </DashboardShell>
    </>
  );
}
