import { expect, Locator, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';

/**
 * Account Actions Overlay E2E Tests (Story 34.3)
 *
 * Story 34.2 moved the edit/delete action buttons out of the account row's
 * flex flow (`.action-buttons` is now `position: absolute` over the row, with
 * `opacity: 0` at rest and `opacity: 1` on `.account-item:hover`). This spec
 * guards that layout against regression:
 *
 * (a) A long account name renders unclipped — the name spans the full row
 *     width and shows no ellipsis truncation (a revert to the in-flow layout
 *     would reserve icon space and clip the name again; `toHaveText` alone
 *     cannot catch that because `textContent` stays intact under ellipsis).
 * (b) The edit/delete buttons are invisible at rest on an unhovered item
 *     (Playwright's `toBeHidden()` treats `opacity: 0` elements as visible,
 *     so this asserts the computed opacity instead — the suite's established
 *     convention for opacity-based invisibility, e.g.
 *     `universe-volatility-icons.spec.ts` `checkVisibility({ checkOpacity })`).
 * (c) Hovering the account item makes both buttons visible.
 * (d) Clicking edit still opens the inline `dms-node-editor` and typing works;
 *     the test cancels so no state is left behind.
 *
 * Test data: a unique (timestamp-suffixed) account is created through the UI
 * add-account flow (mirroring `accounts-crud.spec.ts`) and deleted through the
 * UI in `afterEach`, so the shared SQLite DB accumulates no rows.
 */

// ─── Measurement snapshot (serialized into the browser by page.evaluate) ────

/** Serializable geometry/opacity snapshot read from the DOM in one evaluate call. */
interface AccountRowMetrics {
  /** Full text of the account name element. */
  nameText: string;
  /** Rendered width of the name element. */
  nameClientWidth: number;
  /** Untruncated intrinsic width of the name element. */
  nameScrollWidth: number;
  /** Rendered width of the name's containing block (.account-content). */
  contentClientWidth: number;
  /** Whether the name's text-overflow ellipsis is currently engaged. */
  isEllipsized: boolean;
  /** Computed opacity of the edit button at read time. */
  editButtonOpacity: string;
  /** Computed opacity of the delete button at read time. */
  deleteButtonOpacity: string;
}

/**
 * Read the account row's geometry and button opacities in one DOM snapshot.
 * Must be fully self-contained (serialized and evaluated in the browser): no
 * module-scope references, all selectors inlined as locals.
 */
function readAccountRowMetrics(accountName: string): AccountRowMetrics | null {
  const items = document.querySelectorAll<HTMLElement>(
    '[data-testid="account-item"]',
  );
  for (const item of items) {
    const name = item.querySelector<HTMLElement>(
      '[data-testid="account-name"]',
    );
    if (name?.textContent?.trim() === accountName.trim()) {
      const editButton = item.querySelector<HTMLElement>(
        '[data-testid="edit-account-button"]',
      );
      const deleteButton = item.querySelector<HTMLElement>(
        '[data-testid="delete-account-button"]',
      );
      const content = item.querySelector<HTMLElement>('.account-content');
      return {
        nameText: name.textContent?.trim() ?? '',
        nameClientWidth: name.clientWidth,
        nameScrollWidth: name.scrollWidth,
        contentClientWidth: content ? content.clientWidth : -1,
        // An ellipsis is engaged when the intrinsic content is wider than the
        // rendered box — the exact regression signal of the in-flow layout.
        isEllipsized: name.scrollWidth > name.clientWidth,
        editButtonOpacity: editButton
          ? window.getComputedStyle(editButton).opacity
          : 'missing',
        deleteButtonOpacity: deleteButton
          ? window.getComputedStyle(deleteButton).opacity
          : 'missing',
      };
    }
  }
  return null;
}

// ─── Shared helpers (mirroring accounts-crud.spec.ts / account-selection.spec.ts) ───

/**
 * Wait for the accounts panel sidebar and its content to load.
 */
async function waitForAccountsPanel(page: Page): Promise<void> {
  await expect(page.locator('[data-testid="accounts-panel"]')).toBeVisible({
    timeout: 15000,
  });
  await page.waitForLoadState('networkidle', { timeout: 30000 });
  await Promise.race([
    page
      .locator('[data-testid="account-item"]')
      .first()
      .waitFor({ state: 'visible', timeout: 10000 })
      .catch(() => {
        /* ignore timeout */
      }),
    page
      .locator('[data-testid="add-account-button"]')
      .waitFor({ state: 'visible', timeout: 10000 }),
  ]);
}

/**
 * Create an account through the UI add-account flow and return its name.
 * The name is deliberately long enough that the pre-34.2 in-flow layout
 * (which reserved icon space) would have clipped it.
 */
async function createLongNamedAccount(page: Page): Promise<string> {
  const addButton = page.locator('[data-testid="add-account-button"]');
  await expect(addButton).toBeVisible({ timeout: 10000 });
  await addButton.click();

  const input = page.locator('[data-testid="node-editor-input"]');
  await expect(input).toBeVisible({ timeout: 5000 });

  const accountName = `Overlay E2E Long Name Account ${Date.now()}`;
  await input.fill(accountName);
  await input.press('Enter');

  // Wait for the account to appear in the list with its full name rendered.
  const newAccount = page
    .locator('[data-testid="account-item"]')
    .filter({ hasText: accountName });
  await expect(newAccount).toBeVisible({ timeout: 10000 });
  await expect(newAccount.locator('[data-testid="account-name"]')).toHaveText(
    accountName,
    { timeout: 10000 },
  );

  return accountName;
}

/**
 * Locate the account row by its unique name.
 */
function accountItemByName(page: Page, accountName: string): Locator {
  return page
    .locator('[data-testid="account-item"]')
    .filter({ hasText: accountName });
}

// ─── Test setup ──────────────────────────────────────────────────────────────

test.describe('Account Actions Overlay', () => {
  let accountName = '';

  test.beforeEach(async ({ page }) => {
    // Wide viewport before login: the main splitter computes its left-panel
    // pixel width ONCE at init from the container width (20%), so a narrow
    // default viewport would ellipsize the long test name regardless of the
    // overlay layout. 2560px matches the established spec convention
    // (universe-column-spread-fill.spec.ts).
    await page.setViewportSize({ width: 2560, height: 1080 });
    await login(page);
    await waitForAccountsPanel(page);
    accountName = await createLongNamedAccount(page);
  });

  test.afterEach(async ({ page }) => {
    // Clean up: delete the account so the shared SQLite DB accumulates no rows.
    if (!accountName) {
      return;
    }
    const item = accountItemByName(page, accountName);
    if ((await item.count()) === 0) {
      return;
    }
    await item.hover();
    const deleteButton = item.locator('[data-testid="delete-account-button"]');
    await expect(deleteButton).toBeVisible({ timeout: 5000 });
    await deleteButton.click();
    await expect(item).not.toBeVisible({ timeout: 10000 });
  });

  // ─── (a) Long name renders unclipped ──────────────────────────────────────

  test('long account name renders unclipped by the hidden action buttons', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    // The name must render its full text (guard against missing binding).
    await expect(item.locator('[data-testid="account-name"]')).toHaveText(
      accountName,
    );

    // The clipping regression signal: with the pre-34.2 in-flow layout the
    // name box shrinks by the reserved icon width and the ellipsis engages
    // (scrollWidth > clientWidth). The overlay layout must not truncate a
    // name that fits the row — and the name (flex: 1) must span the full
    // .account-content width, since the action buttons are overlaid out of
    // flow and reserve no space.
    const metrics = await page.evaluate(readAccountRowMetrics, accountName);
    expect(
      metrics,
      `Account row for "${accountName}" was not found in the accounts list`,
    ).not.toBeNull();
    if (metrics === null) {
      return; // Unreachable — keeps the null-check narrowing above.
    }
    expect(metrics.nameText).toBe(accountName);
    expect(
      metrics.isEllipsized,
      `Account name is ellipsis-clipped: scrollWidth ${metrics.nameScrollWidth} > clientWidth ${metrics.nameClientWidth}`,
    ).toBe(false);
    // Overlay invariant: the name's rendered box spans the full content width
    // (2px slack for sub-pixel rounding). A revert to in-flow buttons would
    // shrink it by the reserved icon width.
    expect(
      metrics.nameClientWidth,
      `Account name box (${metrics.nameClientWidth}px) does not span the content width (${metrics.contentClientWidth}px)`,
    ).toBeGreaterThanOrEqual(metrics.contentClientWidth - 2);
  });

  // ─── (b) Buttons invisible at rest on unhovered item ──────────────────────

  test('edit and delete buttons are invisible at rest on an unhovered account item', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    // Playwright's toBeHidden() treats opacity-0 elements as visible (they are
    // in the DOM with layout), so the suite asserts computed opacity instead —
    // the established convention for opacity-based invisibility (see
    // universe-volatility-icons.spec.ts checkVisibility({ checkOpacity })).
    const restMetrics = await page.evaluate(readAccountRowMetrics, accountName);
    expect(
      restMetrics,
      `Account row for "${accountName}" was not found in the accounts list`,
    ).not.toBeNull();
    if (restMetrics === null) {
      return; // Unreachable — keeps the null-check narrowing above.
    }
    expect(restMetrics.editButtonOpacity).toBe('0');
    expect(restMetrics.deleteButtonOpacity).toBe('0');
  });

  // ─── (c) Hover reveals both buttons ───────────────────────────────────────

  test('hovering the account item reveals the edit and delete buttons', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    await item.hover();

    const editButton = item.locator('[data-testid="edit-account-button"]');
    const deleteButton = item.locator('[data-testid="delete-account-button"]');

    // Both buttons stay in the DOM for testids/a11y; opacity transitions
    // 0 → 1 over 0.2s, so poll until the computed opacity settles.
    await expect
      .poll(
        async () => {
          const metrics = await page.evaluate(
            readAccountRowMetrics,
            accountName,
          );
          return {
            edit: metrics?.editButtonOpacity ?? 'missing',
            delete: metrics?.deleteButtonOpacity ?? 'missing',
          };
        },
        {
          message: 'action buttons should reach opacity 1 on hover',
          timeout: 5000,
        },
      )
      .toEqual({ edit: '1', delete: '1' });

    await expect(editButton).toBeVisible();
    await expect(deleteButton).toBeVisible();
  });

  // ─── (d) Edit still works through the overlay ─────────────────────────────

  test('clicking edit opens the inline editor and typing works, then cancels', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });
    await item.hover();

    const editButton = item.locator('[data-testid="edit-account-button"]');
    await expect(editButton).toBeVisible({ timeout: 5000 });
    await editButton.click();

    // The inline dms-node-editor replaces the row; its input is visible and
    // prefilled with the account name.
    const input = page.locator('[data-testid="node-editor-input"]');
    await expect(input).toBeVisible({ timeout: 5000 });
    await expect(input).toHaveValue(accountName);

    // Typing works through the overlay.
    const typedName = `${accountName} Edited`;
    await input.fill(typedName);
    await expect(input).toHaveValue(typedName);

    // Cancel (Escape) so the spec leaves no state behind.
    await input.press('Escape');
    await expect(input).not.toBeVisible({ timeout: 5000 });

    // Name unchanged after cancel.
    await expect(
      accountItemByName(page, accountName).locator(
        '[data-testid="account-name"]',
      ),
    ).toHaveText(accountName);
  });
});
