import { Link } from 'react-router';
import { ArrowUpRight, CalendarDays, MessageCircle } from 'lucide-react';
import { DashboardShell } from './DashboardShell';
import { Panel, PanelEmpty, DetailRow } from './Panel';
import { Button } from '@/components/ui/Button';
import { StatusBadge, KindBadge } from '@/components/ui/Badge';
import { useAuth } from '@/lib/auth';
import { getRegistration } from '@/lib/registration';
import { siteConfig } from '@/config/site';
import { getEventStatus, formatDateRange } from '@/lib/dates';
import { getSessionStatus, formatSessionTime } from '@/content/sessions';
import { useCatalog } from '@/lib/useCatalog';
import { SEO } from '@/lib/seo';

export default function Overview() {
  const { user } = useAuth();
  const { events: catalogEvents, sessions: sessionsData } = useCatalog();
  const registration = getRegistration();
  const firstName = user?.name?.split(' ')[0] ?? 'there';

  const events = catalogEvents.map((e) => ({ ...e, status: getEventStatus(e) }));
  const upcomingEvents = events.filter(
    (e) => e.status === 'upcoming' || e.status === 'live'
  );
  const pastEvents = events.filter((e) => e.status === 'past');

  const upcomingSessions = sessionsData
    .filter((s) => getSessionStatus(s) !== 'past')
    .sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    );

  return (
    <>
      <SEO title="Dashboard | Amartya" description="Your Amartya dashboard." noindex />

      <DashboardShell
        title={`Welcome back, ${firstName}.`}
        intro="Everything the society is running, and where you fit into it."
        aside={
          <Panel title="Next up">
            {upcomingSessions.length > 0 ? (
              <ul className="flex flex-col gap-3" role="list">
                {upcomingSessions.slice(0, 4).map((s) => (
                  <li
                    key={s.id}
                    className="rounded-xl border border-hairline px-4 py-3.5"
                  >
                    <p className="text-[14.5px] font-semibold text-default">
                      {s.title}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted">
                      <CalendarDays
                        className="h-3.5 w-3.5 text-teal-700"
                        aria-hidden="true"
                      />
                      {formatSessionTime(s)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <PanelEmpty
                mark="curve"
                title="No sessions scheduled"
                body="When the next bootcamp or workshop is scheduled, its sessions appear here."
              />
            )}
          </Panel>
        }
      >
        <div className="flex flex-col gap-6">
          {/* Your details — real, from the join form */}
          <Panel
            title="Your membership"
            action={
              <Link
                to="/#join"
                className="text-[14px] font-medium text-link hover:text-teal-500"
              >
                Update
              </Link>
            }
          >
            {registration ? (
              <dl className="flex flex-col">
                <DetailRow label="Name" value={registration.fullName} />
                <DetailRow label="Student ID" value={registration.studentId} />
                <DetailRow label="Email" value={registration.email} />
                <DetailRow label="Level" value={registration.level} />
                <DetailRow label="Programme" value={registration.program} />
              </dl>
            ) : (
              <PanelEmpty
                mark="ledger"
                title="We don't have your details yet"
                body="Fill in the join form once and your membership details will show here."
              >
                <Button to="/#join" size="sm">
                  Complete the form
                </Button>
              </PanelEmpty>
            )}
          </Panel>

          {/* Events */}
          <Panel
            title="Your events"
            action={
              <Link
                to="/dashboard/events"
                className="text-[14px] font-medium text-link hover:text-teal-500"
              >
                See all
              </Link>
            }
          >
            {upcomingEvents.length > 0 || pastEvents.length > 0 ? (
              <ul className="flex flex-col gap-3" role="list">
                {[...upcomingEvents, ...pastEvents].slice(0, 3).map((e) => (
                  <li
                    key={e.slug}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline px-4 py-3.5"
                  >
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-semibold text-default">
                        {e.title}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-muted">
                        {formatDateRange(e.startDate, e.endDate)}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <KindBadge kind={e.kind} />
                      <StatusBadge status={e.status} />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <PanelEmpty
                mark="candles"
                title="Nothing running right now"
                body="The next season is being planned. You'll see it here first."
              />
            )}
          </Panel>

          {/* Community */}
          <Panel title="Stay in the loop">
            <div className="flex flex-wrap gap-3">
              <Button
                href={siteConfig.contacts.whatsappCommunityUrl}
                variant="secondary"
                size="md"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp community
              </Button>
              <Button
                href={siteConfig.contacts.bootcampScheduleUrl}
                variant="secondary"
                size="md"
              >
                Bootcamp schedule
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Panel>
        </div>
      </DashboardShell>
    </>
  );
}
