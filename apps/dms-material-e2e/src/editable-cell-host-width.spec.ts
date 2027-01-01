import { expect, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';
import { seedOpenPositionsE2eData } from './helpers/seed-open-positions-e2e-data.helper';

/**
 * Story 41.3 Task 1 — host-width e2e spec: the editor host element itself
 * (`dms-editable-cell` for numeric, `dms-editable-date-cell` for date) must
 * fill its containing `mat-cell.dms-body-cell` content box in edit mode.
 *
 * Why the HOST is measured, not the input: Epic 40's e2e
 * (editable-cell-flat-width.spec.ts) measured the INPUT. In a ~180px-wide
 * column Material's 180px infix min-content floor made a fit-content host
 * coincidentally equal the cell width, so the input equality passed even
 * though the host itself did not fill the cell — the false pass Story 41.3
 * exists to catch. The host is a flex item of the cell (the cell is a flex
 * container via MDC's `display: flex` on .mat-mdc-cell), so its width only
 * equals the cell content width when the host carries `width: 100%`
 * (`min-width: 0` alone leaves it fit-content, floored by the infix).
 *
 * Covers:
 *  - AC #1: numeric host width == cell content width in the default layout.
 *  - AC #2: date host width == cell content width (regression lock — the
 *    date host already carries width: 100%).
 *  - AC #3: narrow-column case (cell content width < Material's 180px infix
 *    floor) — the host still fills the cell and is not clipped. The Open
 *    Positions Buy column is the narrow case: no explicit width
 *    (base-table DEFAULT_COLUMN_WIDTH = 100px), content box ~68px after
 *    16px side padding. The task permits resizing the browser viewport
 *    (done for AC #3); no e2e spec uses a runtime column-width mechanism
 *    (none exists).
 */

const WIDTH_TOLERANCE_PX = 1;

/**
 * Assert the editor host element fills its cell's CONTENT box (cell box
 * minus left/right padding) within ±1px, and that the host is not clipped:
 * its right edge must stay within the cell's content-box right edge
 * (cellRect.right − padRight).
 */
async function expectHostFillsCell(
  cell: ReturnType<Page['locator']>,
  hostSelector: string,
): Promise<void> {
  const geometry = await cell.evaluate((cellEl, selector) => {
    const cellRect = cellEl.getBoundingClientRect();
    const cs = window.getComputedStyle(cellEl);
    const padLeft = parseFloat(cs.paddingLeft);
    const padRight = parseFloat(cs.paddingRight);
    const contentWidth = cellRect.width - padLeft - padRight;
    const hostEl = cellEl.querySelector(selector);
    if (!hostEl) {
      return { contentWidth, hostWidth: -1, overflowPx: -1 };
    }
    const hostRect = hostEl.getBoundingClientRect();
    const hostWidth = hostRect.width;
    // Positive means the host extends past the cell's content-box right
    // edge (clipped by the cell's overflow: hidden).
    const overflowPx = hostRect.right - (cellRect.right - padRight);
    return { contentWidth, hostWidth, overflowPx };
  }, hostSelector);

  expect(geometry.hostWidth).toBeGreaterThan(0);
  expect(
    Math.abs(geometry.hostWidth - geometry.contentWidth),
  ).toBeLessThanOrEqual(WIDTH_TOLERANCE_PX);
  expect(geometry.overflowPx).toBeLessThanOrEqual(WIDTH_TOLERANCE_PX);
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

test.describe('Editable cell host fills cell width (Story 41.3)', () => {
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

  /**
   * Navigate to the Open Positions table for the seeded account and wait
   * for body rows. Shared by beforeEach and the narrow-viewport test (which
   * resizes first, then re-navigates so the table re-lays out at the new
   * width).
   */
  async function openPositionsPage(page: Page): Promise<void> {
    await clearSortFilterState(page);
    await page.goto(`/account/${accountId}/open`);
    await expect(
      page.locator('[data-testid="open-positions-table"]'),
    ).toBeVisible({ timeout: 15000 });
    await page.waitForSelector('.dms-body-row[role="row"]', {
      timeout: 15000,
    });
  }

  test.beforeEach(async ({ page }) => {
    await login(page);
    await openPositionsPage(page);
  });

  test('numeric editor host fills the buy cell in the default layout (AC #1)', async ({
    page,
  }) => {
    // Uses symbols[1] (seeded buy = 25). The Buy column has no explicit
    // width (base-table DEFAULT_COLUMN_WIDTH = 100px), so its content box
    // is already narrower than Material's 180px input infix — exactly the
    // regime where a fit-content host would NOT fill the cell.
    const symbol = symbols[1];
    const row = getRowBySymbol(page, symbol);
    const display = row.locator('[data-testid="editable-buy-price"]');
    await expect(display).toBeVisible({ timeout: 10000 });

    await display.click();
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await expect(input).toBeVisible();

    const cell = row.locator('.dms-body-cell[data-column="buy"]');
    await expectHostFillsCell(cell, 'dms-editable-cell');

    // Escape cancels the edit without mutating the seeded value.
    await input.press('Escape');
    await expect(input).toBeHidden();
    await expect(display).toContainText('$25.00');
  });

  test('date editor host fills the buyDate cell (regression lock, AC #2)', async ({
    page,
  }) => {
    // Uses symbols[2] (seeded buyDate = 2025-03-10). The date host
    // (dms-editable-date-cell) already carries width: 100% in its host
    // styles; this test locks that behaviour so a future refactor cannot
    // regress it the way the numeric host did.
    const symbol = symbols[2];
    const row = getRowBySymbol(page, symbol);
    const display = row.locator('[data-testid="editable-buy-date"]');
    await expect(display).toBeVisible({ timeout: 10000 });

    await display.click();
    const input = row.locator('input[data-testid="editable-buy-date-picker"]');
    await expect(input).toBeVisible();

    const cell = row.locator('.dms-body-cell[data-column="buyDate"]');
    await expectHostFillsCell(cell, 'dms-editable-date-cell');

    // Escape cancels the edit without mutating the seeded date.
    await input.press('Escape');
    await expect(input).toBeHidden();
    await expect(display).toContainText('03/10/2025');
  });

  test('numeric editor host fills a narrowed buy cell (< 180px content width) without clipping (AC #3)', async ({
    page,
  }) => {
    // No runtime column-width mechanism exists in any e2e spec (the Open
    // Positions e2e uses none either), so the narrow case is forced by
    // resizing the browser viewport — the mechanism this task permits.
    // At 800px the Buy column's content box is guaranteed below Material's
    // 180px input-infix floor, whether the table shrinks its columns or
    // overflows horizontally (both leave Buy under 180px content width).
    await page.setViewportSize({ width: 800, height: 900 });
    await openPositionsPage(page);

    const symbol = symbols[1];
    const row = getRowBySymbol(page, symbol);
    const display = row.locator('[data-testid="editable-buy-price"]');
    await expect(display).toBeVisible({ timeout: 10000 });

    await display.click();
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await expect(input).toBeVisible();

    const cell = row.locator('.dms-body-cell[data-column="buy"]');

    // Precondition: this really is the narrow case Epic 40's e2e missed —
    // the cell content box must be narrower than Material's 180px input
    // infix, so a host floored by the infix cannot coincidentally match the
    // cell width the way it did in ~180px columns.
    const contentWidth = await cell.evaluate(function measureContentWidth(
      cellEl: Element,
    ): number {
      const cellRect = cellEl.getBoundingClientRect();
      const cs = window.getComputedStyle(cellEl);
      return (
        cellRect.width -
        parseFloat(cs.paddingLeft) -
        parseFloat(cs.paddingRight)
      );
    });
    expect(contentWidth).toBeLessThan(180);

    // The host must still fill the narrowed cell and stay unclipped.
    await expectHostFillsCell(cell, 'dms-editable-cell');

    await input.press('Escape');
    await expect(input).toBeHidden();
  });
});
