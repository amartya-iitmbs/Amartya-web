import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let pluginRegistered = false;
function ensureScrollTrigger(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!pluginRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    pluginRegistered = true;
  }
  return true;
}

let lenisInstance: Lenis | null = null;

/** Expose the Lenis instance so components can scroll to anchors through it. */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/** Check whether reduced motion is active or we are inside a headless/test env without matchMedia. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Smooth scrolling (Lenis) synchronized with GSAP ScrollTrigger.
 * Gives the site weighted, cinematic scroll inertia across all Three Worlds.
 * Disabled cleanly under prefers-reduced-motion.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {};

  if (prefersReducedMotion()) {
    return () => {};
  }

  const hasST = ensureScrollTrigger();
  lenisInstance?.destroy();

  lenisInstance = new Lenis({
    lerp: 0.075,
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.4,
    syncTouch: false,
  });

  const onLenisScroll = () => {
    if (hasST) ScrollTrigger.update();
  };
  lenisInstance.on('scroll', onLenisScroll);

  const updateTicker = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };

  gsap.ticker.add(updateTicker);
  gsap.ticker.lagSmoothing(0);

  let refreshTimer = 0;
  if (hasST) {
    refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 160);
  }

  return () => {
    if (refreshTimer) window.clearTimeout(refreshTimer);
    gsap.ticker.remove(updateTicker);
    lenisInstance?.off('scroll', onLenisScroll);
    lenisInstance?.destroy();
    lenisInstance = null;
  };
}

/** Scroll to an element or offset, routed through Lenis when active. */
export function smoothScrollTo(target: string | number, offset = -76) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.35 });
    return;
  }
  const top = typeof target === 'number'
    ? target
    : document.getElementById(target.slice(1))?.getBoundingClientRect().top;
  if (top === undefined) return;
  window.scrollTo({
    top: typeof target === 'number' ? top : top + window.scrollY + offset,
    behavior: prefersReducedMotion() ? 'instant' : 'smooth',
  });
}

const STAGGER_STEP = 0.085;

/**
 * Staggered scroll reveal system for `[data-reveal]`, `[data-reveal-group]`,
 * and `[data-image-reveal]`. Works across all routes including lazy-loaded pages.
 */
export function initScrollReveal(): () => void {
  if (typeof window === 'undefined') return () => {};

  const reduced =
    prefersReducedMotion() || typeof IntersectionObserver === 'undefined';

  const revealSelectors = '[data-reveal], [data-image-reveal]';

  const indexGroups = () => {
    document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const children = Array.from(
        group.querySelectorAll<HTMLElement>(revealSelectors)
      ).filter((child) => child.closest('[data-reveal-group]') === group);
      children.forEach((child, i) => {
        if (!child.dataset.revealDelay) {
          child.dataset.revealIndex = String(i);
        }
      });
    });
  };

  if (reduced) {
    const showAll = () =>
      document
        .querySelectorAll<HTMLElement>(`${revealSelectors}:not(.is-revealed)`)
        .forEach((el) => el.classList.add('is-revealed'));
    showAll();
    const mo = new MutationObserver(showAll);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        const el = entry.target as HTMLElement;

        if (!entry.isIntersecting) {
          if (entry.boundingClientRect.top < 0) {
            el.style.transition = 'none';
            el.classList.add('is-revealed');
            obs.unobserve(el);
          }
          return;
        }

        const explicit = el.dataset.revealDelay;
        const indexed = el.dataset.revealIndex;
        const delay = explicit
          ? parseFloat(explicit)
          : indexed
            ? Number(indexed) * STAGGER_STEP
            : 0;

        if (delay > 0) el.style.transitionDelay = `${delay}s`;
        el.classList.add('is-revealed');

        window.setTimeout(
          () => {
            el.style.willChange = 'auto';
          },
          (delay + 1.1) * 1000
        );

        obs.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
  );

  document.documentElement.classList.add('reveal-ready');

  const register = () => {
    indexGroups();
    document
      .querySelectorAll<HTMLElement>(`${revealSelectors}:not(.is-revealed)`)
      .forEach((el) => {
        if (el.dataset.revealBound) return;
        el.dataset.revealBound = '1';
        observer.observe(el);
      });
  };

  register();

  const failsafe = window.setInterval(() => {
    document
      .querySelectorAll<HTMLElement>(`${revealSelectors}:not(.is-revealed)`)
      .forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.15) {
          el.classList.add('is-revealed');
        }
      });
  }, 1000);

  const mutation = new MutationObserver(() => register());
  mutation.observe(document.body, { childList: true, subtree: true });

  return () => {
    window.clearInterval(failsafe);
    mutation.disconnect();
    observer.disconnect();
  };
}

/**
 * GSAP ScrollTrigger helper for parallax depth, masked headline lines,
 * and scrubbed world-progress listeners inside a React container ref.
 */
export function createScrollScope(
  root: HTMLElement,
  setup: (ctx: { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger }) => void
): () => void {
  if (!ensureScrollTrigger() || prefersReducedMotion()) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    setup({ gsap, ScrollTrigger });
  }, root);

  return () => {
    ctx.revert();
  };
}

export { gsap, ScrollTrigger };
