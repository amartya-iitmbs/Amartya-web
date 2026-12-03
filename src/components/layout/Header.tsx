import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { getNavRoutes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { getLenis, smoothScrollTo } from '@/lib/animations';
import { AmartyaLogo } from '@/components/ui/AmartyaLogo';
import { useContacts } from '@/lib/content';

const SECTION_LINKS = [
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'domains', label: 'Domains' },
  { id: 'events', label: 'Events' },
  { id: 'community', label: 'Community' },
]

/** Three rising bars (a nod to the logo's candles) that fold into a cross. */
function MenuGlyph({ open }: { open: boolean }) {
  const bar =
    'absolute left-0 h-[1.5px] rounded-full bg-current transition-[transform,width,opacity,top] duration-500 ease-[var(--ease-editorial)] motion-reduce:transition-none';
  return (
    <span aria-hidden="true" className="relative block h-[14px] w-[20px]">
      <span className={`${bar} ${open ? 'top-[6px] w-[20px] rotate-45' : 'top-0 w-[20px] group-hover:w-[20px]'}`} />
      <span className={`${bar} top-[6px] ${open ? 'w-0 opacity-0' : 'w-[13px] group-hover:w-[20px]'}`} />
      <span className={`${bar} ${open ? 'top-[6px] w-[20px] -rotate-45' : 'top-[12px] w-[16px] group-hover:w-[20px]'}`} />
    </span>
  );
}

export function Header() {
  const contacts = useContacts();
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const navRoutes = getNavRoutes();

  // progress hairline + glass bar once the page has scrolled
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
      setScrolled(y > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  // lock scroll + escape while the menu is open
  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    const trigger = triggerRef.current;
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    menuRef.current?.querySelector<HTMLElement>('a,button')?.focus();
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      trigger?.focus();
    };
  }, [open]);


  const goSection = (id: string) => {
    setOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    window.setTimeout(() => smoothScrollTo(`#${id}`, -20), 60);
  };

  const label = 'text-[clamp(14px,0.9vw,17px)] font-medium';
  const island = scrolled && !open;
  // On the home page the wordmark would sit on the hero dial, so it waits until the page scrolls
  const showBrand = location.pathname !== '/' || scrolled || open;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* Navbar — floats over the hero (difference blend); once the page scrolls
          it lifts into a deep-green glass "island" pill with white type and a
          mint reading-progress line along its lower edge. */}
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-[60] text-white ${
          island ? '' : 'mix-blend-difference'
        }`}
      >
        <div
          className={`pointer-events-auto relative mx-auto grid grid-cols-[1fr_auto_1fr] items-center transition-[max-width,margin,padding,border-radius,background-color,box-shadow] duration-500 ease-[var(--ease-editorial)] motion-reduce:transition-none ${
            island
              ? 'mt-2.5 max-w-[min(1080px,calc(100%-20px))] overflow-hidden rounded-full border border-white/12 bg-[rgba(15,61,47,0.94)] py-1 pl-4 pr-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_-22px_rgba(15,61,47,0.7)] backdrop-blur-md backdrop-saturate-150 supports-[backdrop-filter]:bg-[rgba(15,61,47,0.8)] sm:mt-3 sm:pl-5 sm:pr-2'
              : 'max-w-full px-[var(--gutter)] pt-4 sm:pt-5'
          }`}
        >
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className={`${label} group justify-self-start inline-flex min-h-[40px] items-center gap-3 cursor-pointer`}
          >
            <MenuGlyph open={open} />
            <span aria-hidden="true" className="roll hidden sm:inline-flex">
              <span>{open ? 'Close' : 'Menu'}</span>
              <span>{open ? 'Close' : 'Menu'}</span>
            </span>
          </button>

          <Link
            to="/"
            aria-label={`${siteConfig.name} — home`}
            className={`justify-self-center inline-flex min-h-[40px] items-center gap-2 transition-[opacity,visibility] duration-500 hover:opacity-70 sm:gap-2.5 ${
              showBrand ? 'visible opacity-100' : 'invisible opacity-0'
            }`}
          >
            <AmartyaLogo mono className="h-6 w-6 -translate-y-px sm:h-7 sm:w-7" />
            <span
              className={`font-display font-normal leading-none tracking-[0.12em] transition-[font-size] duration-500 sm:tracking-[0.16em] ${
                island ? 'text-[15px] min-[400px]:text-[16px] sm:text-[18px]' : 'text-[15px] min-[400px]:text-[17px] sm:text-[21px]'
              }`}
            >
              AMARTYA
            </span>
          </Link>

          <button
            type="button"
            onClick={() => goSection('join')}
            className={`${label} justify-self-end inline-flex min-h-[36px] items-center rounded-full border px-4 cursor-pointer transition-colors duration-300 ${
              island
                ? 'border-white/35 hover:border-white hover:bg-white hover:text-green-deep'
                : 'border-current'
            }`}
          >
            <span className="roll">
              <span>Join</span>
              <span aria-hidden="true">Join</span>
            </span>
          </button>

          {/* reading progress */}
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-6 right-6 h-px origin-left bg-green-glow transition-opacity duration-500 ${island ? 'opacity-100' : 'opacity-0'}`}
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>
      </header>

      {/* Menu panel */}
      <div
        id="site-menu"
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className="fixed inset-0 z-[58] overflow-y-auto bg-white text-ink transition-[clip-path] duration-[900ms] ease-[var(--ease-in-out-expo)]"
        style={{ clipPath: open ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)' }}
      >
        <div className="mx-auto grid min-h-full max-w-[1200px] gap-8 px-[var(--gutter)] pb-8 pt-20 md:grid-cols-[1.3fr_1fr] md:items-center md:gap-12 md:pb-10 md:pt-24">
          <nav aria-label="Main">
            <ul className="space-y-1">
              {navRoutes.map((r, i) => {
                const active = r.path === '/' ? location.pathname === '/' : location.pathname.startsWith(r.path);
                return (
                  <li key={r.id} className="overflow-hidden">
                    <Link
                      to={r.path}
                      onClick={() => setOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className="group flex items-center gap-4 py-1"
                      style={{
                        transform: open ? 'translateY(0)' : 'translateY(105%)',
                        transition: `transform 0.9s var(--ease-editorial) ${0.2 + i * 0.05}s`,
                      }}
                    >
                      <span
                        className={`t-display text-[clamp(36px,5vw,64px)] transition-colors duration-500 ${
                          active ? 'text-green' : 'text-ink group-hover:text-green'
                        }`}
                      >
                        {r.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-px w-0 bg-green transition-[width] duration-500 ease-[var(--ease-editorial)] group-hover:w-10"
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-10 border-t border-line pt-6">
              <p className="text-[13px] text-mute">On the home page</p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {SECTION_LINKS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goSection(s.id)}
                    className="link-sweep cursor-pointer text-[15px] text-graphite hover:text-ink"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </nav>

          <aside className="flex flex-col gap-6 border-t border-line pt-8 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <AmartyaLogo className="h-10 w-10" />
            <p className="max-w-xs font-display text-[22px] font-light leading-[1.3] tracking-[-0.01em] text-ink">
              The finance society of the IIT Madras BS Degree.
            </p>
            <ul className="space-y-2 text-[15px]">
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={`mailto:${contacts.email}`}>
                  {contacts.email}
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={contacts.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={contacts.whatsappCommunityUrl} target="_blank" rel="noopener noreferrer">
                  WhatsApp community
                </a>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => goSection('join')}
              className="inline-flex w-fit items-center rounded-full bg-ink px-6 py-3 text-[13px] font-medium text-white transition-colors duration-500 hover:bg-green cursor-pointer"
            >
              <span className="roll">
                <span>Become a member</span>
                <span aria-hidden="true">Become a member</span>
              </span>
            </button>
          </aside>
        </div>
      </div>
    </>
  );
}
