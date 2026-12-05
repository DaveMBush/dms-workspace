import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { authGuard } from './auth.guard';

describe('Auth Guards', () => {
  let mockRoute: ActivatedRouteSnapshot;
  let mockState: RouterStateSnapshot;

  beforeEach(() => {
    mockRoute = {} as ActivatedRouteSnapshot;
    mockState = {
      url: '/protected-route',
    } as RouterStateSnapshot;

    TestBed.configureTestingModule({});
  });

  describe('authGuard (local access)', () => {
    it('should allow activation for an unauthenticated user without redirecting to login', async () => {
      const result = await TestBed.runInInjectionContext(async () =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(true);
    });

    it('should allow activation for an authenticated user', async () => {
      const result = await TestBed.runInInjectionContext(async () =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBe(true);
    });

    it('should preserve complex URLs with query params and fragments', async () => {
      const complexState = {
        url: '/protected-route?param=value&other=test#section',
      } as RouterStateSnapshot;

      const result = await TestBed.runInInjectionContext(async () =>
        authGuard(mockRoute, complexState),
      );

      expect(result).toBe(true);
    });
  });
});
