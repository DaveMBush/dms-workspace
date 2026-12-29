import { expect, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';
import { seedOpenPositionsE2eData } from './helpers/seed-open-positions-e2e-data.helper';
import { seedUniverseE2eData } from './helpers/seed-universe-e2e-data.helper';

/**
 * Story 40.3 Task 1 — width-measuring e2e spec for the 100%-wide, flat
 * inline cell editors (numeric `dms-editable-cell` and date
 * `dms-editable-date-cell`).
 *
 * Why width is measured here: Story 40.1 recorded that jsdom cannot do
 * layout, so its unit tests cannot prove the editors fill their cell.
 * This spec is the primary (and browser-level) geometry verification:
 * the editor field's rendered width must equal its cell's width within
 * a 1px tolerance for both editor types. The reverted Epic 39 spec only
 * checked outline/focus styling and never measured width — those checks
 * are NOT reused; the flat-styling assertions below (AC #3) are written
 * fresh against the current Story 40.2 implementation.
 */

const WIDTH_TOLERANCE_PX = 1;

/**
 * Assert the editor input's rendered width equals its cell's width within
 * ±1px, and that the styling is flat: no input border, no visible outline
 * box, and a focused input with computed outline-style: none /
 * outline-width: 0px (the global focus-visible rule is intentionally
 * suppressed inside these editors only).
 *
 * `cell` must be a row-scoped locator on the body cell (mat-cell) that
 * hosts the editor — the cell box is the geometry reference.
 */
async function expectFlatFullWidthEditor(
  cell: ReturnType<Page['locator']>,
  input: ReturnType<Page['locator']>,
): Promise<void> {
  // Geometry: compare the input's box against the cell's CONTENT box
  // (cell box minus its left/right padding). The editor must fill the
  // cell's full available width — the cell's own padding is the deliberate
  // inset, and the editor carries no min-width floor of its own, so the
  // equality is strict (±1px) for narrow and wide columns alike.
  const geometry = await cell.evaluate((cellEl) => {
    const cellRect = cellEl.getBoundingClientRect();
    const cs = window.getComputedStyle(cellEl);
    const contentWidth =
      cellRect.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const inputEl = cellEl.querySelector('input');
    const inputWidth = inputEl ? inputEl.getBoundingClientRect().width : -1;
    return { contentWidth, inputWidth };
  });
  expect(geometry.inputWidth).toBeGreaterThan(0);
  expect(
    Math.abs(geometry.inputWidth - geometry.contentWidth),
  ).toBeLessThanOrEqual(WIDTH_TOLERANCE_PX);

  const styles = await input.evaluate((el) => {
    const cs = window.getComputedStyle(el);
    return {
      borderTopWidth: cs.borderTopWidth,
      borderBottomWidth: cs.borderBottomWidth,
      borderLeftWidth: cs.borderLeftWidth,
      borderRightWidth: cs.borderRightWidth,
    };
  });
  for (const border of Object.values(styles)) {
    expect(border).toBe('0px');
  }

  // No visible outline box on the editor field while unfocused: the MDC
  // notched outline (the only visible outline box) is hidden by the flat
  // styling.
  await expect(
    input
      .locator('xpath=ancestor::mat-form-field[1]')
      .locator('.mdc-notched-outline'),
  ).toBeHidden();

  // Focused input has no outline (computed outline-style: none /
  // outline-width: 0px).
  await input.focus();
  const focusStyles = await input.evaluate((el) => {
    const cs = window.getComputedStyle(el);
    return { outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth };
  });
  expect(
    focusStyles.outlineStyle === 'none' || focusStyles.outlineWidth === '0px',
  ).toBe(true);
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

// ─── Open Positions: numeric (buy price) and date (buy date) editors ─────────

test.describe('Editable cell flat full width - Open Positions (Story 40.3)', () => {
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

  test('numeric buy-price editor fills the cell, renders flat, and commits on Enter (AC #1, #2, #3, #4)', async ({
    page,
  }) => {
    // Uses symbols[1] (seeded buy = 25) to avoid depending on state mutated
    // by other tests in this file.
    const symbol = symbols[1];
    const row = getRowBySymbol(page, symbol);
    const cell = row.locator('[data-testid="editable-buy-price"]');
    await expect(cell).toBeVisible({ timeout: 10000 });

    await cell.click();
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await expect(input).toBeVisible();

    await expectFlatFullWidthEditor(
      row.locator('.dms-body-cell[data-column="buy"]'),
      input,
    );

    // AC #4: styling-only change — typing still commits on Enter.
    await input.press('ControlOrMeta+A');
    await input.pressSequentially('12.34', { delay: 20 });
    await expect(input).toHaveValue('12.34');
    await input.press('Enter');
    await expect(input).toBeHidden();
    await expect(cell).toContainText('$12.34');
  });

  test('date buy-date editor fills the cell and renders flat (AC #1, #2, #3)', async ({
    page,
  }) => {
    // Uses symbols[2] (seeded buyDate = 2025-03-10).
    const symbol = symbols[2];
    const row = getRowBySymbol(page, symbol);
    const cell = row.locator('[data-testid="editable-buy-date"]');
    await expect(cell).toBeVisible({ timeout: 10000 });

    await cell.click();
    const input = row.locator('input[data-testid="editable-buy-date-picker"]');
    await expect(input).toBeVisible();

    await expectFlatFullWidthEditor(
      row.locator('.dms-body-cell[data-column="buyDate"]'),
      input,
    );

    // Escape cancels the edit without mutating the seeded date.
    await input.press('Escape');
    await expect(input).toBeHidden();
    await expect(cell).toContainText('03/10/2025');
  });
});

// ─── Global Universe: numeric (distribution) and date (ex-date) editors ──────

test.describe('Editable cell flat full width - Global Universe (Story 40.3)', () => {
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

  test('numeric distribution editor fills the cell, renders flat, and commits on Enter (AC #1, #2, #3, #4)', async ({
    page,
  }) => {
    // Seeded distribution = 2.0 (decimalFormat "1.4-4" renders "2.0000").
    const row = getRowBySymbol(page, symbols[0]);
    const cell = row.locator('[data-testid^="distribution-cell-"]');
    await expect(cell).toBeVisible({ timeout: 10000 });

    await cell.click();
    const input = row.locator('input[data-testid="distribution-input"]');
    await expect(input).toBeVisible();

    await expectFlatFullWidthEditor(
      row.locator('.dms-body-cell[data-column="distribution"]'),
      input,
    );

    // AC #4: styling-only change — typing still commits on Enter.
    await input.press('ControlOrMeta+A');
    await input.pressSequentially('2.5', { delay: 20 });
    await expect(input).toHaveValue('2.5');
    await input.press('Enter');
    await expect(input).toBeHidden();
    await expect(cell).toContainText('2.5000');
  });

  test('date ex-date editor fills the cell and renders flat (AC #1, #2, #3)', async ({
    page,
  }) => {
    // Seeded ex_date = 2026-06-15 for symbols[0].
    const row = getRowBySymbol(page, symbols[0]);
    const cell = row.locator('[data-testid^="ex-date-cell-"]');
    await expect(cell).toBeVisible({ timeout: 10000 });

    await cell.click();
    const input = row.locator('input[data-testid="ex-date-picker"]');
    await expect(input).toBeVisible();

    await expectFlatFullWidthEditor(
      row.locator('.dms-body-cell[data-column="ex_date"]'),
      input,
    );

    // Escape cancels the edit without mutating the seeded date.
    await input.press('Escape');
    await expect(input).toBeHidden();
    await expect(cell).toContainText('06/15/2026');
  });
});
