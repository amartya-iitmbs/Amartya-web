import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { useAuth } from '@/lib/auth';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import SignIn from './SignIn';

const Overview = lazy(() => import('./Overview'));
const SessionsTab = lazy(() => import('./SessionsTab'));
const EventsTab = lazy(() => import('./EventsTab'));
const ResourcesTab = lazy(() => import('./ResourcesTab'));
const AdminTab = lazy(() => import('./AdminTab'));

/**
 * The dashboard is a signed-in app area, not a public page: it renders its own
 * full-screen shell rather than the site header/footer.
 *
 * Hiding a route is not security. Once the backend exists, every read and write
 * behind here is protected by Supabase Auth + row-level security — see
 * docs/dashboard-backend.md.
 */
export default function Dashboard() {
  const { user, loading } = useAuth();

  if (loading) return <PageSkeleton />;
  if (!user) return <SignIn />;

  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="sessions" element={<SessionsTab />} />
        <Route path="events" element={<EventsTab />} />
        <Route path="resources" element={<ResourcesTab />} />
        <Route path="admin" element={<AdminTab />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
