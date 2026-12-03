import { describe, it, expect } from 'vitest';
import { routes, isRouteLive, getLiveRoutes, getNavRoutes } from './routes';

describe('routes configuration', () => {
  it('has Home, Events, Resources, Articles, and hidden Admin routes', () => {
    expect(isRouteLive('home')).toBe(true);
    expect(isRouteLive('events')).toBe(true);
    expect(isRouteLive('resources')).toBe(true);
    expect(isRouteLive('articles')).toBe(true);
    expect(isRouteLive('admin')).toBe(true);
  });

  it('hides the super-admin route from public navigation and live sitemap routes', () => {
    const nav = getNavRoutes();
    const navIds = nav.map((r) => r.id);
    expect(navIds).toContain('home');
    expect(navIds).toContain('events');
    expect(navIds).toContain('resources');
    expect(navIds).toContain('articles');
    expect(navIds).not.toContain('admin');

    const liveIds = getLiveRoutes().map((r) => r.id);
    expect(liveIds).not.toContain('admin');
  });

  it('contains expected route definitions', () => {
    expect(routes.find((r) => r.id === 'home')?.path).toBe('/');
    expect(routes.find((r) => r.id === 'events')?.path).toBe('/events');
    expect(routes.find((r) => r.id === 'resources')?.path).toBe('/resources');
    expect(routes.find((r) => r.id === 'articles')?.path).toBe('/articles');
    expect(routes.find((r) => r.id === 'admin')?.path).toBe('/admin');
  });
});
