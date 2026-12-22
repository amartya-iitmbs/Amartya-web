import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@/styles/theme.css';
import { App } from './App';
import { Preloader } from '@/components/fx/Preloader';
import { markIntroDone } from '@/lib/intro';

// The opening plays only when a visit starts on the home page. Any other first
// page loads straight in, and the intro is marked done so the home hero still
// animates if the visitor navigates there later.
function shouldPlayIntro() {
  if (typeof window === 'undefined' || window.location.pathname !== '/' || window.location.hash) return false;
  try { return !window.sessionStorage.getItem('amartya-intro'); } catch { return true; }
}
const startsOnHome = shouldPlayIntro();

// The optional animation lives outside the prerendered page.
const intro = document.getElementById('intro');
if (startsOnHome && intro) createRoot(intro).render(<Preloader />);
else markIntroDone();

const root = document.getElementById('root');
if (!root) throw new Error('Failed to find the root element');
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
const path = window.location.pathname.replace(/\/$/, '') || '/';

// SPA fallback rewrites, filtered resources and expired event schedules
// need a fresh client render instead of hydrating a different document.
if (root.dataset.route === path && !window.location.search && Date.now() < Number(root.dataset.expires)) {
  hydrateRoot(root, app);
} else {
  if (root.dataset.route) {
    document.head.querySelectorAll('title, meta[name="description"], meta[name="robots"], meta[property^="og:"], meta[name^="twitter:"], link[rel="canonical"]').forEach((node) => node.remove());
  }
  createRoot(root).render(app);
}
