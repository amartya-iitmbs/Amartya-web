import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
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
if (!startsOnHome) markIntroDone();

const HomePage = lazy(() => import('@/pages/Home'));
const EventDetail = lazy(() => import('@/pages/Events/Detail'));
const EventsPage = lazy(() => import('@/pages/Events'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));
const AdminPage = lazy(() => import('@/pages/Admin'));

const ArticlesPage = __LAUNCH_ARTICLES__
  ? lazy(() => import('@/pages/Articles'))
  : null;

const ResourcesPage = __LAUNCH_RESOURCES__
  ? lazy(() => import('@/pages/Resources'))
  : null;

export function App() {
  return (
    <BrowserRouter>
      {/* Opening sequence sits outside Suspense so it covers lazy loading */}
      {startsOnHome && <Preloader />}
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          {/* Super-admin route — no buttons or links anywhere on the site */}
          <Route path="/admin/*" element={<AdminPage />} />

          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="events/:slug" element={<EventDetail />} />

            {ArticlesPage ? (
              <Route path="articles" element={<ArticlesPage />} />
            ) : (
              <Route path="articles" element={<NotFoundPage />} />
            )}

            {ResourcesPage ? (
              <Route path="resources" element={<ResourcesPage />} />
            ) : (
              <Route path="resources" element={<NotFoundPage />} />
            )}

            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
