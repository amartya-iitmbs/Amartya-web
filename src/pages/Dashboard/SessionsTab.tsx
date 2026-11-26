import { useState } from 'react';
import { CalendarDays, Clock, Globe, ArrowUpRight, User } from 'lucide-react';
import { DashboardShell } from './DashboardShell';
import { Panel, PanelEmpty } from './Panel';
import { Button } from '@/components/ui/Button';
import { Chip, ChipRow } from '@/components/ui/Chip';
import { Badge } from '@/components/ui/Badge';
import { SEO } from '@/lib/seo';
import { siteConfig } from '@/config/site';
import { getSessionStatus, formatSessionTime, type Session } from '@/content/sessions';
import { useCatalog } from '@/lib/useCatalog';

type Tab = 'all' | 'upcoming' | 'past';

export default function SessionsTab() {
  const [tab, setTab] = useState<Tab>('all');
  const { sessions: sessionsData } = useCatalog();

  const withStatus = sessionsData.map((s) => ({ ...s, status: getSessionStatus(s) }));
  const upcoming = withStatus
    .filter((s) => s.status !== 'past')
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const past = withStatus
    .filter((s) => s.status === 'past')
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());

  const list = tab === 'upcoming' ? upcoming : tab === 'past' ? past : [...upcoming, ...past];

  return (
    <>
      <SEO title="Sessions | Amartya" description="Your Amartya sessions." noindex />

      <DashboardShell
        title="Sessions"
        intro="Every bootcamp class, workshop and speaker call — the ones coming up and the ones you can catch up on."
      >
        <div className="flex flex-col gap-6">
          <ChipRow>
            <Chip
              active={tab === 'all'}
              onClick={() => setTab('all')}
              count={withStatus.length}
            >
              All
            </Chip>
            <Chip
              active={tab === 'upcoming'}
              onClick={() => setTab('upcoming')}
              count={upcoming.length}
            >
              Upcoming
            </Chip>
            <Chip active={tab === 'past'} onClick={() => setTab('past')} count={past.length}>
              Past
            </Chip>
          </ChipRow>

          <Panel>
            {list.length > 0 ? (
              <ul className="flex flex-col gap-3" role="list">
                {list.map((s) => (
                  <SessionRow key={s.id} session={s} status={s.status} />
                ))}
              </ul>
            ) : tab !== 'past' ? (
              <PanelEmpty
                mark="curve"
                title="No sessions scheduled yet"
                body="The next bootcamp and workshop dates are being set. Once they are, every class shows up here with its join link."
              >
                <Button
                  href={siteConfig.contacts.whatsappCommunityUrl}
                  size="sm"
                >
                  Get notified
                </Button>
              </PanelEmpty>
            ) : (
              <PanelEmpty
                mark="ledger"
                title="No past sessions recorded"
                body="Once sessions have run, their recordings and notes are archived here."
              >
                <Button
                  href={siteConfig.contacts.bootcampScheduleUrl}
                  variant="secondary"
                  size="sm"
                >
                  Winter Bootcamp archive
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </PanelEmpty>
            )}
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}

function SessionRow({
  session,
  status,
}: {
  session: Session;
  status: 'upcoming' | 'live' | 'past';
}) {
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-hairline p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {status === 'live' && <Badge variant="brand">Live now</Badge>}
          <Badge variant="accent">{session.mode}</Badge>
        </div>
        <h3 className="mt-2.5 text-[15.5px] font-semibold text-default">
          {session.title}
        </h3>
        {session.summary && (
          <p className="mt-1 text-[14px] leading-relaxed text-muted">
            {session.summary}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-muted">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            {formatSessionTime(session)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            {session.durationMinutes} min
          </span>
          {session.speaker && (
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              {session.speaker}
            </span>
          )}
          <span className="flex items-center gap-1.5 capitalize">
            <Globe className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
            {session.mode}
          </span>
        </div>
      </div>

      <div className="shrink-0">
        {session.joinUrl && status !== 'past' && (
          <Button href={session.joinUrl} size="sm">
            Join session
          </Button>
        )}
        {session.recapUrl && status === 'past' && (
          <Button href={session.recapUrl} variant="secondary" size="sm">
            Watch recap
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  );
}
