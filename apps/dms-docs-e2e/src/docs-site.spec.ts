import { expect, test } from 'playwright/test';

test.describe('DMS docs site', () => {
  // Note: Playwright resolves goto('/') against the origin, not the baseURL path,
  // so use explicit /dms-workspace/ paths.
  test('index page loads with title and heading', async ({ page }) => {
    await page.goto('/dms-workspace/');
    await expect(page).toHaveTitle(/DMS/);
    // VitePress appends a header-anchor link to h1s, so match the level-1
    // heading by substring rather than exact accessible name.
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'DMS — Dividend Management System',
      }),
    ).toBeVisible();
  });

  test('sidebar renders with navigation links on desktop width', async ({
    page,
  }) => {
    await page.goto('/dms-workspace/');
    const sidebar = page.locator('aside.VPSidebar');
    await expect(sidebar).toBeVisible();
    // Spot-check a few entries from the configured 11-entry sidebar.
    for (const label of ['Getting Started', 'Dividend Deposits', 'Screener']) {
      await expect(
        sidebar.getByRole('link', { name: label }),
      ).toBeVisible();
    }
  });

  const featurePages = [
    { slug: 'getting-started', heading: 'Getting Started' },
    { slug: 'accounts', heading: 'Accounts' },
    { slug: 'positions', heading: 'Open Positions' },
    { slug: 'sold-positions', heading: 'Sold Positions' },
    { slug: 'deposits', heading: 'Dividend Deposits' },
    { slug: 'universe', heading: 'Universe' },
    { slug: 'screener', heading: 'Screener' },
    { slug: 'summary', heading: 'Summary' },
    { slug: 'profile-settings', heading: 'Profile Settings' },
    { slug: 'import', heading: 'Import (Fidelity CSV)' },
  ];

  for (const { slug, heading } of featurePages) {
    test(`${slug} page loads with expected heading`, async ({ page }) => {
      const response = await page.goto(`/dms-workspace/${slug}.html`);
      expect(response?.status()).toBe(200);
      // VitePress appends a header-anchor link to h1s, so match the level-1
      // heading by substring rather than exact accessible name.
      await expect(
        page.getByRole('heading', { level: 1, name: heading }),
      ).toBeVisible();
    });
  }
});
