export type RouteId = 'home' | 'events' | 'resources' | 'articles' | 'admin';
export type RouteStatus = 'live' | 'hidden';

export interface RouteConfig {
  path: string;
  id: RouteId;
  label: string;
  status: RouteStatus;
  inNav: boolean;
}

const isArticlesActive: boolean = typeof __LAUNCH_ARTICLES__ !== 'undefined' ? __LAUNCH_ARTICLES__ : false;
const isResourcesActive: boolean = typeof __LAUNCH_RESOURCES__ !== 'undefined' ? __LAUNCH_RESOURCES__ : false;

export const routes: readonly RouteConfig[] = [
  {
    path: '/',
    id: 'home',
    label: 'Home',
    status: 'live',
    inNav: true,
  },
  {
    path: '/events',
    id: 'events',
    label: 'Events',
    status: 'live',
    inNav: true,
  },
  {
    path: '/resources',
    id: 'resources',
    label: 'Resources',
    status: isResourcesActive ? 'live' : 'hidden',
    inNav: isResourcesActive,
  },
  {
    path: '/articles',
    id: 'articles',
    label: 'Market Pulse',
    status: isArticlesActive ? 'live' : 'hidden',
    inNav: isArticlesActive,
  },
  {
    path: '/admin',
    id: 'admin',
    label: 'Admin',
    status: 'live',
    inNav: false, // Super-admin only, reachable solely by typing the route directly
  },
] as const;

export function isRouteLive(id: RouteId): boolean {
  const route = routes.find((r) => r.id === id);
  return route ? route.status === 'live' : false;
}

export function getLiveRoutes(): RouteConfig[] {
  return routes.filter((r) => r.status === 'live' && r.id !== 'admin');
}

export function getNavRoutes(): RouteConfig[] {
  return routes.filter((r) => r.status === 'live' && r.inNav);
}
