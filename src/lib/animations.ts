import Lenis from 'lenis';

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

// Let Lenis use the browser's frame clock, shared with the canvas and DOM.
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};

  lenisInstance?.destroy();
  const lenis = new Lenis({
    autoRaf: true,
    lerp: 0.075,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.4,
  });
  lenisInstance = lenis;
  return () => {
    lenis.destroy();
    if (lenisInstance === lenis) lenisInstance = null;
  };
}

/** Lenis and native scrollIntoView both respect the page's scroll-padding. */
export function smoothScrollTo(target: string | number) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { duration: 1.1 });
    return;
  }
  const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
  if (typeof target === 'number') window.scrollTo({ top: target, behavior });
  else document.getElementById(target.slice(1))?.scrollIntoView({ behavior });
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

  const revealSelectors = '[data-reveal="line"], [data-image-reveal]';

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
        .querySelectorAll<HTMLElement>(`:is(${revealSelectors}):not(.is-revealed)`)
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
      .querySelectorAll<HTMLElement>(`:is(${revealSelectors}):not(.is-revealed)`)
      .forEach((el) => {
        if (el.dataset.revealBound) return;
        el.dataset.revealBound = '1';
        observer.observe(el);
      });
  };

  register();

  const mutation = new MutationObserver(() => register());
  mutation.observe(document.body, { childList: true, subtree: true });

  return () => {
    document.documentElement.classList.remove('reveal-ready');
    document.querySelectorAll<HTMLElement>('[data-reveal-bound]').forEach((el) => delete el.dataset.revealBound);
    mutation.disconnect();
    observer.disconnect();
  };
}
