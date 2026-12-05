/**
 * Epic 29 / Story 29.1 — RED-PHASE TDD SCAFFOLD (intentionally deferred).
 * // @atdd
 *
 * These tests are the executable contract for Story 29.2, which must:
 *   1. Remove the `it.skip` markers below and confirm they FAIL against the
 *      current repo state (apps/dms-docs/docs/index.md still ends the clause
 *      "not a broker terminal and not a buy/sell recommendation engine." with
 *      a period); then
 *   2. Edit the Home page disclaimer until every assertion passes:
 *        - the full sentence "not a broker terminal and not a buy/sell
 *          recommendation engine although it does provide information to help
 *          you make buy/sell decisions on your own." is present;
 *        - the old period-terminated form "not a broker terminal and not a
 *          buy/sell recommendation engine." is gone (the clause now continues
 *          with " although" instead of a period).
 *
 * Every red-phase assertion below is marked `it.skip` per Story 29.1 AC #3 so
 * the server Vitest suite stays green BEFORE Story 29.2 exists — red-phase by
 * skip, not by failure (the file carries the // @atdd marker that exempts it
 * from the no-skipped-tests gate). Do NOT weaken or delete any assertion here;
 * only the skip markers move in this epic.
 */
/* eslint-disable vitest/no-disabled-tests -- Story 29.1 AC #3 mandates it.skip red-phase markers (removed by Story 29.2), not accidental disable */
/* eslint-disable sonarjs/no-skipped-tests -- same as above: mandated red-phase skip, documented in file header */

import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { describe, expect, it } from 'vitest';

/** Repo-root-relative path to a file under test (spec lives 4 levels below root). */
function repoRoot(...segments: string[]): string {
  return resolvePath(__dirname, '../../../..', ...segments);
}

const homePagePath = repoRoot('apps/dms-docs/docs/index.md');

/** The full new disclaimer sentence Story 29.2 must introduce. */
const NEW_SENTENCE =
  'not a broker terminal and not a buy/sell recommendation engine although it does provide information to help you make buy/sell decisions on your own.';

/** The old period-terminated clause that must disappear in Story 29.2. */
const OLD_PERIOD_TERMINATED_FORM =
  'not a broker terminal and not a buy/sell recommendation engine.';

describe('dms-docs Home page disclaimer wording (Story 29.1 red-phase)', () => {
  it.skip('index.md contains the full new disclaimer sentence', () => {
    const content = readFileSync(homePagePath, 'utf-8');
    expect(content).toContain(NEW_SENTENCE);
  });

  it.skip('index.md no longer contains the old period-terminated form', () => {
    // The current text ends the clause with a period before " It keeps your
    // CEF watchlist"; after Story 29.2 it continues with " although", so this
    // exact substring must be gone.
    const content = readFileSync(homePagePath, 'utf-8');
    expect(content).not.toContain(OLD_PERIOD_TERMINATED_FORM);
  });
});
