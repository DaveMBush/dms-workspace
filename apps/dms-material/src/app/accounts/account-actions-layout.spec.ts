/* eslint-disable vitest/no-disabled-tests -- Story 34.1 red-phase scaffold; Story 34.2 removes skips and this directive */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Story 34.1 — red-phase scaffold locking the accounts action-button overlay contract.
//
// Red-phase by SKIP, not by failure: every case below is it.skip so the suite
// stays green before Story 34.2 implements the fix. Story 34.2's first task
// removes the skips, confirms red, then implements until green.
//
// This file intentionally carries it.skip markers; the
// vitest/no-disabled-tests directive above exempts it from ESLint and from the
// no-skipped-tests sentinel (src/no-skipped-tests.spec.ts), which honors files
// containing "eslint-disable ... vitest/no-disabled-tests".
//
// Route taken (AC #1–#3): source-level SCSS/HTML assertions (subtask 1.2–1.4).
// The layout contract is stylesheet-level, and per Story 34.2's own contract the
// buttons keep existing in the DOM with an opacity toggle — jsdom computes no
// meaningful layout for overlay positioning — so source assertions are the
// primary route. No rendered-component check (subtask 1.5).
//
// Standalone: reads account.scss / account.html with node:fs relative to
// import.meta.dirname, same pattern as src/no-skipped-tests.spec.ts.

const scssPath = join(import.meta.dirname, 'account.scss');
const htmlPath = join(import.meta.dirname, 'account.html');

const scss = readFileSync(scssPath, 'utf-8');
const html = readFileSync(htmlPath, 'utf-8');

// Extract the `.account-item-with-actions` block from account.scss
// (bracket-balanced, single pass).
function extractActionsBlock(source: string): string {
  const start = source.indexOf('.account-item-with-actions');
  expect(start).toBeGreaterThanOrEqual(0);
  const open = source.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') {
      depth++;
    }
    if (source[i] === '}' && --depth === 0) {
      return source.slice(open, i + 1);
    }
  }
  throw new Error('unbalanced braces in account.scss');
}

const actionsBlock = extractActionsBlock(scss);

describe('accounts action-button overlay layout (Story 34.1 red-phase scaffold)', () => {
  // Red-phase scaffold (Story 34.1) — Story 34.2 removes the skips.
  it.skip('case (a): .action-buttons is positioned out of flow, not an in-flow flex child reserving width', () => {
    expect(actionsBlock).toMatch(/position:\s*absolute/);
    // The in-flow, width-reserving rule must be gone.
    expect(actionsBlock).not.toMatch(
      /\.action-buttons\s*\{[^}]*flex-shrink:\s*0/,
    );
  });

  // Red-phase scaffold (Story 34.1) — Story 34.2 removes the skips.
  it.skip('case (b): action buttons are transparent at rest and take the panel background (--dms-surface) on hover', () => {
    // Rest state: the buttons (or their container) must carry a transparent background.
    expect(actionsBlock).toMatch(
      /\.edit-button,[\s\S]*?\.delete-button\s*\{[^}]*background(?:-color)?:\s*transparent/,
    );
    // Hover state: the panel background color when the icons become visible.
    expect(actionsBlock).toMatch(
      /&:hover\s+\.edit-button,[\s\S]*?&:hover\s+\.delete-button\s*\{[^}]*background(?:-color)?:\s*var\(--dms-surface\)/,
    );
  });

  // Red-phase scaffold (Story 34.1) — Story 34.2 removes the skips.
  // True of the current template today: whitespace is normalized away first and
  // the trailing semicolon is optional (deleteAccount is currently written
  // `deleteAccount($event,account);`), so the binding matches whether or not
  // Story 34.2 reformats it — but NOT if the handler is removed entirely.
  it.skip('case (c): account.html keeps the edit/delete test hooks and handler bindings', () => {
    expect(html).toContain('data-testid="edit-account-button"');
    expect(html).toContain('data-testid="delete-account-button"');
    const normalizedHtml = html.replace(/\s+/g, ' ');
    expect(normalizedHtml).toMatch(
      /\(click\)="editAccount\(\$event,\s*account\)\s*;?"/,
    );
    expect(normalizedHtml).toMatch(
      /\(click\)="deleteAccount\(\$event,\s*account\)\s*;?"/,
    );
  });
});
