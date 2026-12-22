import { TextCta } from '@/components/fx/primitives';
import { collaboration } from '@/content/community';
import { useCatalog } from '@/lib/useCatalog';
import { useContacts } from '@/lib/content';
import { formatDate, getEventStatus } from '@/lib/dates';

export function CollaborationsSection() {
  const contacts = useContacts();
  const past = useCatalog().events.filter((event) => event.collaborators?.length && getEventStatus(event) === 'past');
  return (
    <section id="collaborations" aria-labelledby="collaborations-heading"
      className="grid items-start gap-9 border-t border-line bg-paper-2 px-[var(--gutter)] py-[clamp(56px,7vw,104px)] lg:grid-cols-12">
      <div className="lg:col-span-6">
        <h2 id="collaborations-heading" className="t-display text-[clamp(38px,5vw,86px)]">Collaborations</h2>
        <p className="t-body mt-6 max-w-[46ch] text-graphite">{collaboration.invitation}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4 text-green">
          <TextCta to={`mailto:${contacts.societyEmail}`}>Email a proposal</TextCta>
          <TextCta to={collaboration.proposals}>Call for ideas on Instagram</TextCta>
        </div>
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        {past.map((event) => (
          <div key={event.slug} className="mb-4 border-t border-line pt-5">
            <h3 className="t-display text-[clamp(30px,3vw,48px)]">{event.collaborators?.join(' & ')}</h3>
            <p className="mt-3 mb-5 text-[15px] text-graphite">We worked together{event.startDate && ' on ' + formatDate(event.startDate)}.</p>
            <TextCta to={'/events/' + event.slug}>{event.title}</TextCta>
          </div>
        ))}
      </div>
    </section>
  );
}
