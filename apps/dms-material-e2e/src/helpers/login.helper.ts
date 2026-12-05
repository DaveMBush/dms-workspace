import { Page } from 'playwright/test';

/**
 * Local-access navigation helper for e2e tests.
 * The sign-in screen no longer exists (DMS is local-access only), so this
 * simply navigates to the app root, which redirects to /dashboard.
 * Kept with its original name/signature so existing specs calling
 * `login(page)` keep working unchanged.
 */
export async function login(
  page: Page,
  _email?: string,
  _password?: string,
): Promise<void> {
  await page.goto('/', {
    waitUntil: 'domcontentloaded',
    timeout: 45000,
  });

  // Root route redirects to the dashboard (main view)
  await page.waitForURL('**/dashboard', { timeout: 45000 });
}
