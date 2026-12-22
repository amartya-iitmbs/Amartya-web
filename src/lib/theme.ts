import { useSyncExternalStore } from 'react';
import { prefersReducedMotion } from './animations';

// The startup script owns the preference, including changes in other tabs.
// Only the canvas artwork and the toggle need a React render on change.
function subscribe(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

export function useDarkMode() {
  return useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === 'dark', () => false);
}

function applyToggle() {
  window.dispatchEvent(new Event('amartya:toggle-theme'));
}

let active: ViewTransition | undefined;
let fadeTimer: number | undefined;

// Only explicit user changes animate. First paint, system and storage updates
// still go directly through the startup script.
export function toggleTheme(button: HTMLButtonElement) {
  active?.skipTransition();
  if (prefersReducedMotion()) {
    applyToggle();
    return;
  }

  const root = document.documentElement;
  if (!document.startViewTransition || !window.CSS?.registerProperty) {
    window.clearTimeout(fadeTimer);
    root.classList.add('theme-fade');
    applyToggle();
    fadeTimer = window.setTimeout(() => root.classList.remove('theme-fade'), 350);
    return;
  }

  // The control moves when the header floats. Measure it at activation time
  // so pointer and keyboard input share the same centre and reach every corner.
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  root.classList.remove('theme-reveal');
  const transition = document.startViewTransition(() => {
    applyToggle();
    if (active !== transition) return;
    // Capture only the old page. The new palette stays live and clickable
    // under the receding snapshot, including the form and theme button.
    root.style.setProperty('--theme-origin', `${x}px ${y}px`);
    root.classList.add('theme-reveal');
  });
  active = transition;
  // During capture Chrome can briefly target <html> instead of the button.
  // Recover only a repeat click inside the control, leaving all other input alone.
  const onClick = (event: MouseEvent) => {
    if (active !== transition || event.target !== root || !button.isConnected) return;
    const { left, right, top, bottom } = button.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) return;
    button.focus({ preventScroll: true });
    button.click();
  };
  const onScroll = () => transition.skipTransition();
  root.addEventListener('click', onClick);
  window.addEventListener('scroll', onScroll, { once: true });

  // A skipped transition still applies the preference. Only the newest
  // transition owns the temporary styles when the control is clicked again.
  transition.ready.catch(() => {});
  transition.finished.then(() => {
    root.removeEventListener('click', onClick);
    window.removeEventListener('scroll', onScroll);
    if (active !== transition) return;
    active = undefined;
    root.classList.remove('theme-reveal');
    root.style.removeProperty('--theme-origin');
  });
}
