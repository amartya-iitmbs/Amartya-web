import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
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
    <div className="mx-auto w-full max-w-[540px]" style={{ containerType: 'inline-size' }}>
      <div className="relative grid items-center overflow-hidden rounded-[4px] border border-line bg-white" style={{ minHeight: 'calc(66.67cqw + 228px)' }}>
        {!height && (
          <a href={siteConfig.contacts.instagramUrl} target="_blank" rel="noopener noreferrer"
            className="tex-ledger absolute inset-0 flex flex-col items-center justify-center gap-4 bg-paper text-green">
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

const profileLink =
  'inline-flex min-h-12 items-center rounded-full border px-7 text-[15px] font-medium transition-colors duration-300';

export function SocialSection() {
  const contacts = useContacts();
  return (
    <section id="socials" aria-labelledby="socials-title" className="px-[var(--gutter)] py-[clamp(56px,7vw,112px)]">
      <div className="grid items-end gap-x-10 gap-y-7 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <h2 id="socials-title" className="t-display text-[clamp(40px,6vw,96px)]">
            Follow <em className="text-green">Amartya</em>
          </h2>
          <p className="t-body mt-5 max-w-[50ch] text-graphite">
            Find our next guest session, read student analyses and catch up on society news.
          </p>
        </div>
        <nav aria-label="Social media" className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
          <a href={contacts.instagramUrl} target="_blank" rel="noopener noreferrer"
            className={`${profileLink} border-green bg-green text-paper hover:border-ink hover:bg-ink`}>
            Follow on Instagram
          </a>
          <a href={contacts.linkedinUrl} target="_blank" rel="noopener noreferrer"
            className={`${profileLink} border-ink/25 text-ink hover:border-green hover:text-green`}>
            Connect on LinkedIn
          </a>
        </nav>
      </div>

      <div className="mt-[clamp(36px,4.5vw,72px)] grid items-start gap-[clamp(40px,4vw,64px)] lg:grid-cols-12">
        <ul aria-label="Posts to start with" className="border-t border-line lg:col-span-7">
          {highlights.map((post) => (
            <li key={post.url} className="border-b border-line">
              <a href={post.url} target="_blank" rel="noopener noreferrer"
                className="group flex items-center justify-between gap-6 py-[clamp(22px,2.6vw,38px)]">
                <span className="min-w-0">
                  <span className="block font-display text-[clamp(24px,2.5vw,40px)] font-light leading-[1.12] tracking-[-0.03em] text-balance text-ink transition-colors duration-300 group-hover:text-green">
                    {post.title}
                  </span>
                  <span className="mt-2 block text-[15px] text-graphite">{post.kind}</span>
                  <span className="sr-only"> on Instagram (opens in a new tab)</span>
                </span>
                <ArrowUpRight aria-hidden="true" strokeWidth={1.25}
                  className="size-7 shrink-0 text-green transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
            </li>
          ))}
        </ul>
        <div className="min-w-0 lg:col-span-5">
          <InstagramProfile />
        </div>
      </div>
    </section>
  );
}
