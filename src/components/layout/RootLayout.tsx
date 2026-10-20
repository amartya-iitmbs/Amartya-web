import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
import { RadialBackground } from '@/components/ui/RadialBackground';
import {
  initSmoothScroll,
  initScrollReveal,
  getLenis,
  smoothScrollTo,
} from '@/lib/animations';

export function RootLayout() {
  const location = useLocation();

  // Smooth scrolling lives for the life of the app, not per route.
  useEffect(() => initSmoothScroll(), []);

  useEffect(() => {
    getLenis()?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);

    // Called directly, not inside requestAnimationFrame: pages are lazy-loaded,
    // so the reveal system watches for their content itself (MutationObserver)
    // rather than depending on a frame callback having run first.
    return initScrollReveal();
  }, [location.pathname]);

  // Anchor links such as /#join: the target may not exist yet (lazy pages), so
  // wait briefly for it before scrolling.
  const { pathname, hash } = location;
  useEffect(() => {
    if (!hash || hash.length < 2) return;

    let tries = 0;
    let timer = 0;
    const scrollWhenReady = () => {
      let exists: boolean;
      try {
        exists = document.querySelector(hash) !== null;
      } catch {
        return;
      }
      if (exists) {
        smoothScrollTo(hash);
      } else if (++tries < 30) {
        timer = window.setTimeout(scrollWhenReady, 100);
      }
    };
    scrollWhenReady();

    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return (
    <div className="relative min-h-screen flex flex-col text-default selection:bg-mint-100">
      <RadialBackground />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
