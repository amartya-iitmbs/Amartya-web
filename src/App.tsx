import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route } from 'react-router';
import { RootLayout } from '@/components/layout/RootLayout';
import { PageSkeleton } from '@/components/ui/PageSkeleton';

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
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        {/* Super-admin route — no buttons or links anywhere on the site */}
        <Route path="/admin/*" element={<AdminPage />} />

        <Route path="/" element={<RootLayout />}>
          <Route index element={<HomePage />} />
          {/* Keep the existing host redirects from landing on a missing page. */}
          <Route path="contact" element={<Navigate replace to="/#contact" />} />
          <Route path="bs-corner" element={<Navigate replace to="/#programme" />} />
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
  );
}

export default App;
