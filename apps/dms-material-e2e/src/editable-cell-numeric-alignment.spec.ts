import { expect, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';
import { seedOpenPositionsE2eData } from './helpers/seed-open-positions-e2e-data.helper';
import { seedUniverseE2eData } from './helpers/seed-universe-e2e-data.helper';

/**
 * Story 42.3 — real-layout-engine proof of the numeric editor
 * right-alignment contract (Story 42.2's SCSS fix:
 * `.edit-field ::ng-deep input.mat-mdc-input-element { text-align: right; }`
 * in editable-cell.component.scss).
 *
 * Why this lives in e2e: jsdom has no layout engine, so the Story 42.1 unit
 * spec could only lock the contract at the SCSS source level. This spec
 * measures computed `text-align` in Chromium/Firefox and proves the
 * display→edit transition, not just the static edit state:
 *
 * 1. Numeric/currency cells (Universe `distribution` decimal, Open Positions
 *    `buy` currency) render right-aligned in display mode (inherited from
 *    base-table's `.dms-body-cell--numeric`), and the edit-mode input stays
 *    right-aligned (AC #1).
 * 2. The date editor (Universe `ex_date`) stays left-aligned — the 42.2
 *    numeric rule is scoped under `.edit-field` of `dms-editable-cell`, so
 *    the date editor must NOT regress to right alignment (AC #2).
 *
 * Conventions (navigation, cell selection, edit-mode triggering, sort-state
 * cleanup) follow editable-cell-flat-width.spec.ts from Epic 40. No fixed
 * waits — all assertions auto-wait.
 */

/**
 * Normalize the computed `text-align` keyword across engines: Chromium and
 * Firefox report the author-specified keyword (`start`/`end`) or the resolved
 * one (`left`/`right`) depending on where the value comes from (UA default vs
 * author rule), so both spellings map to one of two canonical buckets. Any
 * other value (e.g. `center`) is returned as-is so a wrong alignment fails
 * with a readable message.
 */
function normalizeTextAlign(value: string): string {
  if (value === 'start' || value === 'left') {
    return 'left';
  }
  if (value === 'end' || value === 'right') {
    return 'right';
  }
  return value;
}

async function getNormalizedTextAlign(
  locator: ReturnType<Page['locator']>,
): Promise<string> {
  const value = await locator.evaluate((el) => {
    return window.getComputedStyle(el).textAlign;
  });
  return normalizeTextAlign(value);
}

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
 * Helper: locate the table row whose Symbol column contains `symbol`.
 */
function getRowBySymbol(
  page: Page,
  symbol: string,
): ReturnType<Page['locator']> {
  return page.locator('.dms-body-row[role="row"]').filter({
    has: page.locator('.dms-body-cell[data-column="symbol"]', {
      hasText: symbol,
    }),
  });
}

/**
 * Assert the full display→edit transition for a numeric cell: the display
 * value is right-aligned before editing, the edit-mode input stays
 * right-aligned, and canceling the edit restores the right-aligned display.
 *
 * `display` must be a cell-scoped locator on the `.display-value` span;
 * `inputTestId` is the edit-mode input's data-testid (row-unique, so a
 * page-scoped locator is unambiguous while editing).
 */
async function expectNumericRightAlignmentTransition(
  page: Page,
  display: ReturnType<Page['locator']>,
  inputTestId: string,
): Promise<void> {
  await expect(display).toBeVisible({ timeout: 10000 });
  // Display state: text-align: right is inherited from base-table's
  // .dms-body-cell--numeric rule on the hosting mat-cell.
  expect(await getNormalizedTextAlign(display)).toBe('right');

  await display.click();
  const input = page.locator(`input[data-testid="${inputTestId}"]`);
  await expect(input).toBeVisible();
  // Edit state: Story 42.2's rule keeps the input right-aligned.
  expect(await getNormalizedTextAlign(input)).toBe('right');

  // Escape cancels the edit; the display returns and is still right-aligned.
  await input.press('Escape');
  await expect(input).toBeHidden();
  await expect(display).toBeVisible();
  expect(await getNormalizedTextAlign(display)).toBe('right');
}

// ─── Global Universe: numeric (distribution) and date (ex-date) editors ──────

test.describe('Editable cell numeric alignment - Global Universe (Story 42.3)', () => {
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
    await expect(page.locator('dms-base-table')).toBeVisible({
      timeout: 15000,
    });
    await page.waitForSelector('.dms-body-row[role="row"]', { timeout: 15000 });
  });

  test('numeric distribution cell stays right-aligned through display→edit→cancel (AC #1)', async ({
    page,
  }) => {
    const row = getRowBySymbol(page, symbols[0]);
    const cell = row.locator('.dms-body-cell[data-column="distribution"]');
    await expect(cell).toBeVisible({ timeout: 10000 });
    // Seeded display testId pattern: 'distribution-cell-<rowIndex>'.
    const display = cell.locator(
      '.display-value[data-testid^="distribution-cell-"]',
    );

    await expectNumericRightAlignmentTransition(
      page,
      display,
      'distribution-input',
    );
  });

  test('date ex-date editor stays left-aligned, not right-aligned (AC #2)', async ({
    page,
  }) => {
    // Seeded ex_date = 2026-06-15 for symbols[0].
    const row = getRowBySymbol(page, symbols[0]);
    const cell = row.locator('.dms-body-cell[data-column="ex_date"]');
    const display = cell.locator(
      '.display-value[data-testid^="ex-date-cell-"]',
    );
    await expect(display).toBeVisible({ timeout: 10000 });

    await display.click();
    const input = row.locator('input[data-testid="ex-date-picker"]');
    await expect(input).toBeVisible();
    // The date editor must NOT inherit the numeric right-alignment: no
    // author text-align rule applies to it, so it renders at the UA default
    // (start/left).
    expect(await getNormalizedTextAlign(input)).toBe('left');

    // Escape cancels the edit without mutating the seeded date.
    await input.press('Escape');
    await expect(input).toBeHidden();
    await expect(display).toContainText('06/15/2026');
  });
});

// ─── Open Positions: numeric (buy price, currency) editor ────────────────────

test.describe('Editable cell numeric alignment - Open Positions (Story 42.3)', () => {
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
    await expect(
      page.locator('[data-testid="open-positions-table"]'),
    ).toBeVisible({ timeout: 15000 });
    await page.waitForSelector('.dms-body-row[role="row"]', { timeout: 15000 });
  });

  test('numeric buy-price (currency) cell stays right-aligned through display→edit→cancel (AC #1)', async ({
    page,
  }) => {
    // Uses symbols[1] (seeded buy = 25) to avoid depending on state mutated
    // by other tests in this file.
    const row = getRowBySymbol(page, symbols[1]);
    const cell = row.locator('.dms-body-cell[data-column="buy"]');
    await expect(cell).toBeVisible({ timeout: 10000 });
    const display = cell.locator(
      '.display-value[data-testid="editable-buy-price"]',
    );

    await expectNumericRightAlignmentTransition(
      page,
      display,
      'editable-buy-price-input',
    );
  });
});
