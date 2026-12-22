import { useSyncExternalStore } from 'react';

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

export function toggleTheme() {
  window.dispatchEvent(new Event('amartya:toggle-theme'));
}
