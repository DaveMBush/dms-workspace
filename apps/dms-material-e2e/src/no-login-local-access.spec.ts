import { expect, test } from 'playwright/test';

/**
 * Regression spec (Story 30.3): the app must open without a login screen.
 *
 * Story 30.2 removed the sign-in screen, the `/login` route, and the auth
 * redirect. These tests lock in that user-visible behavior so a reintroduced
 * login flow (regressed guard redirect or restored route) fails in CI.
 *
 * DB isolation: this spec is strictly read-only — it performs navigation and
 * DOM assertions only, with no API calls and no DB writes — so it shares no
 * state with other specs and needs no seeding or cleanup.
 */

// The main-view landmark can take a moment to render behind the shell.
const LANDMARK_TIMEOUT = 15000;

/**
 * Login-screen hallmarks that must never render again. The post-removal app
 * has no password/email inputs and no submit buttons on the root or
 * dashboard views, so these assert absence.
 */
const LOGIN_FIELD_SELECTORS = ['input[type="password"]', 'input[type="email"]'];

const SUBMIT_BUTTON_SELECTOR =
  'form button[type="submit"], form input[type="submit"]';

const AUTH_URL_PATTERN = /login|signin|sign-in/i;

test.describe('Local access without a login screen', () => {
  test('app root opens directly on the main view with no login form', async ({
    page,
  }) => {
    // Navigate straight to the app root — no login helper, because the
    // assertion is that no auth gate is interposed on the way.
    await page.goto('/', { waitUntil: 'domcontentloaded', timeout: 45000 });

    // AC #2: the known main-view landmark renders directly — the shell's
    // accounts panel (splitter.spec.ts waits on the same element).
    await expect(page.locator('[data-testid="accounts-panel"]')).toBeVisible({
      timeout: LANDMARK_TIMEOUT,
    });

    // AC #1: no login form fields are present on the rendered main view.
    for (const selector of LOGIN_FIELD_SELECTORS) {
      await expect(page.locator(selector)).toHaveCount(0);
    }
    // AC #1: no form with a submit button (an auth screen's hallmark).
    await expect(page.locator(SUBMIT_BUTTON_SELECTOR)).toHaveCount(0);
  });

  test('/login does not render a login screen', async ({ page }) => {
    await page.goto('/login', {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });

    // Settle first so any lazy-loaded login chunk (a regression would
    // route it here) has time to render before the absence assertions
    // run. A timeout is tolerated: with no /login route the initial
    // navigation fails and in-flight requests may never settle.
    await page
      .waitForLoadState('networkidle', { timeout: LANDMARK_TIMEOUT })
      .catch(() => {
        // ignore — absence of network quiescence is not an error here
      });

    // AC #3: no login form fields or submit buttons render at /login.
    for (const selector of LOGIN_FIELD_SELECTORS) {
      await expect(page.locator(selector)).toHaveCount(0);
    }
    await expect(page.locator(SUBMIT_BUTTON_SELECTOR)).toHaveCount(0);

    // AC #3: robust to either acceptable behavior:
    //  - route absent (current): Angular keeps the URL at /login (no
    //    wildcard route exists); the initial navigation fails and the
    //    router-outlet stays empty, so no auth content element exists; or
    //  - redirected to a non-auth view: the URL leaves the auth route.
    const url = page.url();
    if (AUTH_URL_PATTERN.test(url)) {
      await expect(page.locator('router-outlet > *')).toHaveCount(0);
    }
  });
});
