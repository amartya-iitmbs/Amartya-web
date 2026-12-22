import { TextCta } from '@/components/fx/primitives';
import type { AmartyaEvent } from '@/content/events';
import { siteConfig } from '@/config/site';
import { calendarLink, registrationOpen } from '@/lib/dates';

export function EventActions({ event, detail = false }: { event: AmartyaEvent; detail?: boolean }) {
  const path = '/events/' + event.slug;
  const calendar = detail && calendarLink(event, siteConfig.url + path);
  const links = detail ? event.links : event.links.slice(0, 1);
  if (detail && !calendar && !event.registrationUrl && !links.length) return null;
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-5 text-green">
      {!detail && (
        <TextCta to={path}>View details <span className="sr-only">for {event.title}</span></TextCta>
      )}
      {event.registrationUrl && (registrationOpen(event) ? (
        <TextCta to={event.registrationUrl} external>
          Register <span className="sr-only">for {event.title} (opens in new tab)</span>
        </TextCta>
      ) : <span className="text-sm text-graphite">Registration closed</span>)}
      {calendar && <TextCta external to={calendar}>Add to calendar</TextCta>}
      {links.map((link) => (
        <TextCta key={link.url} to={link.url} external>
          {link.label} <span className="sr-only">(opens in new tab)</span>
        </TextCta>
      ))}
    </div>
  );
}
