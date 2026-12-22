import { useEffect, useRef, useState } from 'react';
import { TextCta } from '@/components/fx/primitives';
import { AmartyaLogo } from '@/components/ui/AmartyaLogo';
import { siteConfig } from '@/config/site';
import { highlights } from '@/content/community';
import { useContacts } from '@/lib/content';

const embed = new URL('embed/', siteConfig.contacts.instagramUrl);

function InstagramProfile() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    // A blocked iframe can still emit "load". Instagram sends MEASURE after
    // it lays out the profile, and again when its available width changes.
    const measure = (event: MessageEvent) => {
      if (event.origin !== embed.origin || event.source !== iframe.contentWindow) return;
      try {
        const message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        const next = message?.details?.height;
        if (message?.type === 'MEASURE' && Number.isFinite(next) && next >= 200 && next <= 1000) {
          setHeight(Math.ceil(next));
        }
      } catch {
        // Ignore unrelated messages. The normal profile link stays available.
      }
    };
    window.addEventListener('message', measure);
    // Install the listener before the frame can send its first measurement.
    if (!iframe.hasAttribute('src')) iframe.src = embed.href;
    return () => window.removeEventListener('message', measure);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[540px] md:row-span-2" style={{ containerType: 'inline-size' }}>
      <div className="relative grid items-center" style={{ minHeight: 'calc(66.67cqw + 228px)' }}>
        {!height && (
          <a href={siteConfig.contacts.instagramUrl} target="_blank" rel="noopener noreferrer"
            className="tex-ledger absolute inset-0 flex flex-col items-center justify-center gap-4 border border-line text-green">
            <AmartyaLogo className="h-10 w-10" />
            <span className="font-display text-2xl">{siteConfig.contacts.instagramHandle}</span>
            <span className="link-under text-sm">View profile on Instagram ↗</span>
          </a>
        )}
        <iframe
          ref={frame}
          title="Amartya Finance Society on Instagram"
          referrerPolicy="no-referrer"
          loading="lazy"
          width="540"
          height={height || 400}
          inert={!height}
          className={`block w-full border-0 [color-scheme:light] ${height ? '' : 'pointer-events-none opacity-0'}`}
        />
      </div>
    </div>
  );
}

export function SocialSection() {
  const contacts = useContacts();
  return (
    <section id="socials" aria-labelledby="socials-title"
      className="grid items-center gap-8 px-[var(--gutter)] py-[clamp(56px,7vw,104px)] md:grid-cols-2 md:gap-x-10">
      <div className="min-w-0 md:self-end">
        <p className="t-label mb-4 text-green">Socials</p>
        <h2 id="socials-title" className="t-display text-[clamp(40px,6vw,96px)]">
          Follow <em className="text-green">Amartya</em>
        </h2>
        <p className="t-body mt-5 max-w-[50ch] text-graphite">
          Find our next guest session, read student analyses and catch up on society news.
        </p>
        <nav aria-label="Social media" className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-2 text-green">
          <TextCta to={contacts.instagramUrl} className="min-h-11">Instagram</TextCta>
          <TextCta to={contacts.linkedinUrl} className="min-h-11">LinkedIn</TextCta>
        </nav>
      </div>
      <InstagramProfile />
      <div className="min-w-0 md:self-start">
        <h3 className="t-label mb-4 text-mute">Selected posts</h3>
        <ul>
          {highlights.map((item) => (
            <li key={item.url} className="border-t border-line last:border-b">
              <a href={item.url} target="_blank" rel="noopener noreferrer"
                className="group flex items-center justify-between gap-6 py-4 hover:text-green">
                <span>
                  <span className="t-label mb-2 block text-mute">{item.kind}</span>
                  <span className="font-display text-[clamp(20px,2vw,32px)] font-light leading-tight">{item.title}</span>
                  <span className="sr-only"> on Instagram (opens in a new tab)</span>
                </span>
                <span aria-hidden="true" className="text-xl text-green transition-transform group-hover:translate-x-1">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
