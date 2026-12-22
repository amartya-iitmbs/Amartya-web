import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { newsletter } from '@/config/newsletter';
import { siteConfig } from '@/config/site';
import { getNavRoutes } from '@/config/routes';
import { smoothScrollTo } from '@/lib/animations';
import { AmartyaLogo } from '@/components/ui/AmartyaLogo';
import { useContacts } from '@/lib/content';

const linkCls = 'link-sweep text-[15px] text-ink transition-colors duration-300 hover:text-green';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div data-reveal>
      <h2 className="text-[13px] text-mute">{title}</h2>
      <ul className="mt-4 space-y-4 sm:space-y-3" role="list">
        {children}
      </ul>
    </div>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls}>
      {children}
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  );
}

export function Footer() {
  const contacts = useContacts();
  const year = new Date().getFullYear();
  const navRoutes = getNavRoutes();

  return (
    <footer id="contact" className="tex-grain relative overflow-hidden border-t border-line px-[var(--gutter)] pt-[clamp(64px,8vw,112px)]">
      <div className="relative z-10 mx-auto max-w-[1200px]">
        <div className="grid gap-12 lg:grid-cols-12" data-reveal-group>
          <div className="lg:col-span-5" data-reveal>
            <AmartyaLogo className="h-10 w-10" />
            <p className="mt-6 max-w-[22rem] font-display text-[clamp(24px,2.4vw,32px)] font-light leading-[1.2] tracking-[-0.02em] text-ink">
              Learning finance together, across the IIT Madras BS Degree.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:col-span-7">
            <Column title="Navigate">
              {navRoutes.map((r) => (
                <li key={r.id}>
                  <Link to={r.path} className={linkCls}>
                    {r.label}
                  </Link>
                </li>
              ))}
              <li><Link to="/#philosophy" className={linkCls}>About</Link></li>
              <li><Link to="/#domains" className={linkCls}>Domains</Link></li>
              <li><Link to="/#socials" className={linkCls}>Socials</Link></li>
              <li><ExternalLink href={siteConfig.membershipUrl}>Join the society</ExternalLink></li>
            </Column>

            <Column title="Connect">
              <li>
                <a href={`mailto:${contacts.email}`} className={`${linkCls} [overflow-wrap:anywhere]`}>
                  General enquiries
                </a>
              </li>
              <li>
                <ExternalLink href={contacts.instagramUrl}>Instagram</ExternalLink>
              </li>
              <li>
                <ExternalLink href={contacts.linkedinUrl}>LinkedIn</ExternalLink>
              </li>
              <li>
                <ExternalLink href={newsletter.publication}>Substack</ExternalLink>
              </li>
            </Column>

            <Column title="Society">
              <li className="text-[15px] text-graphite">Official finance society, IIT Madras BS</li>
              <li id="programme">
                <ExternalLink href={contacts.iitmBsProgramUrl}>IITM BS programme</ExternalLink>
              </li>
              <li>
                <a href={`mailto:${contacts.societyEmail}`} className={linkCls}>
                  Collaborate
                </a>
              </li>
            </Column>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-[13px] text-mute">
          <p>© {year} {siteConfig.name}</p>
          <button
            type="button"
            onClick={() => smoothScrollTo(0)}
            className="link-sweep cursor-pointer text-mute hover:text-ink"
          >
            Back to top
          </button>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="t-display pointer-events-none -mb-[0.2em] select-none text-center text-[12vw] leading-[0.8] text-ink/[0.06]"
      >
        AMARTYA
      </p>
    </footer>
  );
}
