import { expect, Locator, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';
import { seedAccount } from './helpers/seed-account.helper';

/**
 * Story 38.3 Task 2 — account-list select-vs-edit e2e spec (AC #2).
 *
 * Asserts the account-list interaction rule that Story 38.2 established at
 * unit level:
 *   - clicking the account name (`.account-name` /
 *     `[data-testid="account-name"]`, which lives inside the routerLink
 *     anchor `<a mat-list-item [routerLink]="['/account', account.id]">`)
 *     navigates to the account detail route and NO inline editor appears —
 *     `dms-node-editor` is not rendered (only `accounts-crud.spec.ts`'s
 *     add-account flow renders one, and that flow is not exercised here);
 *   - clicking `[data-testid="edit-account-button"]` opens the inline editor
 *     on the list item (the `<dms-node-editor>` with
 *     `data-testid="node-editor-input"`) and does NOT navigate — the URL
 *     keeps the route it was clicked from.
 *
 * Both assertions are made from the dashboard URL AND from an account-detail
 * URL, because the rule must hold wherever the list is shown.
 *
 * Testids in play (see apps/dms-material/src/app/accounts/account.html):
 *   account-name, edit-account-button, account-item, node-editor-input.
 *
 * No production code is touched by this verification story.
 */

// Seeded by beforeAll — a fresh account with trades so the detail route
// renders identically to the legacy shared "E2E Test Account".
let testAccountId = '';
let testAccountName = '';
let cleanup: (() => Promise<void>) | undefined;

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
      .catch(function ignoreError(): void {
        /* ignore timeout */
      }),
    page
      .locator('[data-testid="add-account-button"]')
      .waitFor({ state: 'visible', timeout: 10000 })
      .catch(function ignoreError(): void {
        /* ignore timeout */
      }),
  ]);
}

/**
 * Locate the account row by its unique name.
 */
function accountItemByName(page: Page, accountName: string): Locator {
  return page
    .locator('[data-testid="account-item"]')
    .filter({ hasText: accountName });
}

// ─── Test setup ───────────────────────────────────────────────────────────────

test.describe('Account list select-vs-edit (Story 38.3)', () => {
  test.beforeAll(async () => {
    const seeded = await seedAccount();
    testAccountId = seeded.accountId;
    // seed-account.helper.ts creates the account as
    // `E2E Seeded Account ${accountId}` (unique per spec via randomUUID).
    testAccountName = `E2E Seeded Account ${testAccountId}`;
    cleanup = seeded.cleanup;
  });

  test.afterAll(async () => {
    if (cleanup) {
      await cleanup();
    }
  });

  test.beforeEach(async ({ page }) => {
    await login(page);
    await waitForAccountsPanel(page);
  });

  // ─── Name click: select + navigate, no inline editor ────────────────────────

  test('clicking the account name navigates to the detail route and no inline editor is rendered (dashboard)', async ({
    page,
  }) => {
    // No editor anywhere on the accounts list before the click — this is the
    // baseline that makes the post-click absence assertion meaningful.
    await expect(page.locator('dms-node-editor')).toHaveCount(0);

    const item = accountItemByName(page, testAccountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    // Click the NAME element specifically (not the row) — the rule being
    // verified is about the routerLink anchor's name span.
    const name = item.locator('[data-testid="account-name"]');
    await expect(name).toHaveText(testAccountName);
    await name.click();

    // AC #2: navigates to the account detail route.
    await expect(page).toHaveURL(
      new RegExp(`/account/${testAccountId}`),
      { timeout: 15000 },
    );

    // AC #2: NO inline editor appears — `dms-node-editor` is not rendered.
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await expect(page.locator('dms-node-editor')).toHaveCount(0);
    await expect(
      page.locator('[data-testid="node-editor-input"]'),
    ).toHaveCount(0);
  });

  test('clicking the account name navigates to the detail route and no inline editor is rendered (already on detail route)', async ({
    page,
  }) => {
    // Start on the account detail route so the "does not open an editor"
    // rule is verified even when the list is shown from within an account.
    await page.goto(`/account/${testAccountId}`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });

    const item = accountItemByName(page, testAccountName);
    await expect(item).toBeVisible({ timeout: 10000 });
    const name = item.locator('[data-testid="account-name"]');
    await expect(name).toHaveText(testAccountName);
    await name.click();

    // AC #2: stays on (navigates to) the account detail route.
    await expect(page).toHaveURL(
      new RegExp(`/account/${testAccountId}`),
      { timeout: 15000 },
    );
    // AC #2: still NO inline editor.
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await expect(page.locator('dms-node-editor')).toHaveCount(0);
    await expect(
      page.locator('[data-testid="node-editor-input"]'),
    ).toHaveCount(0);
  });

  // ─── Edit button: opens inline editor, no navigation ────────────────────────

  test('clicking the edit button opens the inline editor on the list item and does not navigate (dashboard)', async ({
    page,
  }) => {
    // Record the pre-click URL: the edit button must not trigger navigation.
    const urlBeforeClick = page.url();

    const item = accountItemByName(page, testAccountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    // No editor before the click.
    await expect(page.locator('dms-node-editor')).toHaveCount(0);

    // The edit button is an overlay button inside the anchor row.
    const editButton = item.locator('[data-testid="edit-account-button"]');
    await expect(editButton).toBeVisible({ timeout: 10000 });
    await editButton.click();

    // AC #2: the inline editor opens on the list item.
    await expect(page.locator('dms-node-editor')).toHaveCount(1, {
      timeout: 10000,
    });
    const input = page.locator('[data-testid="node-editor-input"]');
    await expect(input).toBeVisible({ timeout: 10000 });
    await expect(input).toHaveValue(testAccountName);

    // AC #2: does NOT navigate — URL is unchanged.
    expect(page.url()).toBe(urlBeforeClick);
  });

  test('clicking the edit button opens the inline editor and does not navigate (already on detail route)', async ({
    page,
  }) => {
    // Start on the account detail route.
    await page.goto(`/account/${testAccountId}`);
    await page.waitForLoadState('networkidle', { timeout: 30000 });
    await waitForAccountsPanel(page);

    const urlBeforeClick = page.url();
    const item = accountItemByName(page, testAccountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    await expect(page.locator('dms-node-editor')).toHaveCount(0);

    const editButton = item.locator('[data-testid="edit-account-button"]');
    await expect(editButton).toBeVisible({ timeout: 10000 });
    await editButton.click();

    // AC #2: inline editor opens on the list item.
    await expect(page.locator('dms-node-editor')).toHaveCount(1, {
      timeout: 10000,
    });
    const input = page.locator('[data-testid="node-editor-input"]');
    await expect(input).toBeVisible({ timeout: 10000 });
    await expect(input).toHaveValue(testAccountName);

    // AC #2: does NOT navigate.
    expect(page.url()).toBe(urlBeforeClick);
  });
});