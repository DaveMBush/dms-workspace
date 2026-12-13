import { expect, test } from 'playwright/test';
import { login } from './helpers/login.helper';

/**
 * Story 33.3 — removal verification spec.
 *
 * Asserts the Profile surface is gone: no user-menu button and no
 * `account_circle` icon in the toolbar, and navigating to `/profile`
 * renders no Profile panel (the route itself no longer exists, so the
 * DOM must stay free of profile components). A reintroduced profile
 * surface (restored route or restored user-menu button) fails this run.
 */
test.describe('Profile removal', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('toolbar has no user-menu button', async ({ page }) => {
    // The shell header toolbar (the global/accounts panels render their own).
    const toolbar = page.locator('mat-toolbar.shell-toolbar');
    await expect(toolbar).toBeVisible({ timeout: 15_000 });

    await expect(page.getByLabel('User menu')).toHaveCount(0);
    await expect(
      page.locator('mat-toolbar button[aria-label="User menu"]'),
    ).toHaveCount(0);
  });

  test('toolbar has no account_circle icon', async ({ page }) => {
    await expect(page.locator('mat-toolbar.shell-toolbar')).toBeVisible({
      timeout: 15_000,
    });

    // Material icons render as <mat-icon>ligature_text</mat-icon>; match the
    // rendered icon text (the codebase has no class-based icon locators).
    // Cover the shell header nav (the toolbar is nested inside it) and every
    // mat-toolbar on the page.
    await expect(
      page.locator('nav mat-icon, mat-toolbar mat-icon', {
        hasText: 'account_circle',
      }),
    ).toHaveCount(0);
  });

  test('navigating to /profile renders no Profile panel', async ({ page }) => {
    await page.goto('/profile', { waitUntil: 'domcontentloaded' });

    // Give the Angular router a bounded window to (wrongly) render the
    // Profile panel before asserting its absence.
    await expect(page.locator('.profile-title')).toBeHidden({
      timeout: 10_000,
    });
    await expect(page.locator('dms-profile')).toHaveCount(0);
    await expect(page.locator('dms-profile-info-card')).toHaveCount(0);
  });
});
