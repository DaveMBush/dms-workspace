import { expect, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';
import { seedOpenPositionsE2eData } from './helpers/seed-open-positions-e2e-data.helper';
import { seedUniverseE2eData } from './helpers/seed-universe-e2e-data.helper';

/**
 * Story 36.3 Task 1 — typing e2e spec for the shared editable cells.
 *
 * Why pressSequentially and not fill(): the "dead typing" bug class this
 * story guards against happens when a value is assigned to the input in one
 * shot (fill() sets .value directly), bypassing the per-keystroke `input`
 * events that the OnPush/zoneless editors rely on. pressSequentially
 * dispatches real key events so every keystroke flows through the component.
 *
 * NOTE — Sold Positions is intentionally NOT covered (removed from this
 * story's scope in review resolution 2026-12-20: it has no editable cells)
 * here: apps/dms-material/src/app/account-panel/sold-positions has no
 * #cellTemplate (Story 36.2 Task 3 / review finding F2), so its editable
 * columns render static text through #defaultCell and no editable testid
 * exists to type into. This is a verification story: the gap is recorded as
 * a blocker rather than patched by changing production code.
 */

/**
 * Helper: clear sort-filter state from localStorage so each test starts
 * from a deterministic, unfiltered/unsorted view.
 */
async function clearSortFilterState(page: Page): Promise<void> {
  await page.evaluate(function removeSortFilterState(): void {
    localStorage.removeItem('dms-sort-filter-state');
  });
}

/**
 * Helper: wait for the open positions table and its rows to render.
 */
async function waitForOpenPositionRows(page: Page): Promise<void> {
  await expect(
    page.locator('[data-testid="open-positions-table"]'),
  ).toBeVisible({ timeout: 15000 });
  await page.waitForSelector('.dms-body-row[role="row"]', { timeout: 15000 });
}

/**
 * Helper: wait for the universe table and its rows to render.
 */
async function waitForUniverseRows(page: Page): Promise<void> {
  await expect(page.locator('dms-base-table')).toBeVisible({
    timeout: 15000,
  });
  await page.waitForSelector('.dms-body-row[role="row"]', { timeout: 15000 });
}

/**
 * Helper: locate the table row whose Symbol column contains `symbol`.
 */
function getRowBySymbol(
  page: Page,
  symbol: string,
): import('playwright').Locator {
  return page.locator('.dms-body-row[role="row"]').filter({
    has: page.locator('.dms-body-cell[data-column="symbol"]', {
      hasText: symbol,
    }),
  });
}

// ─── Open Positions: numeric editable cell (Buy price) ──────────────────────

test.describe('Editable cell typing - Open Positions (Story 36.3)', () => {
  let cleanup: (() => Promise<void>) | undefined;
  let accountId = '';
  let symbols: string[] = [];

  test.beforeAll(async () => {
    const seeder = await seedOpenPositionsE2eData();
    cleanup = seeder.cleanup;
    accountId = seeder.accountId;
    symbols = seeder.symbols;
  });

  test.afterAll(async () => {
    if (cleanup) {
      await cleanup();
    }
  });

  test.beforeEach(async ({ page }) => {
    await login(page);
    await clearSortFilterState(page);
    await page.goto(`/account/${accountId}/open`);
    await waitForOpenPositionRows(page);
    // No symbol filter here: the server-side filter (X-Sort-Filter-State)
    // would drop the rows the tests target (they use symbols[1]/symbols[2],
    // not symbols[0]). Unique Date.now()-suffixed symbols + getRowBySymbol
    // keep each test's row unambiguous without filtering.
  });

  test('typed digits appear in the buy price editor and commit on Enter (AC #1, #2)', async ({
    page,
  }) => {
    // Uses symbols[1] (seeded buy = 25) so the test does not depend on the
    // mutated state left behind by the other tests, whatever order they run
    // in (the Buy price edit persists to the shared test database).
    const symbol = symbols[1];
    const row = getRowBySymbol(page, symbol);
    const buyCell = row.locator('[data-testid="editable-buy-price"]');

    // AC #1: the editable cell exists by testid and shows the seeded Buy
    // price (seed-open-positions-e2e-data: symbols[1] buy = 25).
    await expect(buyCell).toBeVisible({ timeout: 10000 });
    await expect(buyCell).toContainText('$25.00');

    // Open the editor by clicking the display span.
    await buyCell.click();
    // Scoped to the row: the editor input is not a DOM descendant of the
    // display span (edit mode replaces it), but the testid is unique per column.
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await expect(input).toBeVisible();

    // Select-all first: the editor opens pre-filled with the current value,
    // so typing without clearing would append to it.
    await input.press('ControlOrMeta+A');

    // Type one character at a time — fill() would bypass the per-keystroke
    // input path this story exists to verify.
    await input.pressSequentially('12.34', { delay: 20 });
    await expect(input).toHaveValue('12.34');

    // Commit with Enter: edit mode closes and the cell shows the new
    // formatted value.
    await input.press('Enter');
    await expect(input).toBeHidden();
    await expect(buyCell).toContainText('$12.34');
  });

  test('invalid input shows an inline error and leaves the displayed value unchanged (AC #4)', async ({
    page,
  }) => {
    // Uses symbols[2] (seeded buy = 90) to avoid depending on state mutated
    // by the other tests.
    const row = getRowBySymbol(page, symbols[2]);
    const buyCell = row.locator('[data-testid="editable-buy-price"]');
    await expect(buyCell).toBeVisible({ timeout: 10000 });
    const originalText = ((await buyCell.textContent()) ?? '').trim();
    expect(originalText).toBe('$90.00');

    await buyCell.click();
    // Scoped to the row: the editor input is not a DOM descendant of the
    // display span (edit mode replaces it), but the testid is unique per column.
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await input.pressSequentially('abc', { delay: 20 });
    await input.press('Enter');

    // Inline validation error is visible and edit mode stays open — the
    // invalid value is neither saved nor emitted.
    await expect(row.locator('.validation-error[role="alert"]')).toBeVisible();
    await expect(input).toBeVisible();

    // Escape on the focused editor cancels the edit; the displayed value
    // is the original one,
    // i.e. nothing invalid was persisted.
    await input.press('Escape');
    await expect(input).toBeHidden();
    await expect(buyCell).toContainText(originalText);
  });
});

// ─── Global Universe: numeric editable cell (Distribution) ──────────────────
//
// `distributions_per_year` is NOT covered: its editable cell in
// global-universe.component.html has no testId/testIdFieldName binding, so
// there is no testid to target. `distribution` is the testable editable
// column (testId `distribution-cell-<i>`, editor input `distribution-input`,
// decimalFormat "1.4-4").

test.describe('Editable cell typing - Global Universe (Story 36.3)', () => {
  let cleanup: (() => Promise<void>) | undefined;
  let symbols: string[] = [];

  test.beforeAll(async () => {
    const seeder = await seedUniverseE2eData();
    cleanup = seeder.cleanup;
    symbols = seeder.symbols;
  });

  test.afterAll(async () => {
    if (cleanup) {
      await cleanup();
    }
  });

  test.beforeEach(async ({ page }) => {
    await login(page);
    await clearSortFilterState(page);
    await page.goto('/global/universe');
    await waitForUniverseRows(page);
    // No symbol filter: the seeded symbol is unique (Date.now()-suffixed)
    // and getRowBySymbol locates it directly, so filtering is unnecessary.
  });

  test('typed digits appear in the distribution editor and commit on Enter (AC #1, #2)', async ({
    page,
  }) => {
    const row = getRowBySymbol(page, symbols[0]);
    const distCell = row.locator('[data-testid^="distribution-cell-"]');

    // AC #1: the editable cell exists by testid and shows the seeded
    // distribution (seed-universe-e2e-data: symbols[0] distribution = 2.0,
    // rendered with decimalFormat "1.4-4").
    await expect(distCell).toBeVisible({ timeout: 10000 });
    await expect(distCell).toContainText('2.0000');

    await distCell.click();
    const input = row.locator('input[data-testid="distribution-input"]');
    await expect(input).toBeVisible();

    // Select-all first: the editor opens pre-filled with the current value
    // ("2"), so typing without clearing would append ("22.5").
    await input.press('ControlOrMeta+A');
    await input.pressSequentially('2.5', { delay: 20 });
    await expect(input).toHaveValue('2.5');

    await input.press('Enter');
    await expect(input).toBeHidden();
    await expect(distCell).toContainText('2.5000');
  });

  test('typed digits appear in the distributions-per-year editor and commit on Enter (Story 37.3)', async ({
    page,
  }) => {
    const row = getRowBySymbol(page, symbols[0]);
    const distYearCell = row.locator(
      '[data-testid^="distributions-per-year-cell-"]',
    );

    // AC #3: the editable cell exists by the testid binding added in
    // Story 37.2 and shows the seeded value (seed-universe-e2e-data:
    // symbols[0] distributions_per_year = 4).
    await expect(distYearCell).toBeVisible({ timeout: 10000 });
    await expect(distYearCell).toContainText('4');

    // Open the editor by clicking the display cell.
    await distYearCell.click();
    // Scoped to the row: the editor input replaces the display, and the
    // testid is unique per column (dms-editable-cell renders
    // `<testIdFieldName>-input` while editing).
    const input = row.locator(
      'input[data-testid="distributions-per-year-input"]',
    );
    await expect(input).toBeVisible();

    // Select-all first: the editor opens pre-filled with the current value
    // ("4"), so typing without clearing would append ("412").
    await input.press('ControlOrMeta+A');

    // Type one character at a time — fill() would bypass the per-keystroke
    // input path this story exists to verify.
    await input.pressSequentially('12', { delay: 20 });
    await expect(input).toHaveValue('12');

    // Commit with Enter: edit mode closes and the cell shows the new value.
    // Column format="number" renders via String(value), so the committed
    // text is exactly "12" (no decimals, no currency symbol).
    await input.press('Enter');
    await expect(input).toBeHidden();
    await expect(distYearCell).toContainText('12');
  });
});
