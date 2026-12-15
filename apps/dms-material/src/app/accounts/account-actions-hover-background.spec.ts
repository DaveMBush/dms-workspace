/* eslint-disable vitest/no-disabled-tests -- Story 35.1 red-phase-by-skip: cases (a)/(b) are skipped until Story 35.2 removes the skips and this directive */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Story 35.1 — red-phase contract for the seamless action-icon hover background.
//
// The bug this locks (Epic 34): hover paints the background on each button
// individually (`&:hover .edit-button, &:hover .delete-button { background:
// var(--dms-surface); opacity: 1; }`), but the `.action-buttons` CONTAINER
// itself stays transparent. So the `gap: 4px` strip between the two icon
// buttons shows the account-name text underneath on hover. Story 35.2 paints
// the container strip itself so icons + gap share one continuous panel surface.
//
// Red-phase-by-skip (AC #3): every case below is `it.skip`-marked so the suite
// runs GREEN before Story 35.2 exists. Story 35.2's first task removes the skips
// (and this eslint-disable directive), confirms case (a) goes red, then implements
// until green. Cases in (b) must stay green throughout — Story 34.2's reveal
// behavior and out-of-flow overlay must not regress.
//
// Route taken (AC #1–#2): source-level SCSS assertions, same as
// account-actions-layout.spec.ts (Story 34.1). The contract is stylesheet-level;
// jsdom computes no meaningful layout for overlay/hover backgrounds. Reads
// account.scss with node:fs relative to import.meta.dirname.
//
// Lint note: whitespace is normalized once (runs collapsed to a single space) so
// the match patterns stay linear for sonarjs/super-linear-regex and so a selector
// written across several lines matches as easily as a single-line one.

const scssPath = join(import.meta.dirname, 'account.scss');

const scss = readFileSync(scssPath, 'utf-8');

// Extract the `.account-item-with-actions` block from account.scss
// (bracket-balanced, single pass). Same pattern as account-actions-layout.spec.ts.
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

// Collapse every run of whitespace to a single space. This lets the patterns
// below use literal single spaces instead of `\s` quantifier chains, keeping
// them linear (no nested quantifiers over `\s`) for sonarjs/super-linear-regex.
const normalized = actionsBlock.replace(/\s+/g, ' ');

describe('accounts action-button hover background (Story 35.1 contract)', () => {
  it.skip('case (a): hover paints the .action-buttons container with the panel background (--dms-surface)', () => {
    // RED against today's stylesheet: the container carries no background rule,
    // so the gap between the two icons shows the name underneath. Story 35.2 adds
    // `&:hover .action-buttons { background: var(--dms-surface); }`.
    // Tolerates `background` vs `background-color` and a selector written across
    // several lines (whitespace already normalized above).
    expect(normalized).toMatch(
      /&:hover \.action-buttons \{[^}]*background(?:-color)?: var\(--dms-surface\)/,
    );
  });

  it.skip('case (b): the hover reveal rules and the out-of-flow overlay survive the seam fix', () => {
    // AC #2, part 1 — the two individual buttons keep their hover reveal state so
    // the icons remain visible on hover. Today these share one comma rule:
    // `&:hover .edit-button, &:hover .delete-button { ... opacity: 1; }`. Each
    // selector must still lead a rule that sets `opacity: 1`.
    expect(normalized).toMatch(/&:hover \.edit-button[^{]*\{[^}]*opacity: 1/);
    expect(normalized).toMatch(/&:hover \.delete-button[^{]*\{[^}]*opacity: 1/);

    // AC #2, part 2 — the overlay stays out of flow so Story 35.2 cannot "fix" the
    // seam by reverting to an in-flow layout that would clip the account name again.
    expect(normalized).toMatch(/\.action-buttons \{[^}]*position: absolute/);
  });
});
