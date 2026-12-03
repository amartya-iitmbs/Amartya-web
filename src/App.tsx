import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import { Preloader } from '@/components/fx/Preloader';

const isAdminPath = typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

const HomePage = lazy(() => import('@/pages/Home'));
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
      {!isAdminPath && <Preloader />}
      <Suspense fallback={<PageSkeleton />}>
        <Routes>
          {/* Super-admin route — no buttons or links anywhere on the site */}
          <Route path="/admin/*" element={<AdminPage />} />

          <Route path="/" element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="events" element={<EventsPage />} />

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
