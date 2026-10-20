import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import { useAuth } from '@/lib/auth';
import { PageSkeleton } from '@/components/ui/PageSkeleton';
import SignIn from './SignIn';
import OwnerGuard from './admin/OwnerGuard';

const Overview = lazy(() => import('./Overview'));
const SessionsTab = lazy(() => import('./SessionsTab'));
const EventsTab = lazy(() => import('./EventsTab'));
const ResourcesTab = lazy(() => import('./ResourcesTab'));
const ContentPage = lazy(() => import('./admin/ContentPage'));
const MembersPage = lazy(() => import('./admin/MembersPage'));
const AccessPage = lazy(() => import('./admin/AccessPage'));
const ActivityPage = lazy(() => import('./admin/ActivityPage'));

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
        <Route path="admin" element={<OwnerGuard />}>
          <Route index element={<ContentPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="access" element={<AccessPage />} />
          <Route path="activity" element={<ActivityPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
}
