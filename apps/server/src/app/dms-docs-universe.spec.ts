/**
 * Epic 31 / Story 31.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 31.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current repo state (apps/dms-docs/docs/universe.md documents neither
 *      the Vol nor the SVol column, shows no volatility icon states, omits
 *      sorting, and does not state that the Fidelity CSV comes from the
 *      Trader+ desktop application); then
 *   2. Author the Universe page until every assertion passes:
 *        - explain the Vol and SVol columns;
 *        - document all eight per-row volatility icon states;
 *        - state that the Import Fidelity CSV comes from Fidelity's Trader+
 *          desktop application (not the web version);
 *        - note that import is a bootstrap, not for day-to-day updates, and
 *          that account names must match between the app and the CSV;
 *        - document sorting in addition to filtering.
 *
 * Every red-phase assertion below is marked `it.skip` per Story 31.1 AC #6 so
 * the server Vitest suite stays green BEFORE Story 31.2 exists — red-phase by
 * skip, not by failure (the file carries the // @atdd marker that exempts it
 * from the no-skipped-tests gate). Do NOT weaken or delete any assertion here;
 * only the skip markers move in this epic.
 */

/* eslint-disable sonarjs/no-skipped-tests, vitest/no-disabled-tests -- Intentional red-phase skips (Story 31.1 AC #6): every assertion is `it.skip` so the server Vitest suite stays green BEFORE Story 31.2 exists; Story 31.2 removes the skips by unskipping */

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const universePagePath = repoRoot('apps/dms-docs/docs/universe.md');

/**
 * The eight volatility icon states rendered inline for the `vol`/`svol`
 * columns in global-universe.component.html (matched case-insensitively;
 * hyphen/space variants such as "up then down" also satisfy the pattern).
 */
const volatilityIconStates = [
  'steady',
  'increasing',
  'decreasing',
  'flat',
  'volatile',
  'up[- ]?then[- ]?down',
  'down[- ]?then[- ]?up',
  'insufficient[- ]history',
] as const;

/**
 * Case-insensitive mention check used by every assertion below. Returns
 * boolean so eslint's `vitest/expect-expect` can see the assertion inline in
 * each test (a bare helper call reads as "no assertions").
 */
function mentions(content: string, pattern: string): boolean {
  return new RegExp(pattern, 'i').test(content.toLowerCase());
}

describe('dms-docs Universe page coverage (Story 31.1 red-phase)', () => {
  it.skip('explains both the Vol and the SVol columns', () => {
    const content = readFileSync(universePagePath, 'utf-8');
    // The page must mention both columns and explain what each one means
    // (Vol = long-term volatility, SVol = short-term volatility). Locking in
    // the mention here; the explanation is locked by the icon-states test.
    expect(mentions(content, '\\bvol\\b')).toBe(true);
    expect(mentions(content, '\\bsvol\\b')).toBe(true);
  });

  it.skip('documents the per-row Vol/SVol volatility icon states', () => {
    const content = readFileSync(universePagePath, 'utf-8');
    // All eight states rendered inline for the vol/svol columns: steady,
    // increasing, decreasing, flat, volatile, up-then-down, down-then-up,
    // insufficient-history.
    for (const state of volatilityIconStates) {
      expect(mentions(content, state)).toBe(true);
    }
  });

  it.skip('states the Fidelity CSV comes from Trader+ desktop, not the web version', () => {
    const content = readFileSync(universePagePath, 'utf-8');
    expect(mentions(content, 'trader')).toBe(true);
    expect(mentions(content, 'desktop')).toBe(true);
    // Must explicitly rule out the web version ("not the web version" or
    // equivalent wording such as "not Fidelity.com").
    expect(mentions(content, 'not[^.\\n]{0,80}web|web[^.\\n]{0,80}not')).toBe(
      true,
    );
  });

  it.skip('notes import is a bootstrap, not for day-to-day updates, and account names must match', () => {
    const content = readFileSync(universePagePath, 'utf-8');
    // Import is to get started / a bootstrap — not the mechanism for keeping
    // the list current day to day.
    expect(mentions(content, 'bootstrap|to get started|get started')).toBe(
      true,
    );
    expect(
      mentions(content, 'day-to-day|day to day|not relied on|do not rely'),
    ).toBe(true);
    // Account names in the app must match those in the CSV so data shows up
    // in the account panels.
    expect(mentions(content, 'account name')).toBe(true);
    expect(mentions(content, 'match')).toBe(true);
  });

  it.skip('documents sorting in addition to filtering', () => {
    const content = readFileSync(universePagePath, 'utf-8');
    // The existing page covers filtering only; Story 31.2 must add sorting.
    expect(mentions(content, 'filter')).toBe(true);
    expect(mentions(content, 'sort')).toBe(true);
  });
});
