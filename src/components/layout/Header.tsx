import { useRef, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Menu, X, ChevronDown, LayoutDashboard, ArrowRight } from 'lucide-react';
import { Container } from './Container';
import { getNavRoutes } from '@/config/routes';
import { contactOptions } from '@/content/contact';

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const location = useLocation();
  const navRoutes = getNavRoutes();
  const contactRef = useRef<HTMLDivElement>(null);
  const contactActive = location.pathname.startsWith('/contact');

  useEffect(() => {
    if (!contactOpen) return;
    function handleClick(e: MouseEvent) {
      if (contactRef.current && !contactRef.current.contains(e.target as Node)) {
        setContactOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setContactOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [contactOpen]);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
    setContactOpen(false);
  };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand focus:text-on-brand focus:font-semibold focus:rounded-md focus:shadow-md focus:outline-2 focus:outline-focus"
      >
        Skip to content
      </a>

      <header
        className="sticky top-0 z-40 w-full border-b border-subtle backdrop-blur-sm"
        style={{ background: 'rgba(255,255,255,0.97)' }}
      >
        <Container className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-3 no-underline text-default focus-visible:ring-2 focus-visible:ring-focus rounded-md py-1 shrink-0"
            aria-label="Amartya Finance Society - Home"
            onClick={handleNavClick}
          >
            <img
              src="/favicon.svg"
              alt="Amartya Finance Society"
              width="36"
              height="36"
              className="w-9 h-9 rounded-lg shrink-0 object-contain shadow-xs border border-subtle/50 bg-white"
            />
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl tracking-tight leading-none text-default whitespace-nowrap">
                Amartya
              </span>
              <span className="text-[10px] text-muted tracking-wide leading-tight whitespace-nowrap">
                Finance Society · IITM BS
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden md:flex items-center gap-6 lg:gap-8 h-full shrink-0"
            aria-label="Main Navigation"
          >
            {navRoutes.map((route) => {
              const isActive =
                route.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(route.path);
              return (
                <Link
                  key={route.id}
                  to={route.path}
                  className="text-sm font-medium transition-colors no-underline h-full flex items-center whitespace-nowrap"
                  style={{
                    color: isActive ? 'var(--c-ink)' : 'var(--c-ink-mid)',
                    fontWeight: isActive ? 600 : 500,
                    borderBottom: isActive
                      ? '2px solid var(--c-orange)'
                      : '2px solid transparent',
                  }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {route.label}
                </Link>
              );
            })}

            {/* Contact dropdown */}
            <div className="relative h-full flex items-center" ref={contactRef}>
              <button
                type="button"
                onClick={() => setContactOpen((v) => !v)}
                className="flex cursor-pointer items-center gap-1 text-sm font-medium transition-colors h-full"
                style={{
                  color: contactActive ? 'var(--c-ink)' : 'var(--c-ink-mid)',
                  fontWeight: contactActive ? 600 : 500,
                  borderBottom: contactActive
                    ? '2px solid var(--c-orange)'
                    : '2px solid transparent',
                }}
                aria-expanded={contactOpen}
                aria-haspopup="true"
              >
                Contact
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    contactOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {contactOpen && (
                <div className="absolute top-[calc(100%+0.25rem)] right-0 w-[17rem] rounded-2xl border border-hairline bg-paper shadow-[0_18px_40px_-12px_rgb(11_46_51_/_0.18)] overflow-hidden z-50">
                  {contactOptions.map(({ label, blurb, path, icon: Icon }) => (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setContactOpen(false)}
                      className="flex items-start gap-3.5 px-4 py-3.5 no-underline transition-colors hover:bg-mist"
                    >
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-teal-700">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-semibold text-default">
                          {label}
                        </span>
                        <span className="block text-[12px] text-muted leading-snug">
                          {blurb}
                        </span>
                      </span>
                    </Link>
                  ))}
                  <Link
                    to="/contact"
                    onClick={() => setContactOpen(false)}
                    className="flex items-center justify-between border-t border-hairline px-4 py-3 text-[13px] font-medium text-link no-underline transition-colors hover:bg-mist"
                  >
                    All contact options
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </nav>

          {/* Right side: Dashboard button + mobile toggle */}
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-paper px-3.5 py-2 text-[13px] font-medium text-default shadow-xs transition-all no-underline hover:border-teal-500/50 hover:shadow-[0_6px_16px_-6px_rgb(11_46_51_/_0.14)]"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              Dashboard
            </Link>

            <button
              type="button"
              className="flex md:hidden items-center justify-center p-2 rounded-md text-default hover:text-brand min-w-[44px] min-h-[44px] transition-colors focus-visible:ring-2 focus-visible:ring-focus"
              aria-controls="mobile-navigation"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close main menu' : 'Open main menu'}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </Container>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            className="md:hidden border-t border-subtle px-4 py-3 shadow-lg"
            style={{ background: 'rgba(255,255,255,0.98)' }}
            aria-label="Mobile Navigation"
          >
            <div className="space-y-1">
              {navRoutes.map((route) => {
                const isActive =
                  route.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(route.path);
                return (
                  <Link
                    key={route.id}
                    to={route.path}
                    className="block py-2.5 text-base font-medium min-h-[44px] flex items-center no-underline transition-colors border-l-2 pl-3"
                    style={{
                      color: isActive ? 'var(--c-orange)' : 'var(--c-ink-mid)',
                      fontWeight: isActive ? 600 : 500,
                      borderLeftColor: isActive ? 'var(--c-orange)' : 'transparent',
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={handleNavClick}
                  >
                    {route.label}
                  </Link>
                );
              })}

              {/* Contact sub-items in mobile */}
              <div className="pt-1 pb-1">
                <span className="block pl-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Contact
                </span>
                {contactOptions.map(({ label, path, icon: Icon }) => (
                  <Link
                    key={path}
                    to={path}
                    className="flex items-center gap-3 py-2.5 pl-3 text-[15px] font-medium min-h-[44px] no-underline border-l-2 border-transparent transition-colors"
                    style={{ color: 'var(--c-ink-mid)' }}
                    onClick={handleNavClick}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </div>

              <Link
                to="/dashboard"
                className="flex items-center gap-2 py-2.5 pl-3 text-[15px] font-semibold min-h-[44px] no-underline border-l-2 border-teal-500 transition-colors"
                style={{ color: 'var(--c-teal)' }}
                onClick={handleNavClick}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                Dashboard
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
