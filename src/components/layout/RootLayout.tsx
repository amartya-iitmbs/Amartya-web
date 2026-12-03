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
      if (exists) smoothScrollTo(hash, -20);
      else if (++tries < 40) timer = window.setTimeout(scrollWhenReady, 100);
    };
    scrollWhenReady();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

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
