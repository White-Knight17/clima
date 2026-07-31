import { describe, it, expect } from 'vitest';
import { routes } from './app.routes';

describe('AppRoutes', () => {
  it('should define a default route that lazy-loads HomePage', () => {
    expect(routes.length).toBeGreaterThanOrEqual(1);
    const homeRoute = routes.find(r => r.path === '');
    expect(homeRoute).toBeDefined();
    expect(typeof homeRoute!.loadComponent).toBe('function');
  });

  it('should have exactly one route for the HomePage', () => {
    expect(routes.length).toBe(1);
  });
});
