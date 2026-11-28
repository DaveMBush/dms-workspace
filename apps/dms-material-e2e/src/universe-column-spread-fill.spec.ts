import { expect, test } from 'playwright/test';
import { login } from './helpers/login.helper';

/** Known seeded universe row (tools/create-test-db.js). */
const SEED_SYMBOL = 'TESTEQ1';

/**
 * Configured minimum widths for the 15 Universe data columns, sourced from
 * apps/dms-material/src/app/global/global-universe/global-universe.columns.ts.
 * Sum: 1530px (the "basis" the row must spread beyond). If a column's width
 * changes there, update this map too — the test is Universe-specific by design.
 */
const COLUMN_MIN_WIDTHS: { field: string; min: number }[] = [
  { field: 'vol', min: 50 },
  { field: 'svol', min: 50 },
  { field: 'symbol', min: 80 },
  { field: 'risk_group', min: 90 },
  { field: 'distribution', min: 120 },
  { field: 'distributions_per_year', min: 80 },
  { field: 'yield_percent', min: 90 },
  { field: 'avg_purchase_yield_percent', min: 120 },
  { field: 'last_price', min: 90 },
  { field: 'ex_date', min: 230 },
  { field: 'most_recent_sell_date', min: 110 },
  { field: 'most_recent_sell_price', min: 110 },
  { field: 'position', min: 140 },
  { field: 'expired', min: 100 },
  { field: 'actions', min: 70 },
];

const BASIS_SUM_PX = COLUMN_MIN_WIDTHS.reduce((sum, c) => sum + c.min, 0); // 1530

/** Total growth (px) that proves spare row width was distributed across columns. */
const GROW_THRESHOLD_PX = 20;

test.describe('Universe column spread-to-fill on wide viewport', () => {
  /**
   * Viewport deviation from the story's 1920×1080 AC: measured in this
   * environment, the app-shell left offset is ~408–504px, so at a 1920px
   * viewport the `.table-container` is only ~1496px wide — NARROWER than the
   * 1530px configured column sum. There the row overflows/shrinks and total
   * growth is ≈ 0 or negative, so AC #3 can never pass at 1920 here. At a
   * 2400px viewport the container is ~1880–1990px > 1530px, giving real spare
   * width that flex-grow distributes across columns (the spread regime only
   * exists when the container exceeds the 1530px basis sum). Height stays 1080.
   *
   * Set via page.setViewportSize() in beforeEach — the established pattern for
   * wide-viewport tests here (see base-table-layout-regression.spec.ts) —
   * because test.use({ viewportSize }) is silently ignored by this workspace's
   * Playwright setup (verified: a bare probe stays at 1280×720).
   */

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 2400, height: 1080 });
    await login(page);
    await page.goto('/global/universe');
    await page.waitForLoadState('networkidle');

    const table = page.locator('dms-base-table');
    await expect(table).toBeVisible({ timeout: 10000 });
    await expect(page.locator('.dms-body-row[role="row"]').first()).toBeVisible(
      { timeout: 10000 },
    );

    // The shared e2e SQLite DB accumulates rows across runs — filter to a
    // known seeded row instead of assuming which rows are present.
    const symbolInput = page.locator('input[placeholder="Search Symbol"]');
    await symbolInput.fill(SEED_SYMBOL);
    await expect(
      page.locator('.dms-body-row', { hasText: SEED_SYMBOL }).first(),
    ).toBeVisible({ timeout: 10000 });
  });

  test('columns spread to fill the row width (total growth > threshold)', async ({
    page,
  }) => {
    // Every configured data column must be present in the rendered header.
    for (const { field } of COLUMN_MIN_WIDTHS) {
      const cell = page.locator(`mat-header-cell[data-column="${field}"]`);
      expect(
        await cell.count(),
        `header cell for column "${field}" missing from rendered table`,
      ).toBe(1);
    }

    // Sanity guard: the container must actually be wider than the 1530px basis
    // sum, otherwise the row overflows/shrinks instead of spreading and the
    // growth assertion below is meaningless. Fails descriptively if this spec
    // ever runs at a viewport where that no longer holds.
    const containerWidth = await page
      .locator('dms-base-table .table-container')
      .evaluate((el) => el.getBoundingClientRect().width);
    expect(
      containerWidth,
      `.table-container width ${containerWidth}px must exceed the configured ` +
        `column sum of ${BASIS_SUM_PX}px for spare width to exist (spread regime). ` +
        `If this fails at a narrower viewport, widen it — see the comment on beforeEach.`,
    ).toBeGreaterThan(BASIS_SUM_PX);

    // Measure each rendered header cell against its configured minimum.
    const measurements: { field: string; min: number; rendered: number }[] = [];
    for (const { field, min } of COLUMN_MIN_WIDTHS) {
      const rendered = await page
        .locator(`mat-header-cell[data-column="${field}"]`)
        .evaluate((cell) => cell.getBoundingClientRect().width);
      measurements.push({ field, min, rendered });
    }

    // Total growth across all data columns must be positive and substantial:
    // spare row width was distributed (spread to fill), not left as a blank
    // strip after the last column. Under the regression (`flex: 0 1 auto`, no
    // grow) every cell renders at its basis, so this sum is ~0 and fails.
    const totalGrowth = measurements.reduce(
      (sum, m) => sum + (m.rendered - m.min),
      0,
    );
    expect(
      totalGrowth,
      `Total column growth ${totalGrowth.toFixed(2)}px must exceed ` +
        `${GROW_THRESHOLD_PX}px to prove columns spread to fill the row width. ` +
        `Per-column rendered vs configured (px): ${JSON.stringify(measurements)}`,
    ).toBeGreaterThan(GROW_THRESHOLD_PX);
  });
});
