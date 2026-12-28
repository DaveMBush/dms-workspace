import { expect, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';
import { seedOpenPositionsE2eData } from './helpers/seed-open-positions-e2e-data.helper';
import { settle } from './helpers/settle.helper';

/**
 * Story 39.2 — E2E proof that the inline cell editors are flat and borderless.
 *
 * Covers Tasks 1–2 (spec scaffold + flat-styling assertions) of AC #1. The
 * behavior-intact tests (AC #2/#3) and the firefox run are separate tasks.
 *
 * Styling under test ships in Story 39.1 (component SCSS only, no markup
 * change): the MDC notched outline is display:none, the input borders are
 * removed, and the global `:focus-visible` ring from `styles.scss` (167–196,
 * `outline: 2px solid #1976d2 !important`) is suppressed locally with
 * `!important` overrides.
 *
 * Focus strategy (AC #1 bullet 4): the component's startEdit() focuses the
 * input programmatically via setTimeout, which may not trigger
 * `:focus-visible`. A real keyboard interaction (`Home`) is sent to the
 * input before reading computed styles so the assertion exercises the
 * real focus path the global ring rule targets.
 *
 * Row handling follows `editable-cell-typing.spec.ts`: the shared SQLite
 * test database accumulates rows across runs, so rows are selected by
 * unique Date.now()-suffixed symbol, never by index.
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

/**
 * Read the computed-style facts the flat-styling assertions need. One
 * evaluate call returns every measurement so the assertions below stay
 * linear (no sonarjs/cognitive-complexity growth).
 *
 * Scoped to the owning body cell (a JS handle), not the whole row: a row
 * hosts several editors (buy, buyDate, quantity, sell, sellDate), so a
 * row-scoped querySelector could match a different editor's field/input.
 */
async function readEditorStyling(
  input: import('playwright').Locator,
): Promise<{
  editorWidth: number;
  cellContentWidth: number;
  borderLeft: string;
  borderRight: string;
  borderTop: string;
  borderBottom: string;
  notchedOutlineCount: number;
  notchedOutlineDisplay: string;
  notchedOutlinePaintedWidth: number;
  notchedOutlinePaintedHeight: number;
  wrapperBorderStyle: string;
  wrapperBorderLeftWidth: string;
  wrapperBorderTopWidth: string;
  outlineStyle: string;
  outlineWidth: string;
  boxShadow: string;
  activeElementIsInput: boolean;
}> {
  // Resolve the owning body cell from the input first: the row hosts
  // several editors (buy, buyDate, quantity, sell, sellDate), so a
  // row-scoped querySelector could match a different editor's field/input.
  const cell = await input.evaluateHandle(function resolveOwningCell(el) {
    return el.closest('.dms-body-cell');
  });

  return cell.evaluate(function measureFlatStyling(root: Element | null) {
    if (!root) {
      throw new Error('owning body cell not found');
    }
    const field = root.querySelector<HTMLElement>('.edit-field');
    const inputEl = root.querySelector<HTMLInputElement>('input');
    if (!field || !inputEl) {
      throw new Error('editor field or input not found');
    }
    const inputStyles = getComputedStyle(inputEl);

    // The editor lives inside the body cell. Material renders cells as
    // <mat-cell> (not <td>), carrying the .dms-body-cell class; closest()
    // from the input finds it regardless of the editor's wrappers, and it
    // must be the same cell the handle was resolved from.
    const owningCell = inputEl.closest('.dms-body-cell');
    if (owningCell !== root) {
      throw new Error('input does not belong to the measured cell');
    }
    const cellStyles = getComputedStyle(owningCell);
    const cellContentWidth =
      owningCell.clientWidth -
      (parseFloat(cellStyles.paddingLeft) || 0) -
      (parseFloat(cellStyles.paddingRight) || 0);

    let notchedOutlineCount = 0;
    let notchedOutlineDisplay = 'absent';
    let notchedOutlinePaintedWidth = 0;
    let notchedOutlinePaintedHeight = 0;
    const outline = field.querySelector('.mdc-notched-outline');
    if (outline) {
      const outlineRect = outline.getBoundingClientRect();
      notchedOutlineCount = 1;
      notchedOutlineDisplay = getComputedStyle(outline).display;
      notchedOutlinePaintedWidth = outlineRect.width;
      notchedOutlinePaintedHeight = outlineRect.height;
    }

    let wrapperBorderStyle = 'none';
    let wrapperBorderLeftWidth = '0px';
    let wrapperBorderTopWidth = '0px';
    const wrapper = field.querySelector('.mat-mdc-text-field-wrapper');
    if (wrapper) {
      const wrapperStyles = getComputedStyle(wrapper);
      wrapperBorderStyle = wrapperStyles.borderStyle;
      wrapperBorderLeftWidth = wrapperStyles.borderLeftWidth;
      wrapperBorderTopWidth = wrapperStyles.borderTopWidth;
    }

    return {
      editorWidth: field.getBoundingClientRect().width,
      cellContentWidth,
      borderLeft: inputStyles.borderLeftWidth,
      borderRight: inputStyles.borderRightWidth,
      borderTop: inputStyles.borderTopWidth,
      borderBottom: inputStyles.borderBottomWidth,
      notchedOutlineCount,
      notchedOutlineDisplay,
      notchedOutlinePaintedWidth,
      notchedOutlinePaintedHeight,
      wrapperBorderStyle,
      wrapperBorderLeftWidth,
      wrapperBorderTopWidth,
      outlineStyle: inputStyles.outlineStyle,
      outlineWidth: inputStyles.outlineWidth,
      boxShadow: inputStyles.boxShadow,
      activeElementIsInput: document.activeElement === inputEl,
    };
  });
}

test.describe('Editable cell flat, borderless styling (Story 39.2)', () => {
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
    // No symbol filter here (mirrors editable-cell-typing.spec.ts): the
    // server-side filter would drop the target rows. Unique Date.now()-suffixed
    // symbols + getRowBySymbol keep each test's row unambiguous.
  });

  test('numeric editor fills its cell with no border, no outline box, and no focus ring (AC #1)', async ({
    page,
  }) => {
    // symbols[1] is the typing spec's proven row (seeded buy = 25). No value
    // is typed here, so no state is mutated for other suites.
    const row = getRowBySymbol(page, symbols[1]);
    const buyCell = row.locator('[data-testid="editable-buy-price"]');
    await expect(buyCell).toBeVisible({ timeout: 10000 });

    // Subtask 1.2: open the numeric editor by clicking the display span.
    await buyCell.click();
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await expect(input).toBeVisible();

    // Subtask 2.4 prep: a REAL keyboard interaction so the element is
    // focus-visible and the global `:focus-visible` ring rule actually
    // applies (the component's own setTimeout(focus, 0) is programmatic).
    // Home only moves the caret; it never changes the value.
    await input.press('Home');

    const styling = await readEditorStyling(input);
    expect(styling.activeElementIsInput).toBe(true);

    // Subtask 2.1: the mat-form-field fills the cell's content box — AC #1
    // bullet 1 is directional: "the editor's mat-form-field (.edit-field)
    // width is >= the cell's content width (fills the cell — allow a small
    // rounding tolerance)". An absolute-difference check cannot hold: the
    // field's layout width legitimately exceeds the cell because the input's
    // intrinsic min-content width floors the flex item (.edit-container)
    // above the cell's 68px content box; the cell's overflow:hidden clips
    // the excess, so the editor covers the whole cell. "Fills the cell"
    // therefore means editorWidth >= cellContentWidth (±2px rounding).
    expect(styling.cellContentWidth).toBeGreaterThan(0);
    expect(
      styling.editorWidth,
      `editorWidth=${styling.editorWidth} cellContentWidth=${styling.cellContentWidth}`,
    ).toBeGreaterThanOrEqual(styling.cellContentWidth - 2);

    // Subtask 2.2: the input has no visible border on any side.
    expect(styling.borderLeft).toBe('0px');
    expect(styling.borderRight).toBe('0px');
    expect(styling.borderTop).toBe('0px');
    expect(styling.borderBottom).toBe('0px');

    // Subtask 2.3: the MDC notched outline is not painted, and the wrapper
    // has no visible border.
    if (styling.notchedOutlineCount > 0) {
      expect(styling.notchedOutlineDisplay).toBe('none');
      expect(styling.notchedOutlinePaintedWidth).toBe(0);
      expect(styling.notchedOutlinePaintedHeight).toBe(0);
    }
    // AC #1 bullet 3: "the wrapper has no visible border". Material 22 can
    // report `border-style: solid` on .mat-mdc-text-field-wrapper with
    // border-width 0px (verified in-browser: style=solid, left/top=0px),
    // which paints nothing — so assert the border is not PAINTED (all
    // widths 0px) rather than demanding a particular border-style name.
    expect(styling.wrapperBorderLeftWidth).toBe('0px');
    expect(styling.wrapperBorderTopWidth).toBe('0px');
    expect(
      styling.wrapperBorderStyle === 'none' ||
        (parseFloat(styling.wrapperBorderLeftWidth) === 0 &&
          parseFloat(styling.wrapperBorderTopWidth) === 0),
    ).toBe(true);

    // Subtask 2.4: focused input draws no outline and no box-shadow ring.
    expect(
      styling.outlineStyle === 'none' || styling.outlineWidth === '0px',
    ).toBe(true);
    expect(styling.boxShadow).toBe('none');
  });

  test('typed numeric value commits on Enter and display updates (AC #2)', async ({
    page,
  }) => {
    // symbols[0] (seeded buy = 100): distinct from every other row used in
    // this file and in editable-cell-typing.spec.ts (which mutates
    // symbols[1]/symbols[2]), so no cross-test state conflicts regardless
    // of file execution order.
    const row = getRowBySymbol(page, symbols[0]);
    const buyCell = row.locator('[data-testid="editable-buy-price"]');
    await expect(buyCell).toBeVisible({ timeout: 10000 });

    // Open the editor exactly like editable-cell-typing.spec.ts does.
    await buyCell.click();
    const input = row.locator('input[data-testid="editable-buy-price-input"]');
    await expect(input).toBeVisible();
    // Allow startEdit()'s setTimeout(0) programmatic focus to complete
    // before measuring (settle-helper pattern, never a fixed waitForTimeout
    // in the spec file itself).
    await settle(page, 150);

    // Cheap hardening: the same readEditorStyling helper used by the AC #1
    // test works for any buy-price input — assert the borderless styling
    // on THIS editor before typing, so the behavior test also pins AC #1
    // on the numeric path it drives.
    await input.press('Home');
    const styling = await readEditorStyling(input);
    expect(styling.borderLeft).toBe('0px');
    expect(styling.borderRight).toBe('0px');
    expect(styling.borderTop).toBe('0px');
    expect(styling.borderBottom).toBe('0px');

    // Proven commit flow from editable-cell-typing.spec.ts: select-all
    // first (the editor opens pre-filled), then per-keystroke typing —
    // fill() would bypass the per-keystroke input path.
    await input.press('ControlOrMeta+A');
    await input.pressSequentially('33.33', { delay: 20 });

    // Commit with Enter: edit mode closes and the cell shows the new
    // value in the currency format the typing spec proves ("$33.33" —
    // format="currency" renders $ and two decimals, cf. '$25.00' there).
    await input.press('Enter');
    await expect(input).toBeHidden();
    await expect(buyCell).toContainText('$33.33');
  });

  test('date editor opens borderless, commits typed date on Enter, display updates (AC #3)', async ({
    page,
  }) => {
    // symbols[1] (seeded buyDate = 2025-06-01). The typing spec never
    // touches buy dates, so this mutation is unique to this test.
    const row = getRowBySymbol(page, symbols[1]);
    const dateCell = row.locator('[data-testid="editable-buy-date"]');
    await expect(dateCell).toBeVisible({ timeout: 10000 });

    // Open the date editor by clicking the display span. The input lives
    // inside the row (the CDK overlay is only the calendar panel, not the
    // input), but a page-level locator is the proven pattern from
    // close-position-immediate-removal-107.spec.ts (editable-sell-date-picker)
    // and is robust either way.
    await dateCell.click();
    const dateInput = page.locator('[data-testid="editable-buy-date-picker"]');
    await expect(dateInput).toBeVisible({ timeout: 5000 });

    // AC #3: the date editor is borderless per AC #1. readEditorStyling is
    // editor-agnostic — it resolves the owning .dms-body-cell from the input
    // and queries .edit-field within it — so the same helper the AC #1 test
    // uses covers this editor, including the "no outline box" (notched
    // outline) and wrapper-border checks subtask 3.2 requires. The date
    // cell's startEdit() does NOT auto-focus the input (it only opens the
    // picker), so activeElementIsInput is deliberately not asserted here.
    const dateStyling = await readEditorStyling(dateInput);
    expect(dateStyling.borderLeft).toBe('0px');
    expect(dateStyling.borderRight).toBe('0px');
    expect(dateStyling.borderTop).toBe('0px');
    expect(dateStyling.borderBottom).toBe('0px');
    if (dateStyling.notchedOutlineCount > 0) {
      expect(dateStyling.notchedOutlineDisplay).toBe('none');
      expect(dateStyling.notchedOutlinePaintedWidth).toBe(0);
      expect(dateStyling.notchedOutlinePaintedHeight).toBe(0);
    }
    expect(dateStyling.wrapperBorderLeftWidth).toBe('0px');
    expect(dateStyling.wrapperBorderTopWidth).toBe('0px');
    expect(
      dateStyling.outlineStyle === 'none' || dateStyling.outlineWidth === '0px',
    ).toBe(true);
    expect(dateStyling.boxShadow).toBe('none');

    // Commit flow copied from close-position-immediate-removal-107.spec.ts:
    // fill() replaces the prefilled date in one shot (sanctioned for the
    // date input; the per-keystroke rationale in the typing spec is for
    // numeric editors), then Enter commits.
    await dateInput.fill('07/04/2026');
    await page.keyboard.press('Enter');
    await settle(page, 300);

    // Display updates in MM/DD/YYYY — the component's DatePipe('en-US')
    // format (editable-date-cell displayText$), same as the open-positions
    // template's `| date: 'MM/dd/yyyy'`.
    await expect(dateCell).toContainText('07/04/2026');
  });
});