import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
import { initSmoothScroll, initScrollReveal, getLenis, smoothScrollTo } from '@/lib/animations';

export function RootLayout() {
  const location = useLocation();

  useEffect(() => initSmoothScroll(), []);

  useEffect(() => {
    getLenis()?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    return initScrollReveal();
  }, [location.pathname]);

  // Run after the route and any fonts have settled. Hash changes, including
  // activating the same link twice, should move keyboard focus as well.
  useEffect(() => {
    const { hash, pathname, search } = location;
    if (search && !hash) return;
    const id = hash ? hash.slice(1) : 'main-content';
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(id)) return;
    let cancelled = false;
    const visit = () => {
      if (cancelled) return;
      const target = document.getElementById(id);
      if (!target) return;
      if (hash || location.key !== 'default') {
        if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
      if (hash) {
        getLenis()?.resize();
        smoothScrollTo('#' + id);
      } else if (pathname === '/') {
        smoothScrollTo(0);
      }
    };
    // Let responsive sections measure their content before reading the target.
    void Promise.resolve(document.fonts?.ready).then(() => {
      if (!cancelled) requestAnimationFrame(() => requestAnimationFrame(visit));
    });
    return () => { cancelled = true; };
  }, [location]);

  return (
    <div className="tex-grain relative flex min-h-screen flex-col bg-white text-ink">
      <Header />
      <main id="main-content" tabIndex={-1} className="relative z-[1] flex-1 focus:outline-none">
        <Outlet />
      </main>
      <div className="relative z-[1]">
        <Footer />
      </div>
    </div>
  );
}
