import { useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import {
  LayoutDashboard,
  CalendarDays,
  GraduationCap,
  BookOpen,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  ClipboardList,
  Users,
  ShieldCheck,
  History,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

const NAV = [
  { to: '/dashboard', label: 'Overview', Icon: LayoutDashboard, end: true },
  { to: '/dashboard/sessions', label: 'Sessions', Icon: CalendarDays, end: false },
  { to: '/dashboard/events', label: 'Events & bootcamps', Icon: GraduationCap, end: false },
  { to: '/dashboard/resources', label: 'Resources', Icon: BookOpen, end: false },
];

const ADMIN_NAV = [
  { to: '/dashboard/admin', label: 'Manage content', Icon: ClipboardList, end: true },
  { to: '/dashboard/admin/members', label: 'Members', Icon: Users, end: false },
  { to: '/dashboard/admin/access', label: 'Access', Icon: ShieldCheck, end: false },
  { to: '/dashboard/admin/activity', label: 'Activity', Icon: History, end: false },
];

function NavItem({
  to,
  label,
  Icon,
  end,
  onNavigate,
}: {
  to: string;
  label: string;
  Icon: typeof LayoutDashboard;
  end: boolean;
  onNavigate: () => void;
}) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-colors ${
          isActive
            ? 'bg-white/12 text-white'
            : 'text-white/60 hover:bg-white/8 hover:text-white'
        }`
      }
    >
      <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      {label}
    </NavLink>
  );
}

function initialsOf(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function DashboardShell({
  title,
  intro,
  children,
  aside,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  const { user, signOut } = useAuth();
  const isOwner = user?.role === 'owner';
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const today = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Asia/Kolkata',
  }).format(new Date());

  const closeMenu = () => setMenuOpen(false);

  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Dashboard">
      {NAV.map((item) => (
        <NavItem key={item.to} {...item} onNavigate={closeMenu} />
      ))}

      {isOwner && (
        <>
          <p className="mx-3.5 mb-1 mt-5 text-[11px] font-semibold uppercase tracking-wider text-white/40">
            Admin
          </p>
          {ADMIN_NAV.map((item) => (
            <NavItem key={item.to} {...item} onNavigate={closeMenu} />
          ))}
        </>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen bg-mist">
      {/* ───── Sidebar ───── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col bg-ink-900 px-5 py-6 transition-transform duration-300 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white no-underline"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="/favicon.svg"
            alt=""
            width="34"
            height="34"
            className="h-[34px] w-[34px] rounded-lg bg-white"
          />
          <span className="font-display text-[1.25rem] leading-none">Amartya</span>
        </Link>

        {/* Member */}
        <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/8 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-mint-100 text-[14px] font-semibold text-ink-900">
            {user ? initialsOf(user.name) : '–'}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-semibold text-white">
              {user?.name ?? 'Member'}
            </span>
            <span className="block truncate text-[12px] text-white/55">
              {user?.email ?? ''}
            </span>
          </span>
        </div>

        <div className="mt-7">{nav}</div>

        <div className="mt-auto flex flex-col gap-1 pt-6">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium text-white/60 no-underline transition-colors hover:bg-white/8 hover:text-white"
            onClick={() => setMenuOpen(false)}
          >
            <ArrowUpRight className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            Back to site
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-[14.5px] font-medium text-white/60 transition-colors hover:bg-white/8 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Scrim for the mobile drawer */}
      {menuOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-ink-900/40 lg:hidden"
        />
      )}

      {/* ───── Main ───── */}
      <div className="lg:pl-[17rem]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-hairline bg-mist/90 backdrop-blur-sm">
          <div className="flex items-center gap-4 px-5 py-4 sm:px-8">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-hairline bg-paper text-default lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <p className="flex-1 text-[14px] text-muted">{today}</p>
          </div>
        </header>

        {/* Page */}
        <main
          id="main-content"
          tabIndex={-1}
          className="px-5 py-8 focus:outline-none sm:px-8 sm:py-10"
          key={location.pathname}
        >
          <div className="mx-auto max-w-[1180px]">
            <div className="mb-8" data-reveal>
              <h1 className="font-display text-[1.875rem] leading-tight text-default sm:text-[2.25rem]">
                {title}
              </h1>
              {intro && (
                <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-muted">
                  {intro}
                </p>
              )}
            </div>

            {aside ? (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="xl:col-span-2">{children}</div>
                <div className="xl:col-span-1">{aside}</div>
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
