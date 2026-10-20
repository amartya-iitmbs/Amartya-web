import { Navigate, Outlet } from 'react-router';
import { useAuth } from '@/lib/auth';

/**
 * The admin screens are for owners only; anyone else is sent back to the
 * dashboard without being told the area exists. This is a UI convenience: the
 * real gate is row-level security in the database (supabase/migrations).
 */
export default function OwnerGuard() {
  const { user } = useAuth();
  if (user?.role !== 'owner') return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
