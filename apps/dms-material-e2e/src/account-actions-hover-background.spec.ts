import { expect, Locator, Page, test } from 'playwright/test';
import { login } from './helpers/login.helper';

/**
 * Account Actions Hover Background E2E Tests (Story 35.3, verification story).
 *
 * Story 35.2 painted the `.action-buttons` CONTAINER with the panel background
 * on hover (`&:hover .action-buttons { background: var(--dms-surface); }`) so
 * the edit/delete icons AND the 4px gap between them share one continuous
 * surface — the account-name text underneath can no longer show through the
 * seam on hover. This spec locks that behavior in; the regression it guards
 * against is a revert to per-button-only backgrounds (the gap goes transparent
 * again and name glyphs bleed through).
 *
 * Epic 34's account-actions-overlay.spec.ts already owns the unclipped name,
 * rest-invisibility, hover-reveal and edit-works coverage — this spec focuses
 * on the seam only:
 *
 * (a) The edit/delete buttons are invisible at rest on an unhovered item
 *     (computed opacity '0' — the suite's established convention, since
 *     Playwright's `toBeHidden()` treats opacity-0 elements as visible; see
 *     account-actions-overlay.spec.ts).
 * (b) Hovering the account item makes both buttons visible (computed opacity
 *     '1').
 * (c) While hovered, the `.action-buttons` container's computed
 *     `background-color` equals the Accounts panel's computed
 *     `background-color` — the container carries an opaque surface and it is
 *     the panel color (`var(--dms-surface)` resolved by comparison against
 *     `.accounts-container`). This catches both a missing background and a
 *     wrong color.
 * (d) No account-name text shows through the action-button area on hover,
 *     including the gap column between the two icons (AC #4).
 *
 * ── Test (d) implementation: differential screenshot comparison ─────────────
 * The suite has no PNG-decoding library (no pngjs/jimp/sharp), so the story's
 * simpler deterministic equivalent is used:
 *   1. Hover the row and screenshot the FULL `.action-buttons` bounding box
 *      (this box spans the 4px gap column between the two buttons and the
 *      icon-adjacent areas — nothing is excluded from the comparison).
 *   2. Without moving the mouse (screenshots do not move it, so the hover
 *      state is stable between captures), hide the account-name element via
 *      `visibility: hidden` — layout is preserved, so the row geometry and
 *      the captured clip box are identical — and screenshot the SAME clip box
 *      again, still hovered.
 *   3. Compare the two captures pixel-by-pixel inside the browser (base64
 *      data-URL → canvas → getImageData), asserting at most 4 differing pixels
 *      (anti-aliasing slack; the target is 0).
 * Rationale: with Story 35.2's opaque container strip, the name was already
 * hidden behind the strip, so both captures show the same flat surface + icons
 * and must be (near-)identical. If the container background regresses to
 * per-button-only, the transparent gap column shows the name glyphs in the
 * first capture; hiding the name removes those glyphs, the pixels change, and
 * the check fails — exactly the AC #4 regression signal.
 *
 * Conventions mirrored from account-actions-overlay.spec.ts: 2560x1080
 * viewport BEFORE login (the splitter computes the left-panel pixel width
 * once at init), `login(page)`, `waitForAccountsPanel` with the Promise.race +
 * `.catch(() => {})` losing branch, long-named account created via the
 * add-account UI flow with a `Date.now()` suffix (shared SQLite DB pollution
 * guard), and afterEach cleanup (hover → delete → assert row gone).
 */

interface ButtonRect {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface StripMetrics {
  /** `.action-buttons` computed background-color while hovered. */
  stripBackgroundColor: string;
  /** `.accounts-container` computed background-color (panel color reference). */
  panelBackgroundColor: string;
  /** `.action-buttons` client box in viewport coordinates (Playwright clip shape), for the clip shot. */
  stripRect: { x: number; y: number; width: number; height: number };
  /** The two buttons' client boxes, used to prove a gap column exists. */
  editRect: ButtonRect;
  deleteRect: ButtonRect;
  /** The account-name element's text, recorded for diagnostics. */
  nameText: string;
}

interface ButtonOpacitySnapshot {
  editButtonOpacity: string;
  deleteButtonOpacity: string;
}

/**
 * Snapshot the strip/panel colors and button geometry for one account row.
 * Fully self-contained (serialized and evaluated in the browser via
 * `page.evaluate`): no module-scope references and no helper calls, all
 * selectors inlined as locals. The row is located with `find()` (no explicit
 * loop) and every element is collected before a single guard, which keeps
 * cyclomatic complexity and block-nesting depth within the lint limits.
 */
function readStripMetrics(
  accountName: string,
): StripMetrics | null {
  const target = accountName.trim();
  const item = [...document.querySelectorAll<HTMLElement>(
    '[data-testid="account-item"]',
  )].find((candidate) =>
    candidate
      .querySelector<HTMLElement>('[data-testid="account-name"]')
      ?.textContent?.trim() === target,
  );
  if (!item) {
    return null;
  }
  const container = document.querySelector<HTMLElement>(
    '.accounts-container',
  );
  const strip = item.querySelector<HTMLElement>('.action-buttons');
  const editButton = item.querySelector<HTMLElement>(
    '[data-testid="edit-account-button"]',
  );
  const deleteButton = item.querySelector<HTMLElement>(
    '[data-testid="delete-account-button"]',
  );
  const name = item.querySelector<HTMLElement>(
    '[data-testid="account-name"]',
  );
  if (!container || !strip || !editButton || !deleteButton) {
    return null;
  }
  const stripBox = strip.getBoundingClientRect();
  const editBox = editButton.getBoundingClientRect();
  const deleteBox = deleteButton.getBoundingClientRect();
  return {
    stripBackgroundColor: window.getComputedStyle(strip).backgroundColor,
    panelBackgroundColor: window.getComputedStyle(
      container,
    ).backgroundColor,
    stripRect: {
      x: stripBox.left,
      y: stripBox.top,
      width: stripBox.width,
      height: stripBox.height,
    },
    editRect: {
      top: editBox.top,
      bottom: editBox.bottom,
      left: editBox.left,
      right: editBox.right,
    },
    deleteRect: {
      top: deleteBox.top,
      bottom: deleteBox.bottom,
      left: deleteBox.left,
      right: deleteBox.right,
    },
    nameText: name?.textContent?.trim() ?? '',
  };
}

/**
 * Snapshot the two buttons' computed opacities for one account row.
 * Self-contained, same pattern as `readAccountRowMetrics` in
 * account-actions-overlay.spec.ts.
 */
function readButtonOpacities(
  accountName: string,
): ButtonOpacitySnapshot | null {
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
      return {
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

// ─── Shared helpers (mirroring account-actions-overlay.spec.ts) ───────────────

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
 * The name is deliberately long (longer than the sibling spec's) so that, at
 * the 2560x1080 viewport, its glyphs extend well under the right-aligned
 * `.action-buttons` overlay — the precondition for the test (d) bleed check.
 */
async function createLongNamedAccount(page: Page): Promise<string> {
  const addButton = page.locator('[data-testid="add-account-button"]');
  await expect(addButton).toBeVisible({ timeout: 10000 });
  await addButton.click();

  const input = page.locator('[data-testid="node-editor-input"]');
  await expect(input).toBeVisible({ timeout: 5000 });

  const accountName = `Hover Background Strip Seam Test Account ${Date.now()}`;
  // The add-account editor opens pre-filled with "New Account" and focused
  // without selecting the text (node-editor.component.ts ngAfterViewInit).
  // If the fill races that pre-fill the keystrokes can append, persisting a
  // concatenated name ("New Account...") and intermittently poisoning this
  // spec's name assertions. Select-all first so the fill always replaces the
  // pre-filled default deterministically.
  await input.press('Control+a');
  await input.fill(accountName);
  await input.press('Enter');

  // The add-account node editor must be fully replaced by the static row
  // BEFORE asserting on the name. During the save/re-render transition the
  // row's textContent can momentarily carry the editor's placeholder prefix
  // ("New Account") concatenated with the new name; asserting while that
  // window is open intermittently observes the placeholder text. The row is
  // static only once the editor input is gone, so gate on that first (an
  // `expect(...).toBeHidden()` assertion, not a fixed wait — the
  // sonarjs/no-fixed-wait-in-tests rule applies to this spec).
  await expect(input).toBeHidden({ timeout: 10000 });

  // Even with the editor collapsed, the zoneless scheduler can leave the row
  // in a transition state where its name text is not yet the final account
  // name (observed: the row textContent briefly/long carries the optimistic
  // placeholder concatenated with the new name). Poll until a static row
  // renders the name verbatim, then assert canonically below.
  await waitForAccountNameToSettle(page, accountName);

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

/**
 * Read the rendered static account rows as `{ name } | null` (null = the
 * `@if` editor branch is active for that row). Used by
 * `waitForAccountNameToSettle`.
 */
function readStaticAccountNames(): Array<{ name: string } | null> {
  const items = document.querySelectorAll<HTMLElement>(
    '[data-testid="account-item"]',
  );
  return [...items].map((item) => {
    if (item.classList.contains('editing-item')) {
      return null;
    }
    const name = item.querySelector<HTMLElement>(
      '[data-testid="account-name"]',
    );
    return name ? { name: name.textContent?.trim() ?? '' } : null;
  });
}

/**
 * Wait until `accountName` is rendered verbatim in a STATIC (non-editing)
 * account row — i.e. the node editor has collapsed back to the
 * `<span data-testid="account-name">` row and the name equals the target
 * text. A single DOM read is racy during the add-account save transition:
 * the row textContent can briefly carry the optimistic placeholder
 * ("New Account") concatenated with the new name, and it can even stay
 * stuck in that shape for many seconds while the zoneless scheduler keeps
 * re-rendering the editor branch. Polling with a small delay between checks
 * (an `expect.poll` interval — NOT a fixed `page.waitForTimeout` wait, so
 * sonarjs/no-fixed-wait-in-tests is respected) keeps retrying past the
 * transition. The caller still runs the canonical `toHaveText` assertion
 * afterwards; this gate only establishes stability, it does not replace it.
 */
async function waitForAccountNameToSettle(
  page: Page,
  accountName: string,
): Promise<void> {
  const trimmed = accountName.trim();
  await expect
    .poll(
      async () => {
        const rows = await page.evaluate(readStaticAccountNames);
        return rows.some(
          (row) => row !== null && row.name === trimmed,
        );
      },
      {
        message: `account name should settle to exactly "${accountName}" in a static row`,
        timeout: 15000,
        // A tiny delay keeps the poll from spinning while the zoneless
        // scheduler settles. `delay` is a polling interval, NOT a fixed
        // `page.waitForTimeout` wait — sonarjs/no-fixed-wait-in-tests applies
        // to the latter.
        delay: 100,
      },
    )
    .toBe(true);
}

/**
 * Decode two base64 PNG screenshots and count differing pixels, entirely
 * inside the browser (no Node PNG decoder needed). Self-contained.
 */
async function countDifferingPixels(
  page: Page,
  firstBase64: string,
  secondBase64: string,
): Promise<number | null> {
  const count = await page.evaluate(
    async ([a, b]: [string, string]) => {
      async function decode(dataUrl: string): Promise<ImageData> {
        const img = new Image();
        img.src = dataUrl;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('canvas 2d context unavailable');
        }
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
      const [first, second] = await Promise.all([decode(a), decode(b)]);
      if (
        first.width !== second.width ||
        first.height !== second.height
      ) {
        throw new Error(
          `clip size changed between captures: ${first.width}x${first.height} vs ${second.width}x${second.height}`,
        );
      }
      let differing = 0;
      for (let i = 0; i < first.data.length; i += 4) {
        if (
          first.data[i] !== second.data[i] ||
          first.data[i + 1] !== second.data[i + 1] ||
          first.data[i + 2] !== second.data[i + 2] ||
          first.data[i + 3] !== second.data[i + 3]
        ) {
          differing++;
        }
      }
      return differing;
    },
    [firstBase64, secondBase64] as [string, string],
  );
  return count;
}

// ─── Test setup ──────────────────────────────────────────────────────────────

test.describe('Account Actions Hover Background', () => {
  let accountName = '';

  test.beforeEach(async ({ page }) => {
    // Wide viewport before login: the main splitter computes its left-panel
    // pixel width ONCE at init from the container width (20%), so a narrow
    // default viewport would ellipsize the long test name regardless of the
    // overlay layout. 2560px matches the established spec convention
    // (universe-column-spread-fill.spec.ts / account-actions-overlay.spec.ts).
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

  // ─── (a) Buttons invisible at rest on unhovered item ──────────────────────

  test('edit and delete buttons are invisible at rest on an unhovered account item', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    // Playwright's toBeHidden() treats opacity-0 elements as visible (they are
    // in the DOM with layout), so the suite asserts computed opacity instead
    // (AC #2; same convention as account-actions-overlay.spec.ts). The row
    // must not be hovered — the item was just created, the mouse is elsewhere.
    const restSnapshot = await page.evaluate(
      readButtonOpacities,
      accountName,
    );
    expect(
      restSnapshot,
      `Account row for "${accountName}" was not found in the accounts list`,
    ).not.toBeNull();
    if (restSnapshot === null) {
      return; // Unreachable — keeps the null-check narrowing above.
    }
    expect(restSnapshot.editButtonOpacity).toBe('0');
    expect(restSnapshot.deleteButtonOpacity).toBe('0');
  });

  // ─── (b) Hover reveals both buttons ───────────────────────────────────────

  test('hovering the account item reveals the edit and delete buttons', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });

    await item.hover();

    // Opacity transitions 0 → 1 over 0.2s, so poll until it settles (AC #3).
    await expect
      .poll(
        async () => {
          const snapshot = await page.evaluate(
            readButtonOpacities,
            accountName,
          );
          return {
            edit: snapshot?.editButtonOpacity ?? 'missing',
            delete: snapshot?.deleteButtonOpacity ?? 'missing',
          };
        },
        {
          message: 'action buttons should reach opacity 1 on hover',
          timeout: 5000,
        },
      )
      .toEqual({ edit: '1', delete: '1' });
  });

  // ─── (c) Strip color pinned to the panel color ────────────────────────────

  test('hovered action strip background matches the accounts panel color', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });
    await item.hover();

    // Poll until the hover background transition has SETTLED: the strip's
    // background is an animating layer (the computed color was observed mid-
    // transition at ~0.8 alpha on the first read), so a single read can race
    // it. Two consecutive reads returning the same non-transparent value
    // prove the animation finished. One evaluate reads both sides so the
    // comparison is against the same DOM state (AC #3).
    let previousStripBackground: string | null = null;
    let settled: { strip: string; panel: string } | null = null;
    await expect
      .poll(
        async () => {
          const metrics = await page.evaluate(
            readStripMetrics,
            accountName,
          );
          const strip = metrics?.stripBackgroundColor ?? 'missing';
          const panel = metrics?.panelBackgroundColor ?? 'missing';
          const stable = strip === previousStripBackground;
          previousStripBackground = strip;
          if (
            stable &&
            strip !== 'rgba(0, 0, 0, 0)' &&
            strip !== 'missing'
          ) {
            settled = { strip, panel };
          }
          return settled;
        },
        {
          message:
            '.action-buttons background should settle to a stable opaque color on hover',
          timeout: 5000,
        },
      )
      .not.toBeNull();
    expect(settled).not.toBeNull();
    if (settled === null) {
      return; // Unreachable — keeps the null-check narrowing above.
    }

    // The pin: strip color === panel color. Catches both a missing background
    // and a wrong color, resolving var(--dms-surface) by comparison.
    expect(
      settled.strip,
      `Hovered .action-buttons background (${settled.strip}) does not match .accounts-container background (${settled.panel})`,
    ).toBe(settled.panel);
  });

  // ─── (d) No account-name text shows through the action area ──────────────

  test('no account-name text shows through the hovered action strip, including the icon gap', async ({
    page,
  }) => {
    const item = accountItemByName(page, accountName);
    await expect(item).toBeVisible({ timeout: 10000 });
    await item.hover();

    // Wait until the strip's background has settled to its final opaque color
    // before measuring/clipping. The global `* { transition: background-color
    // 0.2s }` (styles.scss) means the hover-applied background animates in; a
    // single read can catch it mid-transition. Two consecutive identical
    // non-transparent reads prove the animation finished.
    let previousStripBackground: string | null = null;
    let metrics: StripMetrics | null = null;
    await expect
      .poll(
        async () => {
          metrics = await page.evaluate(readStripMetrics, accountName);
          const strip = metrics?.stripBackgroundColor ?? 'missing';
          const stable = strip === previousStripBackground;
          previousStripBackground = strip;
          return stable && strip !== 'rgba(0, 0, 0, 0)' && strip !== 'missing'
            ? strip
            : null;
        },
        {
          message:
            'strip background should settle to a stable opaque color before the pixel check',
          timeout: 5000,
        },
      )
      .not.toBeNull();
    expect(metrics).not.toBeNull();
    if (metrics === null) {
      return; // Unreachable — keeps the null-check narrowing above.
    }

    // Geometry guard: the two icon buttons must leave a real gap column
    // between them, and the captured clip box must span it.
    const gapLeft = metrics.editRect.right;
    const gapRight = metrics.deleteRect.left;
    expect(
      gapRight - gapLeft,
      'edit/delete buttons should leave a gap column between them',
    ).toBeGreaterThan(0);
    expect(
      metrics.stripRect.x,
      'clip box should start at or left of the edit button (gap column included)',
    ).toBeLessThanOrEqual(gapLeft + 1);
    expect(
      metrics.stripRect.x + metrics.stripRect.width,
      'clip box should end at or right of the delete button (icon-adjacent area included)',
    ).toBeGreaterThanOrEqual(gapRight - 1);

    // Capture 1: the hovered strip as-is (name text potentially visible
    // behind it through a transparent gap).
    const beforeShot = await page.screenshot({
      clip: metrics.stripRect,
    });

    // Hide the name without moving the layout or the mouse (hover stays put;
    // screenshots do not move it). Layout is preserved: visibility:hidden
    // keeps the box in flow, so the strip geometry and clip are identical.
    await page.evaluate((name) => {
      const items = document.querySelectorAll<HTMLElement>(
        '[data-testid="account-item"]',
      );
      for (const row of items) {
        const nameEl = row.querySelector<HTMLElement>(
          '[data-testid="account-name"]',
        );
        if (nameEl?.textContent?.trim() === name.trim()) {
          nameEl.style.visibility = 'hidden';
          return;
        }
      }
    }, accountName);

    // Capture 2: the SAME clip box, name hidden, still hovered.
    const afterShot = await page.screenshot({
      clip: metrics.stripRect,
    });

    // Differential comparison: with the opaque container strip both captures
    // show the same flat surface + icons → near-identical. If the container
    // background regresses (pre-35.2), the gap column shows name glyphs in
    // capture 1; hiding the name removes them → differing pixels → fail.
    const differing = await countDifferingPixels(
      page,
      `data:image/png;base64,${beforeShot.toString('base64')}`,
      `data:image/png;base64,${afterShot.toString('base64')}`,
    );
    expect(
      differing,
      `Hiding the account name changed ${differing} pixel(s) inside the hovered action strip: name text is showing through (the gap column or icon-adjacent area). The .action-buttons container background is missing or not opaque.`,
    ).not.toBeNull();
    expect(
      differing ?? -1,
      `Hiding the account name changed ${differing} pixel(s) inside the hovered action strip: name text is showing through (the gap column or icon-adjacent area). The .action-buttons container background is missing or not opaque.`,
    ).toBeLessThanOrEqual(4);
  });
});