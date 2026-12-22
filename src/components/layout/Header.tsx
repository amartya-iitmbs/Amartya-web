import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { toggleTheme, useDarkMode } from '@/lib/theme';
import { Link, useLocation } from 'react-router';
import { getNavRoutes } from '@/config/routes';
import { newsletter } from '@/config/newsletter';
import { siteConfig } from '@/config/site';
import { getLenis } from '@/lib/animations';
import { AmartyaLogo } from '@/components/ui/AmartyaLogo';
import { useContacts } from '@/lib/content';

const SECTION_LINKS = [
  { id: 'philosophy', label: 'About' },
  { id: 'domains', label: 'Domains' },
  { id: 'community', label: 'Community' },
  { id: 'socials', label: 'Socials' },
  { id: 'collaborations', label: 'Collaborations' },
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

// Keep both glyphs mounted so a second click can reverse their motion.
function themeIcon(visible: boolean, angle: number) {
  return {
    opacity: visible ? 1 : 0,
    transform: visible ? 'none' : `rotate(${angle}deg) scale(.5)`,
    transition: `opacity 200ms, transform ${visible ? 500 : 200}ms var(--ease-editorial)`,
  };
}

export function Header() {
  const contacts = useContacts();
  const dark = useDarkMode();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const [section, setSection] = useState('');
  const progressRef = useRef<HTMLSpanElement>(null);
  const navRoutes = getNavRoutes();

  // progress hairline + glass bar once the page has scrolled
  useEffect(() => {
    const sections = location.pathname === '/' ? [...document.querySelectorAll('main > section[id]')] : [];
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      const current = sections.findLast((el) => el.getBoundingClientRect().top <= window.innerHeight * 0.32);
      setSection(current?.id ?? '');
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
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => setOpen(false);
    desktop.addEventListener('change', close);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        trigger?.focus({ preventScroll: true });
      }
      if (e.key !== 'Tab') return;
      const controls = menuRef.current?.querySelectorAll<HTMLElement>('a, button');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    menuRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
    };
  }, [open]);

  const island = scrolled && !open;
  const destinations = [
    { path: '/#philosophy', label: 'About', active: section === 'philosophy' || section === 'impact' },
    { path: '/#domains', label: 'Domains', active: section === 'domains' },
    ...navRoutes.filter((route) => route.path !== '/').map(({ path, label }) => ({
      path, label, active: location.pathname.startsWith(path) || section === path.slice(1) || section === path.slice(1) + '-teaser'
        || (path === '/articles' && section === 'newsletter'),
    })),
    { path: '/#socials', label: 'Socials', active: section === 'socials' },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      {/* The masthead lifts into an emerald island as the page scrolls. */}
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-[60] ${
          island ? 'text-white' : 'text-ink'
        }`}
      >
        <div
          className={`pointer-events-auto relative mx-auto grid grid-cols-[auto_1fr_auto] items-center min-[390px]:grid-cols-[1fr_auto_1fr] lg:grid-cols-[auto_1fr_auto] transition-[max-width,margin,padding,border-radius,background-color,box-shadow] duration-500 ease-[var(--ease-editorial)] motion-reduce:transition-none ${
            island
              ? 'mt-2.5 max-w-[min(1080px,calc(100%-20px))] overflow-hidden rounded-full border border-white/12 bg-[rgba(15,61,47,0.94)] py-1 pl-4 pr-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_40px_-22px_rgba(15,61,47,0.7)] backdrop-blur-md backdrop-saturate-150  sm:mt-3 sm:pl-5 sm:pr-2'
              : 'max-w-full px-[var(--gutter)] pt-4'
          }`}
        >
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="group inline-flex min-h-11 min-w-11 cursor-pointer items-center gap-3 justify-self-start text-sm font-medium lg:hidden"
          >
            <MenuGlyph open={open} />
            <span aria-hidden="true" className="hidden sm:inline-flex">
              {open ? 'Close' : 'Menu'}
            </span>
          </button>

          <Link
            to="/"
            aria-label={`${siteConfig.name} — home`}
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 items-center justify-self-center gap-1.5 hover:opacity-80 sm:gap-2"
          >
            <AmartyaLogo mono={island} className="h-6 w-6 sm:h-7 sm:w-7" />
            <span className="font-display text-[15px] leading-none tracking-[0.12em] sm:text-lg">AMARTYA</span>
          </Link>

          <nav className="hidden items-center justify-center gap-[clamp(18px,2vw,36px)] lg:flex" aria-label="Primary">
            {destinations.map(({ path, label, active }) => (
              <Link key={path} to={path}
                aria-current={active ? (location.pathname === '/' ? 'location' : 'page') : undefined}
                className="link-sweep py-2 text-sm font-medium aria-[current]:font-semibold">
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center justify-self-end gap-0.5 sm:gap-2">
            <button
              type="button"
              aria-label="Dark mode"
              aria-pressed={dark}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={(event) => toggleTheme(event.currentTarget)}
              className={`relative grid size-11 cursor-pointer place-items-center rounded-full transition-colors ${island ? 'hover:bg-white/15' : 'hover:bg-paper-3'}`}
            >
              <Moon aria-hidden="true" size={18} strokeWidth={1.7} className="pointer-events-none absolute" style={themeIcon(!dark, -90)} />
              <Sun aria-hidden="true" size={19} strokeWidth={1.7} className="pointer-events-none absolute" style={themeIcon(dark, 90)} />
            </button>
            <Link
              to="/#join"
              onClick={() => setOpen(false)}
              aria-current={section === 'join' ? 'location' : undefined}
              className={`inline-flex min-h-10 items-center rounded-full border px-3 min-[390px]:px-4 text-sm font-medium transition-colors duration-300 ${island
                ? 'border-white/60 hover:bg-white hover:text-green-deep aria-[current]:bg-white aria-[current]:text-green-deep'
                : 'border-green text-green hover:bg-green hover:text-paper'}`}
            >
              <span className="roll">
                <span>Join<span className="hidden lg:inline"> the Society</span></span>
                <span aria-hidden="true">Join<span className="hidden lg:inline"> the Society</span></span>
              </span>
            </Link>
          </div>

          {/* reading progress */}
          <span
            aria-hidden="true"
            className={`absolute bottom-0 left-6 right-6 h-px origin-left bg-green-glow transition-opacity duration-500 ${island ? 'opacity-100' : 'opacity-0'}`}
            ref={progressRef}
          />
        </div>
      </header>

      {/* Menu panel */}
      <div
        id="site-menu"
        data-lenis-prevent
        ref={menuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
        inert={!open}
        className="fixed inset-0 z-[58] overflow-y-auto bg-paper text-ink transition-[clip-path] duration-[900ms] ease-[var(--ease-in-out-expo)]"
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
                  <Link
                    key={s.id}
                    to={`/#${s.id}`}
                    aria-current={section === s.id ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                    className="link-sweep py-2 text-[15px] text-graphite aria-[current]:underline hover:text-ink"
                  >
                    {s.label}
                  </Link>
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
                <a className="link-sweep text-graphite hover:text-ink [overflow-wrap:anywhere]" href={`mailto:${contacts.email}`}>
                  {contacts.email}
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={contacts.instagramUrl} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={contacts.linkedinUrl} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
              </li>
              <li>
                <a className="link-sweep text-graphite hover:text-ink" href={newsletter.publication} target="_blank" rel="noopener noreferrer">
                  Substack
                </a>
              </li>
            </ul>
            <Link
              to="/#join"
              onClick={() => setOpen(false)}
              className="inline-flex w-fit items-center rounded-full bg-ink px-6 py-3 text-[13px] font-medium text-paper transition-colors duration-500 hover:bg-green cursor-pointer"
            >
              <span className="roll">
                <span>Become a member</span>
                <span aria-hidden="true">Become a member</span>
              </span>
            </Link>
          </aside>
        </div>
        <button type="button" className="mx-auto block min-h-11 text-sm underline"
          onClick={() => { setOpen(false); triggerRef.current?.focus(); }}>Close navigation</button>
      </div>
    </>
  );
}
