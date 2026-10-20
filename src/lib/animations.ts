import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

/** Expose the Lenis instance so components can scroll to anchors through it. */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/**
 * Smooth scrolling (Lenis). Gives the page its weighted, premium scroll feel.
 * Disabled entirely under prefers-reduced-motion, where native scrolling is used.
 */
export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {};

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  lenisInstance?.destroy();

  lenisInstance = new Lenis({
    duration: 1.15,
    // expo-out: fast start, long glide
    easing: (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.6,
    syncTouch: false,
  });

  let rafId = 0;
  const raf = (time: number) => {
    lenisInstance?.raf(time);
    rafId = requestAnimationFrame(raf);
  };
  rafId = requestAnimationFrame(raf);

  return () => {
    cancelAnimationFrame(rafId);
    lenisInstance?.destroy();
    lenisInstance = null;
  };
}

/** Scroll to an element or offset, routed through Lenis when it is active. */
export function smoothScrollTo(target: string | number, offset = -72) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
    return;
  }
  document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
}

const STAGGER_STEP = 0.09; // seconds between siblings

/**
 * Staggered scroll reveal.
 *
 * - `data-reveal` on an element reveals it (optionally `data-reveal="fade|scale|left|right"`).
 * - `data-reveal-delay="0.2"` sets an explicit delay in seconds.
 * - `data-reveal-group` on a parent auto-staggers its direct `[data-reveal]` children,
 *   so content arrives one piece at a time instead of all at once.
 */
export function initScrollReveal(): () => void {
  if (typeof window === 'undefined') return () => {};

  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    typeof IntersectionObserver === 'undefined';

  /** Give every element in a stagger group its position in that group. */
  const indexGroups = () => {
    document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const children = Array.from(
        group.querySelectorAll<HTMLElement>('[data-reveal]')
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
        .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)')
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

        // Anything already scrolled past (deep link, reload at an offset, a fast
        // jump) must not stay invisible: show it at once, with no entrance.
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

        // Drop the hint once the transition has run so repaints stay cheap.
        window.setTimeout(
          () => {
            el.style.willChange = 'auto';
          },
          (delay + 1) * 1000
        );

        obs.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }
  );

  // Only now is it safe for CSS to hide anything: the script is running.
  document.documentElement.classList.add('reveal-ready');

  const register = () => {
    indexGroups();
    document
      .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)')
      .forEach((el) => {
        if (el.dataset.revealBound) return;
        el.dataset.revealBound = '1';
        observer.observe(el);
      });
  };

  register();

  // Safety net: if IntersectionObserver never delivers (throttled rendering, a
  // background tab, an unusual browser), show everything rather than leave the
  // page blank.
  const failsafe = window.setInterval(() => {
    document
      .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-revealed)')
      .forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 1.1) {
          el.classList.add('is-revealed');
        }
      });
  }, 1200);

  // Pages are lazy-loaded, so content often appears after this runs. Watch for it.
  const mutation = new MutationObserver(() => register());
  mutation.observe(document.body, { childList: true, subtree: true });

  return () => {
    window.clearInterval(failsafe);
    mutation.disconnect();
    observer.disconnect();
  };
}
