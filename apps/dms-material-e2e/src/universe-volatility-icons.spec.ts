import { expect, test } from 'playwright/test';
import { seedVolatilityColumnE2eData } from './helpers/seed-volatility-column-base.helper';

/**
 * Regression spec (Story 31.3): the universe table renders its per-row
 * Vol and SVol volatility (risk-group) icons.
 *
 * The global-universe template renders a `<mat-icon>` in the Vol/SVol cell
 * only when row.volatilityLong / row.volatilityShort is one of the eight
 * volatility states (steady, increasing, decreasing, flat, volatile,
 * up-then-down, down-then-up, insufficient-history); otherwise the cell is
 * intentionally blank. A regressed or dropped icon binding in the template
 * leaves rows with no icon (or an empty `<mat-icon>`), so these tests assert:
 *
 * 1. At least one rendered row shows a visible, non-blank Vol icon and at
 *    least one shows a visible, non-blank SVol icon — the spec fails loudly
 *    if the binding regresses such that every cell is blank.
 * 2. Every rendered row that has volatility data (its Vol or SVol cell
 *    contains a mat-icon with an aria-label starting with "Volatility:" /
 *    "Short-Term Volatility:") renders BOTH its Vol and SVol mat-icon as
 *    visible and non-blank, and no such row has a blank Vol/SVol icon cell.
 *
 * DB isolation: this spec follows the existing dms-material-e2e per-spec
 * convention — seed a dedicated universe row in `test.beforeAll` with the
 * shared `seedVolatilityColumnE2eData` helper (volatility_long AND
 * volatility_short set to "steady", so both icons render), search for that
 * symbol (like volatility-visibility.spec.ts), and delete the seeded rows
 * in `test.afterAll` (same pattern as volatility-new-categories.spec.ts and
 * svol-column.spec.ts). No login step: Epic 30 removed the login screen, so
 * the spec navigates straight to `/global/universe` using the config's
 * default baseURL.
 *
 * The universe table uses CDK virtual scroll, so only a window of rows is
 * in the DOM at a time; assertions are made against those rendered rows.
 */

const ROW_SELECTOR = '.dms-body-row[role="row"]';
const RENDER_TIMEOUT = 15_000;

/** Serializable per-icon snapshot read from the DOM in one evaluate call. */
interface IconSnapshot {
  visible: boolean;
  ariaLabel: string | null;
  nonEmpty: boolean;
}

/** Serializable per-row snapshot read from the DOM in one evaluate call. */
interface RowSnapshot {
  symbol: string;
  vol: IconSnapshot | null;
  svol: IconSnapshot | null;
}

function describeIcon(icon: IconSnapshot | null): string {
  if (icon === null) {
    return 'no mat-icon rendered';
  }
  return `aria-label=${JSON.stringify(icon.ariaLabel)}, visible=${icon.visible}, nonEmpty=${icon.nonEmpty}`;
}

/**
 * Read the rendered body rows in a single DOM snapshot (CDK row recycling
 * cannot race a locator loop mid-read, mirroring the
 * assert-visible-rows-non-empty helper). A row "has volatility data" if its
 * Vol or SVol cell contains a mat-icon whose aria-label starts with the
 * corresponding prefix — all eight volatility states set an aria-label.
 *
 * Passed to `page.evaluate`, so the function must be fully self-contained:
 * no arguments, no references to module-scope values (the function source is
 * serialized and evaluated in the browser), and all selectors inlined as
 * locals.
 */
function collectRowSnapshots(): RowSnapshot[] {
  const rowSelector = '.dms-body-row[role="row"]';
  const volIconSelector = '.dms-body-cell[data-column="vol"] mat-icon';
  const svolIconSelector = '.dms-body-cell[data-column="svol"] mat-icon';
  const volPrefix = 'Volatility:';
  const svolPrefix = 'Short-Term Volatility:';

  /** Snapshot one Vol/SVol mat-icon: visibility, aria-label, non-blankness. */
  function snapshotIcon(
    row: Element,
    cellSelector: string,
    prefix: string,
  ): IconSnapshot | null {
    const icon = row.querySelector(cellSelector);
    if (icon === null) {
      return null;
    }
    const ariaLabel = icon.getAttribute('aria-label');
    return {
      visible: icon.checkVisibility({ checkOpacity: true }),
      ariaLabel,
      nonEmpty:
        ariaLabel !== null &&
        ariaLabel.startsWith(prefix) &&
        (icon.textContent ?? '').trim().length > 0,
    };
  }

  /** True when the cell's mat-icon carries the column's aria-label prefix. */
  function cellHasLabeledIcon(
    row: Element,
    cellSelector: string,
    prefix: string,
  ): boolean {
    return (
      row
        .querySelector(cellSelector)
        ?.getAttribute('aria-label')
        ?.startsWith(prefix) ?? false
    );
  }

  /**
   * Only classify rows as "with volatility data" when at least one of the
   * two columns carries a labeled icon; otherwise the cell is intentionally
   * blank by design and must not be asserted on.
   */
  function snapshotRow(row: Element): RowSnapshot {
    const symbol =
      row
        .querySelector('.dms-body-cell[data-column="symbol"]')
        ?.textContent?.trim() ?? '(unknown symbol)';
    const hasVolatilityData =
      cellHasLabeledIcon(row, volIconSelector, volPrefix) ||
      cellHasLabeledIcon(row, svolIconSelector, svolPrefix);
    return {
      symbol,
      vol: hasVolatilityData
        ? snapshotIcon(row, volIconSelector, volPrefix)
        : null,
      svol: hasVolatilityData
        ? snapshotIcon(row, svolIconSelector, svolPrefix)
        : null,
    };
  }

  return Array.from(document.querySelectorAll(rowSelector)).map(snapshotRow);
}

test.describe('Universe volatility icon rendering', function describeUniverseVolatilityIcons() {
  let cleanup: (() => Promise<void>) | undefined;
  let seededSymbol = '';

  test.beforeAll(async function seedVolatilityRow() {
    const result = await seedVolatilityColumnE2eData('E2EUNIVOLICONS', 'E2E-UNIVOLICONS-Acct-');
    seededSymbol = result.symbol;
    cleanup = result.cleanup;
  });

  test.afterAll(async function teardownSeededRow() {
    if (cleanup !== undefined) {
      await cleanup();
    }
  });

  test.beforeEach(async function navigateToUniverse({ page }) {
    // No login step: Epic 30 removed the login screen, so navigate
    // straight to the universe view with the config's default baseURL.
    await page.goto('/global/universe', {
      waitUntil: 'domcontentloaded',
      timeout: 45000,
    });
    await expect(page.locator('dms-base-table')).toBeVisible({
      timeout: RENDER_TIMEOUT,
    });
    await page.waitForSelector(ROW_SELECTOR, {
      timeout: RENDER_TIMEOUT,
    });
  });

  test('the seeded row shows a visible non-blank Vol and SVol icon', async function seededRowShowsNonBlankIcons({
    page,
  }) {
    // Search for the seeded symbol (same pattern as
    // volatility-visibility.spec.ts / volatility-new-categories.spec.ts) so
    // the seeded "steady" row is the rendered row, then assert both icons
    // are visible and non-blank (aria-labels "Volatility: steady" and
    // "Short-Term Volatility: steady").
    const searchInput = page.locator('input[placeholder="Search Symbol"]');
    await searchInput.fill(seededSymbol);

    const row = page
      .locator(ROW_SELECTOR)
      .filter({
        has: page.locator('.dms-body-cell[data-column="symbol"]', {
          hasText: seededSymbol,
        }),
      })
      .first();
    await expect(row).toBeVisible({ timeout: RENDER_TIMEOUT });

    const volIcon = row.locator(
      '.dms-body-cell[data-column="vol"] mat-icon',
    );
    const svolIcon = row.locator(
      '.dms-body-cell[data-column="svol"] mat-icon',
    );
    await expect(volIcon).toHaveAttribute('aria-label', 'Volatility: steady', {
      timeout: RENDER_TIMEOUT,
    });
    await expect(volIcon).toBeVisible();
    await expect(volIcon).toHaveText(/\S/, { timeout: RENDER_TIMEOUT });
    await expect(
      svolIcon,
    ).toHaveAttribute(
      'aria-label',
      'Short-Term Volatility: steady',
      { timeout: RENDER_TIMEOUT },
    );
    await expect(svolIcon).toBeVisible();
    await expect(svolIcon).toHaveText(/\S/, { timeout: RENDER_TIMEOUT });
  });

  test('at least one rendered row shows a visible non-blank Vol icon and one shows a visible non-blank SVol icon', async function atLeastOneRowShowsVisibleNonBlankIcons({
    page,
  }) {
    // Poll so the assertion fails loudly (with the last snapshot) if the
    // inline @switch binding regresses such that every Vol/SVol cell is
    // blank, rather than passing on an empty DOM read.
    let lastRows: RowSnapshot[] = [];
    await expect
      .poll(
        async function atLeastOneIconRendered() {
          lastRows = await page.evaluate(collectRowSnapshots);
          return (
            lastRows.some((row) => row.vol?.visible === true) &&
            lastRows.some((row) => row.svol?.visible === true)
          );
        },
        {
          message:
            'Expected at least one rendered universe row to show a ' +
            'visible non-blank Vol icon and one to show a visible ' +
            'non-blank SVol icon. A regressed icon binding would leave ' +
            'every cell blank.',
          timeout: RENDER_TIMEOUT,
        },
      )
      .toBe(true);

    // Report the observed icons (aria-labels) for diagnosis on failure.
    const icons = lastRows.flatMap((row) => [
      row.vol?.ariaLabel,
      row.svol?.ariaLabel,
    ]);
    expect(icons.length).toBeGreaterThan(0);
  });

  test('every rendered row with volatility data has a visible non-blank Vol and SVol icon — no blank icon cell', async function rowsWithVolatilityDataHaveNonBlankIcons({
    page,
  }) {
    // Collect a snapshot that includes at least one row with volatility
    // data; the seeded row guarantees one exists even though the live
    // universe may not otherwise carry volatility states.
    let rows: RowSnapshot[] = [];
    await expect
      .poll(
        async function collectRowsWithVolatilityData() {
          rows = await page.evaluate(collectRowSnapshots);
          return rows.filter((row) => row.vol !== null || row.svol !== null)
            .length;
        },
        {
          message:
            'Expected at least one rendered universe row with volatility ' +
            'data (a Vol or SVol mat-icon with the expected aria-label ' +
            'prefix).',
          timeout: RENDER_TIMEOUT,
        },
      )
      .toBeGreaterThan(0);

    // AC #2/#3: every row with volatility data must render BOTH its Vol
    // and SVol mat-icon as visible and non-blank. A dropped binding
    // yields no icon (null snapshot); a half-regressed one can render an
    // empty <mat-icon> (missing/empty aria-label or empty text). Rows
    // without volatility data are intentionally blank and skipped.
    const problems = rows
      .filter(
        (row) =>
          row.vol !== null &&
          (!row.vol.visible || !row.vol.nonEmpty || row.svol === null),
      )
      .map(
        (row) =>
          `Vol icon blank/missing on row "${row.symbol}": ${describeIcon(row.vol)}`,
      )
      .concat(
        rows
          .filter(
            (row) =>
              row.svol !== null &&
              (!row.svol.visible || !row.svol.nonEmpty || row.vol === null),
          )
          .map(
            (row) =>
              `SVol icon blank/missing on row "${row.symbol}": ${describeIcon(row.svol)}`,
          ),
      );

    expect(problems).toEqual([]);
  });
});