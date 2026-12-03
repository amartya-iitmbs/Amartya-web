import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { getNavRoutes } from '@/config/routes';
import { siteConfig } from '@/config/site';
import { getLenis, smoothScrollTo } from '@/lib/animations';
import { AmartyaLogo } from '@/components/ui/AmartyaLogo';

const SECTION_LINKS = [
  { id: 'philosophy', label: 'Philosophy' },
  { id: 'domains', label: 'Domains' },
  { id: 'events', label: 'Events' },
  { id: 'community', label: 'Community' },
]

export function Header() {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const navRoutes = getNavRoutes();

  // progress hairline + hide-on-scroll-down for the top bar
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
      setHidden(y > 240 && y > lastY + 2);
      if (y < lastY - 2) setHidden(false);
      lastY = y;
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

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      {/* progress hairline */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[61] h-px">
        <div className="h-full origin-left bg-green" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {/* Top bar — difference blend so it reads over paper and ink alike */}
      <header
        className={`fixed inset-x-0 top-0 z-[60] text-white mix-blend-difference transition-transform duration-700 ease-[var(--ease-editorial)] ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center px-[var(--gutter)] pt-4 sm:pt-5">
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            className={`${label} group justify-self-start inline-flex min-h-[40px] items-center gap-3 cursor-pointer`}
          >
            <span className="roll">
              <span>{open ? 'Close' : 'Menu'}</span>
              <span aria-hidden="true">{open ? 'Close' : 'Menu'}</span>
            </span>
            <span aria-hidden="true" className="relative hidden h-px w-6 bg-current transition-all duration-500 group-hover:w-9 sm:inline-block">
              <span className="absolute -right-px -top-[3px] h-[7px] w-[7px] rotate-45 border-r border-t border-current" />
            </span>
          </button>

          <Link
            to="/"
            aria-label={`${siteConfig.name} — home`}
            className="justify-self-center inline-flex min-h-[40px] items-center gap-2.5 transition-opacity duration-300 hover:opacity-70"
          >
            <AmartyaLogo mono className="h-7 w-7 -translate-y-px" />
            <span className="hidden font-display text-[18px] font-normal leading-none tracking-[0.14em] min-[400px]:inline sm:text-[21px] sm:tracking-[0.16em]">
              AMARTYA
            </span>
          </Link>

          <button
            type="button"
            onClick={() => goSection('join')}
            className={`${label} justify-self-end inline-flex min-h-[40px] items-center cursor-pointer`}
          >
            <span className="roll">
              <span>[ Join ]</span>
              <span aria-hidden="true">[ Join ]</span>
            </span>
          </button>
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
        <div className="mx-auto grid min-h-full max-w-[1200px] gap-12 px-[var(--gutter)] pb-10 pt-28 md:grid-cols-[1.3fr_1fr] md:items-center md:pt-24">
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
                <a className="link-sweep text-graphite hover:text-ink" href={`mailto:${siteConfig.contacts.email}`}>
                  {siteConfig.contacts.email}
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={siteConfig.contacts.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={siteConfig.contacts.whatsappCommunityUrl} target="_blank" rel="noopener noreferrer">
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
